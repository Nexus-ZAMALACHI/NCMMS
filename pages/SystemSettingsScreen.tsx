
import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import SettingsCard from '../components/settings/SettingsCard';
import { PaletteIcon, ShareIcon, DatabaseIcon, BellAlertIcon, CogIcon, WrenchScrewdriverIcon, CubeIcon, ArchiveBoxIcon, ShieldCheckIcon, TruckIcon, BuildingStorefrontIcon, UsersIcon } from '../components/icons';

const SystemSettingsScreen: React.FC = () => {
    const { t } = useLanguage();

    const generalSettings = [
        { to: '/administration/settings/appearance', icon: <PaletteIcon className="w-8 h-8"/>, title: t('appearance'), description: t('appearanceDesc') },
        { to: '/administration/settings/modules', icon: <CogIcon className="w-8 h-8"/>, title: t('modules'), description: t('modulesDesc') },
        { to: '/administration/settings/workflows', icon: <ShareIcon className="w-8 h-8"/>, title: t('workflows'), description: t('workflowsDesc') },
        { to: '/administration/settings/sap-mapping', icon: <DatabaseIcon className="w-8 h-8"/>, title: t('sapMapping'), description: t('sapMappingDesc') },
        { to: '/administration/settings/notifications', icon: <BellAlertIcon className="w-8 h-8"/>, title: t('notifications'), description: t('notificationsDesc') },
    ];

    const moduleConfigurations = [
        { 
            to: '/administration/settings/modules/maintenance', 
            icon: <WrenchScrewdriverIcon className="w-8 h-8 text-blue-600"/>, 
            title: 'Maintenance Configuration', 
            description: 'Configure Work Order Types, Failure Codes, SLAs, Priority Matrices, and Automation Rules.' 
        },
        { 
            to: '/administration/settings/modules/assets', 
            icon: <CubeIcon className="w-8 h-8 text-green-600"/>, 
            title: 'Asset Management Setup', 
            description: 'Define Asset Trees, Criticality Scoring, Meter Types, Depreciation Logic, and Classifications.' 
        },
        { 
            to: '/administration/settings/modules/inventory', 
            icon: <ArchiveBoxIcon className="w-8 h-8 text-orange-600"/>, 
            title: 'Inventory & Warehouse', 
            description: 'Setup Multi-Warehouse logic, Costing Methods (FIFO/LIFO), Cycle Counts, and Stock Thresholds.' 
        },
        { 
            to: '/administration/settings/modules/projects', 
            icon: <BuildingStorefrontIcon className="w-8 h-8 text-purple-600"/>, 
            title: 'Projects Configuration', 
            description: 'Define Project Types, Statuses, and Custom Fields for project management.' 
        },
        { 
            to: '/administration/settings/modules/crm', 
            icon: <UsersIcon className="w-8 h-8 text-pink-600"/>, 
            title: 'CRM & Customer Portal', 
            description: 'Manage Customer Types, Ticket Categories, and Portal branding options.' 
        },
        { 
            to: '/administration/settings/modules/safety', 
            icon: <ShieldCheckIcon className="w-8 h-8 text-red-600"/>, 
            title: 'Safety & Compliance', 
            description: 'Manage Permit Workflows, Risk Matrices, Incident Categories, PPE Standards, and Audits.' 
        },
        { 
            to: '/administration/settings/modules/rental', 
            icon: <TruckIcon className="w-8 h-8 text-teal-600"/>, 
            title: 'Equipment Rental', 
            description: 'Configure rental categories, pricing rules, and contract terms for internal or external equipment rentals.' 
        },
    ];

    return (
        <div>
            <div className="mb-8">
                <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <CogIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400"/>
                    {t('settingsHub')}
                </h1>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{t('settingsHubDesc')}</p>
            </div>
            
            <div className="mb-10">
                <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">Module Configuration (Deep Dive)</h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {moduleConfigurations.map(card => (
                        <SettingsCard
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
                <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">General System Settings</h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {generalSettings.map(card => (
                        <SettingsCard
                            key={card.to}
                            to={card.to}
                            icon={card.icon}
                            title={card.title}
                            description={card.description}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SystemSettingsScreen;
