import { ToolFactory } from './types';
import {
  evaluarReglasPostulacion,
  resumirServicio,
  resumirVacante,
} from './postulacion-rules';

interface ValidarPostulacionInput {
  servicioId: string;
  vacanteId: string;
}

export const validarPostulacionTool: ToolFactory = ({ backendClient }) => ({
  name: 'validar_postulacion',
  description:
    'Verifica si una postulación es posible comprobando la existencia del servicio y la vacante, disponibilidad del servicio y el cupo de postulaciones.',
  inputSchema: {
    type: 'object',
    required: ['servicioId', 'vacanteId'],
    properties: {
      servicioId: {
        type: 'string',
        description: 'Identificador del servicio (UUID).',
        minLength: 10,
      },
      vacanteId: {
        type: 'string',
        description: 'Identificador de la vacante (UUID).',
        minLength: 10,
      },
    },
    additionalProperties: false,
  },
  execute: async (rawInput: unknown) => {
    const input = rawInput as ValidarPostulacionInput;

    const [servicio, vacante] = await Promise.all([
      backendClient.getServicioById(input.servicioId),
      backendClient.getVacanteById(input.vacanteId),
    ]);

    const reglas = evaluarReglasPostulacion(servicio, vacante);
    const puedePostular = reglas.every((regla) => regla.valida);

    return {
      puedePostular,
      reglas,
      servicio: resumirServicio(servicio),
      vacante: resumirVacante(vacante),
    };
  },
});
