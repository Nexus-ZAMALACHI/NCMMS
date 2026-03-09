
import React from 'react';

interface DashboardCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color?: 'blue' | 'red' | 'yellow' | 'green';
}

const DashboardCard: React.FC<DashboardCardProps> = ({ title, value, icon, color = 'blue' }) => {
    const colorClasses = {
        blue: 'text-blue-600 dark:text-blue-400',
        red: 'text-red-600 dark:text-red-400',
        yellow: 'text-yellow-500 dark:text-yellow-400',
        green: 'text-green-600 dark:text-green-400',
    };

    return (
        <div className="p-5 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-[rgb(var(--color-border))] flex items-start space-x-4">
            <div className={`flex-shrink-0 ${colorClasses[color]}`}>
                {icon}
            </div>
            <div>
                <h3 className="text-sm font-medium text-[rgb(var(--color-text-secondary))] uppercase tracking-wider">{title}</h3>
                <p className="mt-1 text-2xl lg:text-3xl font-bold text-[rgb(var(--color-text-primary))]">{value}</p>
            </div>
        </div>
    );
};

export default DashboardCard;