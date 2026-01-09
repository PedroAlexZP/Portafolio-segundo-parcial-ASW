import { BackendClient } from '../services/backend-client';
import { buscarServicioTool } from './buscar-servicio.tool';
import { validarPostulacionTool } from './validar-postulacion.tool';
import { crearPostulacionTool } from './crear-postulacion.tool';
import { ToolDefinition, ToolFactory } from './types';

const factories: ToolFactory[] = [
  buscarServicioTool,
  validarPostulacionTool,
  crearPostulacionTool,
];

export const buildToolRegistry = (
  backendClient: BackendClient,
): ToolDefinition[] => {
  const ctx = { backendClient };
  return factories.map((factory) => factory(ctx));
};

export const toPublicDescriptor = (tool: ToolDefinition) => ({
  name: tool.name,
  description: tool.description,
  inputSchema: tool.inputSchema,
});
