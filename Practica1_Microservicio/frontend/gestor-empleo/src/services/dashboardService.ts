/**
 * Servicio GraphQL para consumir datos del dashboard
 * Se conecta al backend Python GraphQL (puerto 8000)
 */

import {
  type ResumenGeneralResponse,
  type PostulacionesPorTipoResponse,
  RESUMEN_GENERAL_QUERY,
  POSTULACIONES_POR_TIPO_QUERY
} from '../types/dashboard.types';

// Configuración del cliente GraphQL
const GRAPHQL_BASE_URL = 'http://localhost:8000';
const GRAPHQL_ENDPOINT = `${GRAPHQL_BASE_URL}/graphql`;

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: string[];
  }>;
}

class DashboardService {
  private async executeQuery<T>(query: string): Promise<T> {
    try {
      console.log('🚀 Executing GraphQL query:', query.split('\n')[1]); // Log query name
      
      const response = await fetch(GRAPHQL_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: query
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
      }

      const result: GraphQLResponse<T> = await response.json();

      // Manejar errores de GraphQL
      if (result.errors && result.errors.length > 0) {
        console.error('❌ GraphQL Errors:', result.errors);
        throw new Error(`GraphQL Error: ${result.errors[0].message}`);
      }

      if (!result.data) {
        throw new Error('No data received from GraphQL endpoint');
      }

      console.log('✅ GraphQL query successful');
      return result.data;

    } catch (error) {
      console.error('❌ Error in GraphQL query:', error);
      
      // Mejorar el mensaje de error para el usuario
      if (error instanceof Error) {
        if (error.message.includes('fetch')) {
          throw new Error('No se puede conectar al servidor GraphQL. Asegúrate de que esté ejecutándose en http://localhost:8000');
        }
        throw error;
      }
      
      throw new Error('Error desconocido en la consulta GraphQL');
    }
  }

  /**
   * Obtener resumen general del sistema
   */
  async getResumenGeneral(): Promise<ResumenGeneralResponse> {
    console.log('📊 Fetching resumen general...');
    return await this.executeQuery<ResumenGeneralResponse>(RESUMEN_GENERAL_QUERY);
  }

  /**
   * Obtener estadísticas de postulaciones por tipo de trabajo
   */
  async getPostulacionesPorTipo(): Promise<PostulacionesPorTipoResponse> {
    console.log('📈 Fetching postulaciones por tipo...');
    return await this.executeQuery<PostulacionesPorTipoResponse>(POSTULACIONES_POR_TIPO_QUERY);
  }

  /**
   * Obtener todos los datos del dashboard en una sola llamada
   */
  async getAllDashboardData() {
    console.log('🔄 Fetching all dashboard data...');
    
    try {
      // Ejecutar ambas queries en paralelo para mejor rendimiento
      const [resumenResponse, postulacionesResponse] = await Promise.all([
        this.getResumenGeneral(),
        this.getPostulacionesPorTipo()
      ]);

      return {
        resumenGeneral: resumenResponse.resumenGeneral,
        postulacionesPorTipo: postulacionesResponse.postulacionesPorTipoTrabajo
      };
      
    } catch (error) {
      console.error('❌ Error fetching dashboard data:', error);
      throw error;
    }
  }

  /**
   * Verificar si el servidor GraphQL está disponible
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${GRAPHQL_BASE_URL}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      return response.ok;
    } catch {
      return false;
    }
  }
}

// Instancia singleton del servicio
export const dashboardService = new DashboardService();

// Export del servicio para testing
export { DashboardService };