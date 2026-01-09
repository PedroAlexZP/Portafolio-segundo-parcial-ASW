import React from 'react';
import { ChartCard } from '../components/DashboardCards';
import { useDashboardData } from '../hooks/useDashboardData';
import '../styles/dashboard.css';

/**
 * Página principal del Dashboard Administrativo
 */
const Dashboard: React.FC = () => {
  const {
    resumenGeneral,
    postulacionesPorTipo,
    loading,
    error,
    refetch
  } = useDashboardData();

  const resumenGeneralChartData = resumenGeneral
    ? [
        {
          categoria: 'Total Usuarios',
          cantidad: resumenGeneral.totalUsuarios
        },
        {
          categoria: 'Total Vacantes',
          cantidad: resumenGeneral.totalVacantes
        },
        {
          categoria: 'Total Postulaciones',
          cantidad: resumenGeneral.totalPostulaciones
        },
        {
          categoria: 'Total Contratos',
          cantidad: resumenGeneral.totalContratos
        }
      ]
    : [];

  const actividadChartData = resumenGeneral
    ? [
        {
          categoria: 'Usuarios Activos',
          cantidad: resumenGeneral.usuariosActivos
        },
        {
          categoria: 'Vacantes Activas',
          cantidad: resumenGeneral.vacantesActivas
        }
      ]
    : [];

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-error">
        <div className="error-container">
          <h2 className="error-title">Error cargando dashboard</h2>
          <p className="error-message">{error}</p>
          <button 
            onClick={refetch}
            className="btn-retry"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">

        {/* Header */}
        <div className="dashboard-header">
          <h1 className="dashboard-title">Dashboard Administrativo</h1>
          <p className="dashboard-subtitle">
            Vista general del sistema de gestión de empleo
          </p>
        </div>

        {/* Gráficos */}
        <div className="charts-grid">
          <ChartCard
            title="Resumen General"
            data={resumenGeneralChartData}
            chartType="bar"
            dataKey="cantidad"
            labelKey="categoria"
            layout="vertical"
          />

          <ChartCard
            title="Actividad"
            data={actividadChartData}
            chartType="bar"
            dataKey="cantidad"
            labelKey="categoria"
          />

          <ChartCard
            title="Postulaciones por Tipo de Trabajo"
            data={postulacionesPorTipo || []}
            chartType="bar"
            dataKey="totalPostulaciones"
            labelKey="tipoTrabajo"
          />
          
          {resumenGeneral?.postulacionesPorEstado && (
            <ChartCard
              title="Estados de Postulaciones"
              data={resumenGeneral.postulacionesPorEstado}
              chartType="pie"
              dataKey="cantidad"
              labelKey="estado"
            />
          )}
        </div>

        {/* Tabla detallada */}
        <div className="table-card">
          <h3 className="table-title">Detalle por Tipo de Trabajo</h3>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr className="table-head-row">
                  <th className="table-header">Tipo de Trabajo</th>
                  <th className="table-header">Total Postulaciones</th>
                  <th className="table-header">Usuarios Únicos</th>
                  <th className="table-header">Promedio por Usuario</th>
                </tr>
              </thead>

              <tbody className="table-body">
                {postulacionesPorTipo?.map((tipo, index) => (
                  <tr key={index} className="table-row">
                    <td className="table-cell">{tipo.tipoTrabajo}</td>
                    <td className="table-cell">{tipo.totalPostulaciones}</td>
                    <td className="table-cell">{tipo.totalUsuariosUnicos}</td>
                    <td className="table-cell">
                      {tipo.totalUsuariosUnicos > 0 
                        ? (tipo.totalPostulaciones / tipo.totalUsuariosUnicos).toFixed(1)
                        : '0'
                      }
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        </div>

        {/* Botón Actulizar */}
        <div className="update-button-wrapper">
          <button
            onClick={refetch}
            className="btn-update"
          >
            🔄 Actualizar Datos
          </button>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
