// Replicación del esquema de la tabla public.hoja_vida
import type { CategoriaTrabajo } from './categoriaTrabajo';

export interface HojaVida {
  id_hojaVida: string;
  usuario_id: string;
  experiencia: string;
  descripcion: string;
  habilidades: string;
  categoria_trabajo_id: string;
  // Relación poblada (cuando se hace JOIN en el backend)
  categoriaTrabajo?: CategoriaTrabajo;
}
