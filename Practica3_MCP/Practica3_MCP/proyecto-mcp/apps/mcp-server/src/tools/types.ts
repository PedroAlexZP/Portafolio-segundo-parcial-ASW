import type { JSONSchema7 } from 'json-schema';
import { BackendClient } from '../services/backend-client';

export interface ToolHandlerContext {
  backendClient: BackendClient;
}

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: JSONSchema7;
  execute: (input: unknown) => Promise<unknown>;
}

export type ToolFactory = (ctx: ToolHandlerContext) => ToolDefinition;
