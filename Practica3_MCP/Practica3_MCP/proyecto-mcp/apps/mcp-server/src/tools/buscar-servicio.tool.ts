import { ToolFactory } from './types';
import { ServicioRecord } from '../services/backend-client';

interface BuscarServicioInput {
  nombre?: string;
  estadoServicio?: string;
  clienteId?: string;
  trabajadorAsignado?: boolean;
}

const normalizar = (valor?: string) => valor?.toLowerCase().trim();

export const buscarServicioTool: ToolFactory = ({ backendClient }) => ({
  name: 'buscar_servicio',
  description:
    'Busca servicios registrados filtrando por nombre, estado, cliente o si cuentan con trabajador asignado.',
  inputSchema: {
    type: 'object',
    properties: {
      nombre: {
        type: 'string',
        description: 'Filtro opcional por coincidencia parcial en el nombre del servicio.',
        minLength: 2,
      },
      estadoServicio: {
        type: 'string',
        description: 'Filtro exacto por estado del servicio (por ejemplo: PENDIENTE, EN_PROGRESO, FINALIZADO).',
        minLength: 3,
      },
      clienteId: {
        type: 'string',
        description: 'Identificador del cliente dueño del servicio (UUID).',
        minLength: 10,
      },
      trabajadorAsignado: {
        type: 'boolean',
        description: 'Si es true, solo devuelve servicios con trabajador asignado; si es false, solo los que están libres.',
      },
    },
    additionalProperties: false,
  },
  execute: async (rawInput: unknown) => {
    const filtros = rawInput as BuscarServicioInput;
    const servicios = await backendClient.listServicios();

    const coincidencias = servicios
      .filter((servicio) => coincideServicio(servicio, filtros))
      .map((servicio) => ({
        id: servicio.id_servicio,
        nombre: servicio.nombre,
        estado: servicio.estadoServicio,
        clienteId: servicio.cliente_id,
        trabajadorAsignado: Boolean(servicio.trabajador_id),
      }));

    return {
      total: coincidencias.length,
      filtrosAplicados: filtros,
      coincidencias,
    };
  },
});

const coincideServicio = (
  servicio: ServicioRecord,
  filtros: BuscarServicioInput,
): boolean => {
  if (filtros.nombre) {
    const needle = normalizar(filtros.nombre);
    if (!normalizar(servicio.nombre)?.includes(needle ?? '')) {
      return false;
    }
  }

  if (filtros.estadoServicio) {
    if (normalizar(servicio.estadoServicio) !== normalizar(filtros.estadoServicio)) {
      return false;
    }
  }

  if (filtros.clienteId) {
    if (servicio.cliente_id !== filtros.clienteId) {
      return false;
    }
  }

  if (typeof filtros.trabajadorAsignado === 'boolean') {
    const tieneTrabajador = Boolean(servicio.trabajador_id);
    if (tieneTrabajador !== filtros.trabajadorAsignado) {
      return false;
    }
  }

  return true;
};
