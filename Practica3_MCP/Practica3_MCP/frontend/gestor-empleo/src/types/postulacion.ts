// Replicación del esquema de la tabla public.postulacion
import type { Usuario } from './usuario';
import type { Vacante } from './vacante';
import type { Contrato } from './contrato';

export interface Postulacion {
  id_postulacion: string;
  estado_postulacion: string;
  vacante_id?: string;
  usuario_id?: string;
  contratoIdContrato?: string;
  // Relaciones pobladas (cuando se hace JOIN en el backend)
  vacante?: Vacante;
  usuario?: Usuario;
  contrato?: Contrato;
}
