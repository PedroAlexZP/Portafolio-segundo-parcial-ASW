// Replicación del esquema de la tabla public.negociacion
export interface Negociacion {
  idNegociacion: string;
  diaTrabajo: string;
  horario: string;
  monto: string;
  ubicacion: string;
  servicioIdServicio?: string;
}
