import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import {
  McpToolDescriptor,
  McpToolCallParams,
  ToolsListResponse,
  ToolsCallResponse,
} from './mcp-client.interfaces';

@Injectable()
export class McpClientService {
  private readonly logger = new Logger(McpClientService.name);
  private readonly endpoint: string;

  constructor(
    private readonly httpService: HttpService,
    configService: ConfigService,
  ) {
    this.endpoint = configService.get<string>('MCP_SERVER_URL') ??
      'http://localhost:3001/jsonrpc';
  }

  async listTools(): Promise<McpToolDescriptor[]> {
    const response = await this.postRpc<ToolsListResponse>('tools.list', undefined);
    return response.result?.tools ?? [];
  }

  async callTool<TResult = unknown, TArgs = unknown>(
    params: McpToolCallParams<TArgs>,
  ): Promise<TResult> {
    const response = await this.postRpc<ToolsCallResponse<TResult>>(
      'tools.call',
      params,
    );
    if (!response.result) {
      throw new ServiceUnavailableException(
        `Respuesta inválida del MCP para ${params.name}`,
      );
    }
    return response.result;
  }

  private async postRpc<TEnvelope>(
    method: string,
    params: unknown,
  ): Promise<TEnvelope & { result?: any; error?: any }> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.post<TEnvelope>(
          this.endpoint,
          {
            jsonrpc: '2.0',
            id: Date.now(),
            method,
            params,
          },
          {
            headers: { 'Content-Type': 'application/json' },
            timeout: 15000,
          },
        ),
      );

      const envelope = data as unknown as {
        result?: any;
        error?: { code: number; message: string; data?: unknown };
      };

      if (envelope.error) {
        this.logger.warn(
          `Error JSON-RPC (${method}): ${envelope.error.code} ${envelope.error.message}`,
        );
        throw new ServiceUnavailableException(envelope.error.message);
      }

      return envelope as TEnvelope & { result?: any; error?: any };
    } catch (error) {
      const err = error as Error;
      this.logger.error(
        `Fallo al contactar MCP (${method}): ${err.message}`,
        err.stack,
      );
      throw new ServiceUnavailableException('MCP Server no disponible');
    }
  }
}
