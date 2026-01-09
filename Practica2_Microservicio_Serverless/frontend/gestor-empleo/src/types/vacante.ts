// Replicación del esquema de la tabla public.vacante
import type { Usuario } from './usuario';
import type { HojaVida } from './hojaVida';
import type { CategoriaTrabajo } from './categoriaTrabajo';

export interface Vacante {
  id_vacante: string;
  descripcion: string;
  profesional: boolean;
  usuario_id?: string;
  hoja_vida_id?: string;
  categoriaId?: string;
  // Relaciones pobladas (cuando se hace JOIN en el backend)
  usuario?: Usuario;
  hojaVida?: HojaVida;
  categoria?: CategoriaTrabajo;
}
