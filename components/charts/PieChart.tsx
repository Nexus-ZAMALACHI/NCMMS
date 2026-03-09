import React from 'react';
import { ChartDataPoint } from '../../types';

interface PieChartProps {
  data: ChartDataPoint[];
  size?: number;
}

const PieChart: React.FC<PieChartProps> = ({ data, size = 200 }) => {
  const radius = size / 2;
  const center = radius;
  const total = data.reduce((sum, d) => sum + d.value, 0);

  if (total === 0) {
    return (
      <div className="flex items-center justify-center" style={{ width: size, height: size }}>
        <p className="text-sm text-gray-500">No data</p>
      </div>
    );
  }

  let startAngle = -0.25; // Start at the top

  const getCoordinatesForPercent = (percent: number) => {
    const x = center + radius * Math.cos(2 * Math.PI * percent);
    const y = center + radius * Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  return (
    <div className="flex items-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {data.map((d, i) => {
            const slicePercent = d.value / total;
            const [startX, startY] = getCoordinatesForPercent(startAngle);
            startAngle += slicePercent;
            const [endX, endY] = getCoordinatesForPercent(startAngle);

            const largeArcFlag = slicePercent > 0.5 ? 1 : 0;

            const pathData = [
            `M ${center},${center}`, // Move to center
            `L ${startX},${startY}`, // Line to start of arc
            `A ${radius},${radius} 0 ${largeArcFlag} 1 ${endX},${endY}`, // Arc
            'Z', // Close path
            ].join(' ');

            return (
                <path 
                    key={d.label} 
                    d={pathData} 
                    fill={d.color || '#ccc'} 
                    className="transition-transform duration-200 transform hover:scale-105"
                >
                    <title>{`${d.label}: ${d.value} (${((d.value / total) * 100).toFixed(1)}%)`}</title>
                </path>
            );
        })}
        </svg>
         <div className="ml-6 space-y-2">
            {data.map((d) => (
                <div key={d.label} className="flex items-center text-sm">
                    <span
                        className="w-3 h-3 mr-2 rounded-sm"
                        style={{ backgroundColor: d.color }}
                    ></span>
                    <span className="text-gray-600 dark:text-gray-300">{d.label}</span>
                    <span className="ml-auto font-medium text-gray-800 dark:text-gray-100">{d.value}</span>
                </div>
            ))}
        </div>
    </div>
  );
};

export default PieChart;
