import React from 'react';
import { Link } from 'react-router-dom';

interface SettingsCardProps {
    to: string;
    icon: React.ReactNode;
    title: string;
    description: string;
}

const SettingsCard: React.FC<SettingsCardProps> = ({ to, icon, title, description }) => {
    return (
        <Link 
            to={to} 
            className="block p-6 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg hover:scale-[1.02] transition-all duration-200"
        >
            <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 text-indigo-500 dark:text-indigo-400">
                    {icon}
                </div>
                <div>
                    <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">{title}</h2>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{description}</p>
                </div>
            </div>
        </Link>
    );
};

export default SettingsCard;
