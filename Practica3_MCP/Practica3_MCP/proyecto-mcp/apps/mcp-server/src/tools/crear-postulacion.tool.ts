import { ToolFactory } from './types';
import {
  evaluarReglasPostulacion,
  resumirServicio,
  resumirVacante,
} from './postulacion-rules';

interface CrearPostulacionInput {
  servicioId: string;
  vacanteId: string;
  usuarioId: string;
  estadoPostulacion?: string;
}

export const crearPostulacionTool: ToolFactory = ({ backendClient }) => ({
  name: 'crear_postulacion',
  description:
    'Registra una nueva postulación para una vacante cuando las validaciones de servicio y cupos se cumplen.',
  inputSchema: {
    type: 'object',
    required: ['servicioId', 'vacanteId', 'usuarioId'],
    properties: {
      servicioId: {
        type: 'string',
        description: 'Servicio relacionado que motiva la postulación (UUID).',
        minLength: 10,
      },
      vacanteId: {
        type: 'string',
        description: 'Vacante objetivo (UUID).',
        minLength: 10,
      },
      usuarioId: {
        type: 'string',
        description: 'Usuario que realiza la postulación (UUID).',
        minLength: 10,
      },
      estadoPostulacion: {
        type: 'string',
        description: 'Estado inicial (por defecto PENDIENTE).',
        default: 'PENDIENTE',
      },
    },
    additionalProperties: false,
  },
  execute: async (rawInput: unknown) => {
    const input = rawInput as CrearPostulacionInput;
    const estadoPostulacion = input.estadoPostulacion ?? 'PENDIENTE';

    const [servicio, vacante] = await Promise.all([
      backendClient.getServicioById(input.servicioId),
      backendClient.getVacanteById(input.vacanteId),
    ]);

    const reglas = evaluarReglasPostulacion(servicio, vacante);
    const reglasFallidas = reglas.filter((regla) => !regla.valida);

    if (reglasFallidas.length > 0) {
      return {
        ejecutado: false,
        mensaje: 'La postulación no se creó porque fallaron las validaciones.',
        reglas,
      };
    }

    const postulacion = await backendClient.createPostulacion({
      vacante_id: input.vacanteId,
      usuario_id: input.usuarioId,
      estado_postulacion: estadoPostulacion,
    });

    return {
      ejecutado: true,
      postulacion,
      servicio: resumirServicio(servicio),
      vacante: resumirVacante(vacante),
    };
  },
});
