import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

// Tipos simplificados para los componentes
interface ChartDataItem {
  [key: string]: string | number;
}

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon?: string;
  color?: 'blue' | 'green' | 'yellow' | 'purple' | 'red';
}

interface ChartCardProps {
  title: string;
  data: ChartDataItem[];
  chartType: 'bar' | 'pie';
  dataKey: string;
  labelKey: string;
  layout?: 'horizontal' | 'vertical';
}

/**
 * Tarjeta de estadísticas simples
 */
export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  color = 'blue',
  icon
}) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    green: 'bg-green-50 border-green-200 text-green-800',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    purple: 'bg-purple-50 border-purple-200 text-purple-800',
    red: 'bg-red-50 border-red-200 text-red-800'
  };

  return (
    <div className={`
      p-6 rounded-xl border-2 transition-all duration-200
      hover:shadow-lg hover:scale-105 cursor-pointer
      ${colorClasses[color]}
    `}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium opacity-75 mb-1">
            {title}
          </p>
          <p className="text-3xl font-bold mb-2">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>
          {subtitle && (
            <p className="text-sm opacity-60">
              {subtitle}
            </p>
          )}
        </div>
        {icon && (
          <div className="text-2xl opacity-50 ml-4">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Tarjeta para gráficos y datos complejos
 */
export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  data,
  chartType,
  dataKey,
  labelKey,
  layout = 'horizontal'
}) => {
  const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6'];
  const chartContainerStyle: React.CSSProperties = {
    width: '100%',
    height: '18rem'
  };
  const isVerticalLayout = layout === 'vertical';
  const barRadius: [number, number, number, number] = isVerticalLayout
    ? [0, 8, 8, 0]
    : [8, 8, 0, 0];
  const formatTooltipValue = (value: number) => value.toString();
  const formatTooltipLabel = (label: string, payload: readonly any[]) => {
    if (isVerticalLayout && payload.length > 0) {
      const categoryLabel = (payload[0] as any)?.payload?.[labelKey];
      if (typeof categoryLabel === 'string') {
        return categoryLabel;
      }
    }
    return label;
  };
  
  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <p className="text-gray-600">No hay datos disponibles</p>
        </div>
      </div>
    );
  }

  if (chartType === 'pie') {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <div style={chartContainerStyle}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={data}
                dataKey={dataKey}
                nameKey={labelKey}
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {data.map((_, index) => (
                  <Cell key={index} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => value.toString()} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      <div style={chartContainerStyle}>
        <ResponsiveContainer>
          <BarChart
            data={data}
            layout={isVerticalLayout ? 'vertical' : 'horizontal'}
            margin={isVerticalLayout ? { top: 16, right: 24, bottom: 16, left: 24 } : undefined}
          >
            <CartesianGrid strokeDasharray="3 3" />
            {isVerticalLayout ? (
              <>
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis
                  type="category"
                  dataKey={labelKey}
                  tick={{ fontSize: 12 }}
                  width={140}
                />
              </>
            ) : (
              <>
                <XAxis dataKey={labelKey} tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              </>
            )}
            <Tooltip
              formatter={formatTooltipValue}
              labelFormatter={formatTooltipLabel}
            />
            <Bar dataKey={dataKey} radius={barRadius}>
              {data.map((_, index) => (
                <Cell key={index} fill={colors[index % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};