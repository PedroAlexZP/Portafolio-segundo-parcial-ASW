import type { JSONSchema7 } from 'json-schema';

export interface McpToolDescriptor {
  name: string;
  description: string;
  inputSchema: JSONSchema7;
}

export interface McpToolCallParams<TArgs = unknown> {
  name: string;
  arguments?: TArgs;
}

interface JsonRpcEnvelope<T> {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: T;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export type ToolsListResponse = JsonRpcEnvelope<{ tools: McpToolDescriptor[] }>;
export type ToolsCallResponse<TResult = unknown> = JsonRpcEnvelope<TResult>;
