/**
 * Tipos TypeScript para las consultas GraphQL del Dashboard
 * Corresponden exactamente a los tipos definidos en el backend Python
 */

// Tipos para ResumenGeneral
export interface PostulacionesPorEstado extends Record<string, string | number> {
  estado: string;
  cantidad: number;
}

export interface ResumenGeneral {
  totalUsuarios: number;
  totalVacantes: number;
  totalPostulaciones: number;
  totalContratos: number;
  usuariosActivos: number;
  vacantesActivas: number;
  postulacionesPorEstado: PostulacionesPorEstado[];
}

// Tipos para PostulacionesPorTipo  
export interface PostulacionesPorTipo extends Record<string, string | number> {
  tipoTrabajo: string;
  totalPostulaciones: number;
  totalUsuariosUnicos: number;
}

// Tipos para las respuestas GraphQL
export interface ResumenGeneralResponse {
  resumenGeneral: ResumenGeneral;
}

export interface PostulacionesPorTipoResponse {
  postulacionesPorTipoTrabajo: PostulacionesPorTipo[];
}

// Query strings para GraphQL
export const RESUMEN_GENERAL_QUERY = `
  query ResumenGeneral {
    resumenGeneral {
      totalUsuarios
      totalVacantes
      totalPostulaciones
      totalContratos
      usuariosActivos
      vacantesActivas
      postulacionesPorEstado {
        estado
        cantidad
      }
    }
  }
`;

export const POSTULACIONES_POR_TIPO_QUERY = `
  query PostulacionesPorTipo {
    postulacionesPorTipoTrabajo {
      tipoTrabajo
      totalPostulaciones
      totalUsuariosUnicos
    }
  }
`;

// Tipos para el estado del dashboard
export interface DashboardState {
  resumenGeneral: ResumenGeneral | null;
  postulacionesPorTipo: PostulacionesPorTipo[] | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

// Tipos para props de componentes
export interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon?: string;
  color?: 'primary' | 'success' | 'warning' | 'info';
}

export interface ChartCardProps {
  title: string;
  data: PostulacionesPorTipo[] | PostulacionesPorEstado[];
  type: 'bar' | 'pie' | 'doughnut';
  height?: number;
}