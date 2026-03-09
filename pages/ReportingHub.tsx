
import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import ReportCard from '../components/ReportCard';
import { ChartPieIcon, DocumentDuplicateIcon, ChartBarIcon, WrenchScrewdriverIcon, CubeIcon, ArchiveBoxIcon, BanknotesIcon, UsersIcon, ShieldCheckIcon } from '../components/icons';

const ReportingHub: React.FC = () => {
    const { t } = useLanguage();

    const dashboardCards = [
        { to: '/dashboards/maintenance', icon: <WrenchScrewdriverIcon className="w-8 h-8"/>, title: t('maintenanceDashboard'), description: 'Overview of work orders, trends, and technician performance.' },
        { to: '/dashboards/assets', icon: <CubeIcon className="w-8 h-8"/>, title: t('assetDashboard'), description: 'Monitor asset uptime, downtime, and maintenance costs.' },
        { to: '/dashboards/inventory', icon: <ArchiveBoxIcon className="w-8 h-8"/>, title: t('inventoryDashboard'), description: 'Track part consumption, stock levels, and costs.' },
        { to: '/dashboards/financial', icon: <BanknotesIcon className="w-8 h-8"/>, title: t('financialDashboard'), description: 'Analyze maintenance spending against budgets.' },
        { to: '/dashboards/personnel', icon: <UsersIcon className="w-8 h-8"/>, title: t('personnelDashboard'), description: 'View technician workload and performance metrics.' },
        { to: '/dashboards/safety', icon: <ShieldCheckIcon className="w-8 h-8"/>, title: t('safetyDashboard'), description: 'Analyze incident reports and safety trends.' },
    ];

    return (
        <div>
            <div className="mb-8">
                <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <ChartPieIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400"/>
                    {t('reportingHub')}
                </h1>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{t('reportingHubDesc')}</p>
            </div>

            <div className="mb-10">
                <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">Dashboards</h2>
                 <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{t('dashboardsDesc')}</p>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {dashboardCards.map(card => (
                        <ReportCard
                            key={card.to}
                            to={card.to}
                            icon={card.icon}
                            title={card.title}
                            description={card.description}
                        />
                    ))}
                </div>
            </div>

             <div>
                <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">Report Generator</h2>
                <div className="grid grid-cols-1 gap-6">
                    <ReportCard
                        to="/reports"
                        icon={<DocumentDuplicateIcon className="w-8 h-8" />}
                        title={t('reportGenerator')}
                        description={t('reportGeneratorDesc')}
                    />
                </div>
            </div>
        </div>
    );
};

export default ReportingHub;
