import React from 'react';
import { ChartDataPoint } from '../../types';

interface BarChartProps {
  data: ChartDataPoint[];
  width?: number;
  height?: number;
}

const BarChart: React.FC<BarChartProps> = ({ data, width = 500, height = 300 }) => {
  const padding = { top: 20, right: 20, bottom: 40, left: 40 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxValue = Math.max(...data.map(d => d.value), 0);
  const xScale = chartWidth / data.length;
  const yScale = maxValue > 0 ? chartHeight / maxValue : 0;

  const barWidth = xScale * 0.7;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
      <g transform={`translate(${padding.left}, ${padding.top})`}>
        {/* Y-Axis */}
        <line x1="0" y1="0" x2="0" y2={chartHeight} stroke="#cbd5e1" />
        {Array.from({ length: 5 }).map((_, i) => {
          const y = (i / 4) * chartHeight;
          const value = (maxValue * (1 - i / 4)).toFixed(0);
          return (
            <g key={i}>
              <line x1="-5" y1={y} x2={chartWidth} y2={y} stroke="#e2e8f0" strokeDasharray="2,2" />
              <text x="-10" y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                {value}
              </text>
            </g>
          );
        })}

        {/* X-Axis */}
        <line x1="0" y1={chartHeight} x2={chartWidth} y2={chartHeight} stroke="#cbd5e1" />

        {/* Bars and Labels */}
        {data.map((d, i) => {
          const x = i * xScale + (xScale - barWidth) / 2;
          const y = chartHeight - d.value * yScale;
          const h = d.value * yScale;
          
          return (
            <g key={d.label}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={h}
                fill={d.color || '#4f46e5'}
                className="transition-opacity duration-200 opacity-80 hover:opacity-100"
              >
                 <title>{`${d.label}: ${d.value}`}</title>
              </rect>
              <text
                x={i * xScale + xScale / 2}
                y={chartHeight + 15}
                textAnchor="middle"
                fontSize="10"
                fill="#64748b"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
};

export default BarChart;
