/**
 * Hook personalizado para manejar los datos del dashboard
 * Incluye estado de carga, errores y refetch automático
 */

import { useState, useEffect, useCallback } from 'react';
import { dashboardService } from '../services/dashboardService';
import type {
  ResumenGeneral,
  PostulacionesPorTipo
} from '../types/dashboard.types';

interface UseDashboardDataReturn {
  // Estado de los datos
  resumenGeneral: ResumenGeneral | null;
  postulacionesPorTipo: PostulacionesPorTipo[];
  
  // Estado de la UI
  loading: boolean;
  error: string | null;
  isServerOnline: boolean;
  
  // Acciones
  refetch: () => Promise<void>;
  clearError: () => void;
}

export const useDashboardData = (): UseDashboardDataReturn => {
  const [state, setState] = useState({
    resumenGeneral: null as ResumenGeneral | null,
    postulacionesPorTipo: [] as PostulacionesPorTipo[],
    loading: true,
    error: null as string | null,
    isServerOnline: false
  });

  /**
   * Verificar estado del servidor GraphQL
   */
  const checkServerHealth = useCallback(async () => {
    try {
      const isOnline = await dashboardService.checkHealth();
      setState(prev => ({ ...prev, isServerOnline: isOnline }));
      return isOnline;
    } catch {
      setState(prev => ({ ...prev, isServerOnline: false }));
      return false;
    }
  }, []);

  /**
   * Cargar datos del dashboard
   */
  const fetchDashboardData = useCallback(async () => {
    console.log('🔄 Loading dashboard data...');
    
    setState(prev => ({
      ...prev,
      loading: true,
      error: null
    }));

    try {
      // Verificar conectividad primero
      const serverOnline = await checkServerHealth();
      
      if (!serverOnline) {
        throw new Error('El servidor GraphQL no está disponible. Verifica que esté ejecutándose en http://localhost:8000');
      }

      // Cargar datos
      const data = await dashboardService.getAllDashboardData();
      
      console.log('✅ Dashboard data loaded successfully:', {
        resumenGeneral: data.resumenGeneral,
        postulacionesCount: data.postulacionesPorTipo.length
      });

      setState(prev => ({
        ...prev,
        resumenGeneral: data.resumenGeneral,
        postulacionesPorTipo: data.postulacionesPorTipo,
        loading: false,
        error: null,
        isServerOnline: true
      }));

    } catch (error) {
      console.error('❌ Error loading dashboard data:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';

      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
        isServerOnline: false
      }));
    }
  }, [checkServerHealth]);

  /**
   * Limpiar errores
   */
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  /**
   * Refetch manual de datos
   */
  const refetch = useCallback(async () => {
    console.log('🔄 Manual refetch triggered');
    await fetchDashboardData();
  }, [fetchDashboardData]);

  // Cargar datos al montar el componente
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Auto-refetch cada 5 minutos si no hay errores
  useEffect(() => {
    if (state.error) return;

    const interval = setInterval(() => {
      console.log('⏰ Auto-refetch dashboard data');
      fetchDashboardData();
    }, 5 * 60 * 1000); // 5 minutos

    return () => clearInterval(interval);
  }, [fetchDashboardData, state.error]);

  return {
    // Datos
    resumenGeneral: state.resumenGeneral,
    postulacionesPorTipo: state.postulacionesPorTipo,
    
    // Estado UI
    loading: state.loading,
    error: state.error,
    isServerOnline: state.isServerOnline,
    
    // Acciones
    refetch,
    clearError
  };
};

/**
 * Hook especializado para solo obtener el resumen general
 */
export const useResumenGeneral = () => {
  const [data, setData] = useState<ResumenGeneral | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await dashboardService.getResumenGeneral();
      setData(response.resumenGeneral);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
};

/**
 * Hook especializado para obtener postulaciones por tipo
 */
export const usePostulacionesPorTipo = () => {
  const [data, setData] = useState<PostulacionesPorTipo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await dashboardService.getPostulacionesPorTipo();
      setData(response.postulacionesPorTipoTrabajo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
};