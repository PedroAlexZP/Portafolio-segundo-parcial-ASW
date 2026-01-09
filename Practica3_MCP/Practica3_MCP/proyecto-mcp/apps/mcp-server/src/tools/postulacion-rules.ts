import { appConfig } from '../config';
import { ServicioRecord, VacanteRecord } from '../services/backend-client';

export interface ReglaEvaluada {
  codigo: string;
  descripcion: string;
  valida: boolean;
  detalle?: string;
}

const ESTADOS_PROHIBIDOS = ['finalizado', 'cerrado'];

export const evaluarReglasPostulacion = (
  servicio: ServicioRecord,
  vacante: VacanteRecord,
): ReglaEvaluada[] => {
  const postulacionesActuales = vacante.postulaciones?.length ?? 0;

  return [
    {
      codigo: 'SERVICIO_SIN_TRABAJADOR',
      descripcion: 'El servicio no debe tener un trabajador asignado.',
      valida: !servicio.trabajador_id,
      detalle: servicio.trabajador_id
        ? `El servicio ya tiene trabajador ${servicio.trabajador_id}`
        : undefined,
    },
    {
      codigo: 'SERVICIO_ESTADO_VIGENTE',
      descripcion: 'El estado del servicio no puede ser FINALIZADO ni CERRADO.',
      valida: !ESTADOS_PROHIBIDOS.includes(
        servicio.estadoServicio.toLowerCase(),
      ),
      detalle: servicio.estadoServicio,
    },
    {
      codigo: 'VACANTE_TIENE_CUPO',
      descripcion: `La vacante debe tener menos de ${appConfig.maxPostulacionesPerVacante} postulaciones activas.`,
      valida: postulacionesActuales < appConfig.maxPostulacionesPerVacante,
      detalle: `Postulaciones actuales: ${postulacionesActuales}`,
    },
  ];
};

export const resumirServicio = (servicio: ServicioRecord) => ({
  id: servicio.id_servicio,
  nombre: servicio.nombre,
  estado: servicio.estadoServicio,
  trabajadorAsignado: servicio.trabajador_id ?? null,
});

export const resumirVacante = (vacante: VacanteRecord) => ({
  id: vacante.id_vacante,
  descripcion: vacante.descripcion,
  profesional: vacante.profesional,
  postulacionesActuales: vacante.postulaciones?.length ?? 0,
});
