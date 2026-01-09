// Replicación del esquema de la tabla public.contrato
export interface Contrato {
  id_contrato: string;
  fecha_inicio: string; // timestamp without time zone
  fecha_final: string; // timestamp without time zone
  pdf_url: string;
}
