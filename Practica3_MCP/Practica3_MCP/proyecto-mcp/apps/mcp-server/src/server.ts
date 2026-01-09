import express, { Request, Response } from 'express';
import Ajv, { ValidateFunction } from 'ajv';
import { AxiosError } from 'axios';
import { appConfig } from './config';
import { BackendClient } from './services/backend-client';
import { buildToolRegistry, toPublicDescriptor } from './tools/registry';
import { ToolDefinition } from './tools/types';

interface JsonRpcRequest {
  jsonrpc?: string;
  method?: string;
  params?: unknown;
  id?: string | number | null;
}

interface ToolEntry {
  definition: ToolDefinition;
  validate: ValidateFunction;
}

const ajv = new Ajv({ allErrors: true, strict: false });

const backendClient = new BackendClient(appConfig.backendBaseUrl);
const registry: ToolEntry[] = buildToolRegistry(backendClient).map((tool) => ({
  definition: tool,
  validate: ajv.compile(tool.inputSchema),
}));

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', tools: registry.length });
});

app.post('/jsonrpc', async (req: Request, res: Response) => {
  const payload = req.body as JsonRpcRequest;

  if (payload?.jsonrpc !== '2.0') {
    return sendError(res, payload?.id ?? null, -32600, 'JSON-RPC 2.0 requerido');
  }

  try {
    switch (payload.method) {
      case 'tools.list':
        return res.json({
          jsonrpc: '2.0',
          id: payload.id ?? null,
          result: {
            tools: registry.map((tool) => toPublicDescriptor(tool.definition)),
          },
        });
      case 'tools.call':
        return res.json({
          jsonrpc: '2.0',
          id: payload.id ?? null,
          result: await handleToolCall(payload.params),
        });
      default:
        return sendError(
          res,
          payload.id ?? null,
          -32601,
          `Método no soportado: ${payload.method}`,
        );
    }
  } catch (error) {
    const normalized = normalizeError(error);
    return sendError(res, payload.id ?? null, normalized.code, normalized.message, normalized.data);
  }
});

const handleToolCall = async (params: unknown) => {
  const casted = params as { name?: string; arguments?: unknown } | undefined;
  if (!casted?.name) {
    throw {
      code: -32602,
      message: 'Debe especificar el nombre del Tool en params.name',
    };
  }

  const tool = registry.find((entry) => entry.definition.name === casted.name);
  if (!tool) {
    throw {
      code: -32602,
      message: `Tool desconocido: ${casted.name}`,
    };
  }

  const args = casted.arguments ?? {};
  const isValid = tool.validate(args);
  if (!isValid) {
    throw {
      code: -32602,
      message: 'Parámetros inválidos',
      data: tool.validate.errors,
    };
  }

  return tool.definition.execute(args);
};

const normalizeError = (error: unknown): {
  code: number;
  message: string;
  data?: unknown;
} => {
  if (isJsonRpcError(error)) {
    return error;
  }

  if (error instanceof AxiosError) {
    const status = error.response?.status ?? 500;
    return {
      code: -32000 - status,
      message: error.response?.data?.message ?? error.message,
      data: error.response?.data,
    };
  }

  if (error instanceof Error) {
    return { code: -32000, message: error.message };
  }

  return { code: -32099, message: 'Error desconocido', data: error };
};

const isJsonRpcError = (
  error: unknown,
): error is { code: number; message: string; data?: unknown } => {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'message' in error
  );
};

const sendError = (
  res: Response,
  id: string | number | null,
  code: number,
  message: string,
  data?: unknown,
) => {
  return res.json({
    jsonrpc: '2.0',
    id,
    error: {
      code,
      message,
      ...(data ? { data } : {}),
    },
  });
};

app.listen(appConfig.port, () => {
  // eslint-disable-next-line no-console
  console.log(
    `[MCP] Servidor escuchando en puerto ${appConfig.port} apuntando a ${appConfig.backendBaseUrl}`,
  );
});
