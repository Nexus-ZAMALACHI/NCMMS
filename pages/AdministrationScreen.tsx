
import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { UsersIcon, CogIcon, ArrowPathIcon, CloudArrowUpIcon, OdooIcon } from '../components/icons';

const AdministrationScreen: React.FC = () => {
    const { t } = useLanguage();

    const SapIcon = () => (
        <svg viewBox="0 0 100 50" className="w-8 h-8 text-blue-500" fill="currentColor">
            <path d="M48.2,0h-4.3c-1.2,0-2.8,0.1-4.7,0.4c-4.9,0.7-8.3,4-8.3,8.9v32.2c0,4.9,3.4,8.2,8.3,8.9c1.9,0.3,3.5,0.4,4.7,0.4h4.3V0z M36.4,25c0-4.9,2.8-8.2,8.1-8.2h3.7v16.4h-3.7C39.2,33.2,36.4,30,36.4,25z"/>
            <path d="M68.5,10.6l-1.3,4.5h-9.2l-1.3-4.5H50v38.8h6.4V34.1h8l1.3,4.5h7.1l-6.2-22.3L68.5,10.6z M68,28.2h-8.8l3.1-10.9L68,28.2z"/>
            <polygon points="93.6,10.6 82.5,29.9 82.5,10.6 76.2,10.6 76.2,49.4 82.8,49.4 93.8,30.1 93.8,49.4 100,49.4 100,10.6 "/>
        </svg>
    );

    const adminCards = [
        { title: t('userManagement'), to: '/administration/users', icon: <UsersIcon className="w-8 h-8 text-blue-500"/>, description: 'Manage users, roles, and permissions.' },
        { title: t('userGroups'), to: '/administration/user-groups', icon: <UsersIcon className="w-8 h-8 text-blue-500"/>, description: 'Manage user groups and role permissions.' },
        { title: t('sapB1Integration'), to: '/administration/sap-integration', icon: <SapIcon />, description: 'Configure the connection to SAP Business One.' },
        { title: t('odooIntegration'), to: '/administration/odoo-integration', icon: <OdooIcon className="w-8 h-8"/>, description: 'Configure the connection to Odoo ERP.' },
        { title: t('syncHistory'), to: '/administration/sap-integration/history', icon: <ArrowPathIcon className="w-8 h-8 text-blue-500"/>, description: 'View the history of data synchronizations.' },
        { title: t('dataImport'), to: '/administration/import', icon: <CloudArrowUpIcon className="w-8 h-8 text-blue-500"/>, description: 'Bulk import assets, parts, or users via CSV.' },
        { title: t('systemSettings'), to: '/administration/settings', icon: <CogIcon className="w-8 h-8 text-blue-500"/>, description: 'Manage global application settings.' },
    ];

    return (
        <div>
            <h1 className="mb-6 text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">{t('administration')}</h1>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {adminCards.map(card => (
                    <Link key={card.title} to={card.to} className="block p-6 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow duration-200">
                        <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0">
                                {card.icon}
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">{card.title}</h2>
                                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{card.description}</p>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default AdministrationScreen;
