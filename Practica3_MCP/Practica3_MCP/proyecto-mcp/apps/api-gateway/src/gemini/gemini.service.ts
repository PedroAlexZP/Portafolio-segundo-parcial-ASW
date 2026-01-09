import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Content,
  FunctionCall,
  FunctionDeclaration,
  GoogleGenerativeAI,
  Schema,
} from '@google/generative-ai';
import { McpClientService } from '../mcp-client/mcp-client.service';
import { McpToolDescriptor } from '../mcp-client/mcp-client.interfaces';

export interface GeminiRunOptions {
  prompt: string;
  usuarioId?: string;
  contexto?: string;
}

export interface ToolExecutionLog {
  name: string;
  args: Record<string, unknown>;
  response: unknown;
}

export interface GeminiRunResult {
  finalText: string;
  toolExecutions: ToolExecutionLog[];
  history: Content[];
}

@Injectable()
export class GeminiService {
  private readonly genAI: GoogleGenerativeAI;
  private modelName: string;
  private readonly maxToolRuns: number;
  private availableModels: string[] | null = null;

  constructor(
    configService: ConfigService,
    private readonly mcpClient: McpClientService,
  ) {
    const apiKey = configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY no está definido.');
    }
    // Use v1 API to maximize model availability for free-tier keys
    this.genAI = new GoogleGenerativeAI(apiKey, { apiVersion: 'v1' });
    // Default to an available model from listModels (2.5-flash), namespaced
    this.modelName =
      configService.get<string>('GEMINI_MODEL')?.trim() || 'models/gemini-2.5-flash';
    const maxRuns = Number(
      configService.get<string>('GEMINI_MAX_TOOL_RUNS') ?? '3',
    );
    this.maxToolRuns = Number.isNaN(maxRuns) ? 3 : maxRuns;
  }

  async run(options: GeminiRunOptions): Promise<GeminiRunResult> {
    // Ensure we have a valid model selected
    if (!this.modelName) {
      this.modelName = await this.discoverSupportedModel();
    }

    const tools = await this.mcpClient.listTools();
    if (!tools.length) {
      throw new ServiceUnavailableException('El MCP Server no tiene Tools registrados.');
    }

    const functionDeclarations = tools.map((tool) =>
      this.toolToFunctionDeclaration(tool),
    );
    let currentModelName = this.modelName;
    let model = this.buildModel(functionDeclarations, currentModelName);

    const history: Content[] = [
      {
        role: 'user',
        parts: [
          {
            text: this.composePrompt(options),
          },
        ],
      },
    ];

    const toolExecutions: ToolExecutionLog[] = [];

    for (let step = 0; step < this.maxToolRuns + 1; step += 1) {
      let response;
      try {
        response = await model.generateContent({ contents: history });
      } catch (err) {
        if (this.isModelNotFoundError(err)) {
          // Try discovery when current model fails
          const discovered = await this.discoverSupportedModel();
          const fallback = this.getFallbackModelName(currentModelName) ?? discovered;
          if (fallback && fallback !== currentModelName) {
            currentModelName = fallback;
            model = this.buildModel(functionDeclarations, currentModelName);
            response = await model.generateContent({ contents: history });
          } else {
            throw err;
          }
        } else {
          throw err;
        }
      }
      const candidate = response.response.candidates?.[0];
      if (!candidate) {
        throw new ServiceUnavailableException('Gemini no devolvió candidatos.');
      }

      const parts = candidate.content.parts ?? [];
      history.push({ role: 'model', parts });

      const functionCall = parts
        .map((part) => part.functionCall)
        .find((call): call is FunctionCall => Boolean(call));

      if (!functionCall) {
        return {
          finalText: response.response.text() ?? this.collectText(parts),
          toolExecutions,
          history,
        };
      }

      if (step >= this.maxToolRuns) {
        throw new BadRequestException(
          'Se alcanzó el límite de ejecuciones de Tools configurado.',
        );
      }

      const args = this.parseFunctionArgs(functionCall);
      const mcpResult = await this.mcpClient.callTool({
        name: functionCall.name,
        arguments: args,
      });

      toolExecutions.push({
        name: functionCall.name,
        args,
        response: mcpResult,
      });

      history.push({
        role: 'tool',
        parts: [
          {
            functionResponse: {
              name: functionCall.name,
              response: mcpResult,
            },
          },
        ],
      });
    }

    throw new BadRequestException('El modelo aún solicita Tools después del máximo permitido.');
  }

  private buildModel(functionDeclarations: FunctionDeclaration[], modelName: string) {
    return this.genAI.getGenerativeModel({
      model: modelName,
      tools: [
        {
          functionDeclarations,
        },
      ],
      generationConfig: {
        temperature: 0.3,
        topK: 40,
        topP: 0.95,
      },
    });
  }

  private isModelNotFoundError(err: unknown): boolean {
    const msg = err instanceof Error ? err.message : String(err);
    return (
      msg.includes('404') &&
      (msg.includes('models/') || msg.includes('is not found for API version'))
    );
  }

  private getFallbackModelName(current: string): string | null {
    // v1-compatible fallbacks using available models observed in listModels
    const candidates = [
      'models/gemini-2.5-flash',
      'models/gemini-2.5-pro',
      'models/gemini-2.0-flash',
      'models/gemini-2.0-flash-001',
      'models/gemini-2.0-flash-lite-001',
      'models/gemini-2.0-flash-lite',
      'models/gemini-2.5-flash-lite',
    ];
    for (const name of candidates) {
      if (name !== current) return name;
    }
    return null;
  }

  private composePrompt(options: GeminiRunOptions): string {
    const metadata: string[] = [];
    if (options.usuarioId) {
      metadata.push(`Usuario ID: ${options.usuarioId}`);
    }
    if (options.contexto) {
      metadata.push(`Contexto adicional: ${options.contexto}`);
    }

    return [
      'Eres un orquestador que ayuda a gestionar servicios y vacantes.',
      'Decide qué Tools necesitas invocar para cumplir la intención del usuario.',
      'Explica tu respuesta final en español claro.',
      metadata.join('\n'),
      `Solicitud del usuario: ${options.prompt}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  private toolToFunctionDeclaration(tool: McpToolDescriptor): FunctionDeclaration {
    const parameters = this.sanitizeSchema(tool.inputSchema) as Schema;
    return {
      name: tool.name,
      description: tool.description,
      parameters,
    };
  }

  private sanitizeSchema(schema: unknown): unknown {
    const sanitize = (value: unknown): unknown => {
      if (Array.isArray(value)) {
        return value.map((v) => sanitize(v));
      }
      if (value && typeof value === 'object') {
        const result: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
          if (k === 'additionalProperties') {
            continue;
          }
          if (k === 'type' && v === 'integer') {
            result[k] = 'number';
            continue;
          }
          result[k] = sanitize(v);
        }
        return result;
      }
      return value;
    };
    return sanitize(schema);
  }

  private parseFunctionArgs(call: FunctionCall): Record<string, unknown> {
    if (!call.args) {
      return {};
    }
    return Object.fromEntries(
      Object.entries(call.args).map(([key, value]) => {
        if (typeof value === 'string') {
          try {
            return [key, JSON.parse(value)];
          } catch {
            return [key, value];
          }
        }
        return [key, value];
      }),
    );
  }

  private collectText(parts: Content['parts']): string {
    return parts
      ?.map((part) => part.text)
      .filter((text): text is string => Boolean(text))
      .join('\n') ?? '';
  }

  private async discoverSupportedModel(): Promise<string> {
    try {
      // Try to list available models
      const models = await this.genAI.listModels();
      const supportedModels = models
        .filter(
          (model) =>
            model.supportedGenerationMethods?.includes('generateContent') ?? false,
        )
        .map((model) => model.name.replace('models/', ''));

      this.availableModels = supportedModels;

      // Prefer models in this order
      const preferredOrder = [
        'models/gemini-2.5-flash',
        'models/gemini-2.5-pro',
        'models/gemini-2.0-flash',
        'models/gemini-2.0-flash-001',
        'models/gemini-2.0-flash-lite-001',
        'models/gemini-2.0-flash-lite',
        'models/gemini-2.5-flash-lite',
      ];

      for (const preferred of preferredOrder) {
        if (supportedModels.includes(preferred)) {
          return preferred;
        }
      }

      // Fall back to the first available model
      if (supportedModels.length > 0) {
        return supportedModels[0];
      }

      throw new ServiceUnavailableException(
        'No hay modelos de Gemini disponibles para generateContent.',
      );
    } catch (error) {
      // If listModels fails, fall back to known stable models
      const fallbacks = [
        'models/gemini-2.5-flash',
        'models/gemini-2.5-pro',
        'models/gemini-2.0-flash',
      ];
      return fallbacks[0];
    }
  }
}
