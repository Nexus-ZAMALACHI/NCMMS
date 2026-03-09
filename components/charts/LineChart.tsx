import React from 'react';
import { ChartDataPoint } from '../../types';

interface LineChartProps {
  data: ChartDataPoint[];
  width?: number;
  height?: number;
}

const LineChart: React.FC<LineChartProps> = ({ data, width = 500, height = 300 }) => {
  const padding = { top: 20, right: 20, bottom: 40, left: 40 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const maxValue = Math.max(...data.map(d => d.value), 0);
  const xScale = data.length > 1 ? chartWidth / (data.length - 1) : chartWidth;
  const yScale = maxValue > 0 ? chartHeight / maxValue : 0;

  const points = data
    .map((d, i) => `${i * xScale},${chartHeight - d.value * yScale}`)
    .join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
      <g transform={`translate(${padding.left}, ${padding.top})`}>
        {/* Y-Axis Grid Lines */}
        {Array.from({ length: 5 }).map((_, i) => {
          const y = (i / 4) * chartHeight;
          const value = Math.round(maxValue * (1 - i / 4));
          return (
            <g key={i}>
              <line x1="0" y1={y} x2={chartWidth} y2={y} stroke="#e2e8f0" strokeDasharray="2,2" />
              <text x="-10" y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                {value}
              </text>
            </g>
          );
        })}

        {/* X-Axis Labels */}
        {data.map((d, i) => (
          <text
            key={i}
            x={i * xScale}
            y={chartHeight + 20}
            textAnchor="middle"
            fontSize="10"
            fill="#64748b"
          >
            {d.label}
          </text>
        ))}
        
        <polyline
          fill="none"
          stroke="#4f46e5"
          strokeWidth="2"
          points={points}
        />
        
        {data.map((d, i) => (
          <circle
            key={i}
            cx={i * xScale}
            cy={chartHeight - d.value * yScale}
            r="4"
            fill="#4f46e5"
            stroke="white"
            strokeWidth="2"
            className="cursor-pointer"
          >
            <title>{`${d.label}: ${d.value}`}</title>
          </circle>
        ))}
      </g>
    </svg>
  );
};

export default LineChart;
