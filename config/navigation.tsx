
import React from 'react';
import {
  WrenchScrewdriverIcon, UsersIcon, CogIcon, CalendarIcon,
  ArrowPathIcon, ChevronDownIcon, ChatBubbleIcon, EyeIcon,
  HomeIcon, CubeIcon, ArchiveBoxIcon, ShoppingCartIcon, DocumentTextIcon,
  BuildingStorefrontIcon, ShieldCheckIcon, BookOpenIcon, ChartPieIcon,
  ChartBarIcon, DocumentDuplicateIcon, BanknotesIcon, CloudArrowUpIcon,
  ClockIcon, QuestionMarkCircleIcon, TruckIcon, ClipboardDocumentCheckIcon,
  RectangleStackIcon, UserGroupIcon, LifebuoyIcon, LightBulbIcon,
  DatabaseIcon, AdjustmentsHorizontalIcon, DevicePhoneMobileIcon, RocketLaunchIcon,
  ClipboardListIcon
} from '../components/icons';
import { translations } from '../translations';

type LabelKey = keyof typeof translations.en;

export interface NavItemType {
    type: 'link';
    to: string;
    key: string;
    labelKey: LabelKey;
    icon: React.FC<React.SVGProps<SVGSVGElement>>;
    matchPaths?: string[];
}

export interface NavCollapsibleType {
    type: 'collapsible';
    key: string;
    labelKey: LabelKey;
    icon: React.FC<React.SVGProps<SVGSVGElement>>;
    icons: {
        ChevronDownIcon: React.FC<React.SVGProps<SVGSVGElement>>;
    }
    matchPaths?: string[];
    // Fix: Allow any NavigationItem as a child to support filtering logic correctly.
    children: NavigationItem[];
}

interface NavSectionType {
    type: 'section';
    labelKey: LabelKey;
    key?: string;
}

interface NavDividerType {
    type: 'divider';
    key?: string;
}

export type NavigationItem = NavItemType | NavCollapsibleType | NavSectionType | NavDividerType;

export const navigationConfig: NavigationItem[] = [
    { type: 'section', labelKey: 'main' },
    { type: 'link', to: '/dashboard', key: 'dashboard', labelKey: 'dashboard', icon: HomeIcon },
    { type: 'link', to: '/operator-dashboard', key: 'operator_dashboard', labelKey: 'operatorDashboard', icon: ClipboardListIcon },
    { type: 'link', to: '/technician-dashboard', key: 'technician_dashboard', labelKey: 'technicianDashboard', icon: DevicePhoneMobileIcon },
    { type: 'link', to: '/my-timesheet', key: 'my_timesheet', labelKey: 'myTimesheet', icon: ClockIcon },

    { type: 'divider' },
    { type: 'section', labelKey: 'management' },

    { type: 'link', to: '/maintenance', key: 'maintenance', labelKey: 'workOrders', icon: WrenchScrewdriverIcon, matchPaths:['/work-orders/'] },
    { type: 'link', to: '/pm-schedules', key: 'pm_schedules', labelKey: 'pmSchedules', icon: CalendarIcon, matchPaths:['/pm-schedules/'] },
    {
        type: 'collapsible',
        key: 'assets',
        labelKey: 'assets',
        icon: CubeIcon,
        icons: { ChevronDownIcon },
        children: [
            { type: 'link', to: '/assets', key: 'assets', labelKey: 'assets', icon: CubeIcon, matchPaths:['/scan-asset'] },
            { type: 'link', to: '/projects', key: 'projects', labelKey: 'projects', icon: BuildingStorefrontIcon },
        ]
    },
    { type: 'link', to: '/parts', key: 'parts', labelKey: 'partsInventory', icon: ArchiveBoxIcon },
    
    {
        type: 'collapsible',
        key: 'purchasing',
        labelKey: 'purchasing',
        icon: ShoppingCartIcon,
        icons: { ChevronDownIcon },
        matchPaths: ['/purchasing/'],
        children: [
            { type: 'link', to: '/purchasing/orders', key: 'purchasing_orders', labelKey: 'purchaseOrders', icon: DocumentTextIcon },
            { type: 'link', to: '/purchasing/vendors', key: 'purchasing_vendors', labelKey: 'vendors', icon: BuildingStorefrontIcon },
        ]
    },
    {
        type: 'collapsible',
        key: 'rental',
        labelKey: 'equipmentRental',
        icon: TruckIcon,
        icons: { ChevronDownIcon },
        matchPaths: ['/rental/'],
        children: [
            { type: 'link', to: '/rental/equipment', key: 'rental_equipment', labelKey: 'rentalEquipmentList', icon: CubeIcon },
            { type: 'link', to: '/rental/contracts', key: 'rental_contracts', labelKey: 'rentalContracts', icon: ClipboardDocumentCheckIcon },
        ]
    },
     {
        type: 'collapsible',
        key: 'safety',
        labelKey: 'safety',
        icon: ShieldCheckIcon,
        icons: { ChevronDownIcon },
        matchPaths: ['/safety/'],
        children: [
            { type: 'link', to: '/safety/incidents', key: 'safety_incidents', labelKey: 'incidentReports', icon: DocumentTextIcon },
            { type: 'link', to: '/safety/procedures', key: 'safety_procedures', labelKey: 'safetyProcedures', icon: BookOpenIcon },
            { type: 'link', to: '/safety/documents', key: 'safety_documents', labelKey: 'safetyDocuments', icon: ArchiveBoxIcon },
        ]
    },
    {
        type: 'collapsible',
        key: 'crm',
        labelKey: 'crm',
        icon: UsersIcon,
        icons: { ChevronDownIcon },
        matchPaths: ['/crm/'],
        children: [
            { type: 'link', to: '/crm/customers', key: 'crm_customers', labelKey: 'customers', icon: UsersIcon },
        ]
    },
    
    { type: 'divider' },
    { type: 'section', labelKey: 'intelligence' },
    
    { type: 'link', to: '/knowledge-base', key: 'knowledge_base', labelKey: 'knowledgeBase', icon: BookOpenIcon },
    { type: 'link', to: '/ai-assistant', key: 'ai_assistant', labelKey: 'aiAssistant', icon: ChatBubbleIcon },
    { type: 'link', to: '/creative-studio', key: 'creative_studio', labelKey: 'creativeStudio', icon: LightBulbIcon },
    { type: 'link', to: '/predictive-maintenance', key: 'predictive_maintenance', labelKey: 'predictiveMaintenance', icon: RocketLaunchIcon },

    { type: 'divider' },
    { type: 'section', labelKey: 'reporting' },

    { type: 'link', to: '/reporting-hub', key: 'reporting_hub', labelKey: 'reportingHub', icon: ChartPieIcon },
    {
        type: 'collapsible',
        key: 'dashboards',
        labelKey: 'dashboards',
        icon: ChartBarIcon,
        icons: { ChevronDownIcon },
        matchPaths: ['/dashboards/'],
        children: [
             { type: 'link', to: '/dashboards/maintenance', key: 'dashboards_maintenance', labelKey: 'maintenanceDashboard', icon: WrenchScrewdriverIcon },
             { type: 'link', to: '/dashboards/assets', key: 'dashboards_assets', labelKey: 'assetDashboard', icon: CubeIcon },
             { type: 'link', to: '/dashboards/inventory', key: 'dashboards_inventory', labelKey: 'inventoryDashboard', icon: ArchiveBoxIcon },
             { type: 'link', to: '/dashboards/financial', key: 'dashboards_financial', labelKey: 'financialDashboard', icon: BanknotesIcon },
             { type: 'link', to: '/dashboards/personnel', key: 'dashboards_personnel', labelKey: 'personnelDashboard', icon: UsersIcon },
             { type: 'link', to: '/dashboards/safety', key: 'dashboards_safety', labelKey: 'safetyDashboard', icon: ShieldCheckIcon },
        ]
    },
    { type: 'link', to: '/budgets', key: 'budgets', labelKey: 'budgets', icon: BanknotesIcon },

    { type: 'divider' },
    { type: 'section', labelKey: 'administration' },
    
    {
        type: 'collapsible',
        key: 'administration',
        labelKey: 'administration',
        icon: CogIcon,
        icons: { ChevronDownIcon },
        matchPaths: ['/administration/'],
        children: [
            { type: 'link', to: '/administration/users', key: 'administration_users', labelKey: 'userManagement', icon: UsersIcon },
            { type: 'link', to: '/administration/user-groups', key: 'administration_user_groups', labelKey: 'userGroups', icon: UserGroupIcon },
            { type: 'link', to: '/administration/sap-integration', key: 'administration_sap', labelKey: 'sapB1Integration', icon: ArrowPathIcon, matchPaths: ['/administration/sap-integration/history'] },
            { type: 'link', to: '/administration/odoo-integration', key: 'administration_odoo', labelKey: 'odooIntegration', icon: ArrowPathIcon },
            { type: 'link', to: '/administration/import', key: 'administration_import', labelKey: 'dataImport', icon: CloudArrowUpIcon },
            { type: 'link', to: '/administration/settings', key: 'administration_settings', labelKey: 'systemSettings', icon: AdjustmentsHorizontalIcon, matchPaths: ['/administration/settings/'] },
        ]
    },

    { type: 'divider' },
    { type: 'link', to: '/help-center', key: 'help_center', labelKey: 'helpCenter', icon: LifebuoyIcon },
];
