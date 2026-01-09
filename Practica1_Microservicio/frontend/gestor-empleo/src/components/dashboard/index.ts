/**
 * Archivo de exportaciones centralizadas para el Dashboard
 */

// Componentes principales
export { default as Dashboard } from '../../pages/Dashboard';

// Componentes de dashboard
export { StatCard, ChartCard } from '../DashboardCards';

// Hooks personalizados
export { useDashboardData } from '../../hooks/useDashboardData';

// Servicios
export { dashboardService } from '../../services/dashboardService';

// Tipos TypeScript
export type {
  ResumenGeneral,
  PostulacionesPorTipo,
  ResumenGeneralResponse,
  PostulacionesPorTipoResponse
} from '../../types/dashboard.types';