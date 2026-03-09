
import React, { lazy, Suspense, useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { SettingsProvider } from './context/SettingsContext';
import MainLayout from './components/MainLayout';
import LoginScreen from './pages/LoginScreen';
import { initDB, GLOBAL_DB_NAME } from './services/dbService';
import { seedInitialData } from './services/mockApiService';
import { UserRole, SubscriptionStatus } from './types';

// Regular App Pages
const DashboardScreen = lazy(() => import('./pages/DashboardScreen'));
const OperatorDashboard = lazy(() => import('./pages/OperatorDashboard'));
const MaintenanceScreen = lazy(() => import('./pages/MaintenanceScreen'));
const AdministrationScreen = lazy(() => import('./pages/AdministrationScreen'));
const KnowledgeBaseScreen = lazy(() => import('./pages/KnowledgeBaseScreen'));
const PMSchedulesScreen = lazy(() => import('./pages/PMSchedulesScreen'));
const UserManagementScreen = lazy(() => import('./pages/UserManagementScreen'));
const UserGroupsScreen = lazy(() => import('./pages/UserGroupsScreen'));
const SapIntegrationScreen = lazy(() => import('./pages/SapIntegrationScreen'));
const OdooIntegrationScreen = lazy(() => import('./pages/OdooIntegrationScreen'));
const SystemSettingsScreen = lazy(() => import('./pages/SystemSettingsScreen'));
const AIAssistantScreen = lazy(() => import('./pages/AIAssistantScreen'));
const CreativeStudioScreen = lazy(() => import('./pages/CreativeStudioScreen'));
const PartsInventoryScreen = lazy(() => import('./pages/PartsInventoryScreen'));
const DataImportScreen = lazy(() => import('./pages/DataImportScreen'));
const SyncHistoryScreen = lazy(() => import('./pages/SyncHistoryScreen'));
const AssetsScreen = lazy(() => import('./pages/AssetsScreen'));
const ProjectsScreen = lazy(() => import('./pages/ProjectsScreen'));
const ScanAssetScreen = lazy(() => import('./pages/ScanAssetScreen'));
const TechnicianDashboard = lazy(() => import('./pages/TechnicianDashboard'));
const TimesheetScreen = lazy(() => import('./pages/TimesheetScreen'));
const PurchaseOrdersScreen = lazy(() => import('./pages/PurchaseOrdersScreen'));
const VendorsScreen = lazy(() => import('./pages/VendorsScreen'));
const SafetyScreen = lazy(() => import('./pages/SafetyScreen'));
const IncidentReportsScreen = lazy(() => import('./pages/IncidentReportsScreen'));
const SafetyProceduresScreen = lazy(() => import('./pages/SafetyProceduresScreen'));
const SafetyDocumentsScreen = lazy(() => import('./pages/SafetyDocumentsScreen'));
const BudgetsScreen = lazy(() => import('./pages/BudgetsScreen'));
const ReportsScreen = lazy(() => import('./pages/ReportsScreen'));
const PredictiveMaintenanceScreen = lazy(() => import('./pages/PredictiveMaintenanceScreen'));
const SubscriptionInactiveScreen = lazy(() => import('./pages/SubscriptionInactiveScreen'));
const HelpCenterScreen = lazy(() => import('./pages/HelpCenterScreen'));
const RentalEquipmentScreen = lazy(() => import('./pages/RentalEquipmentScreen'));
const RentalContractsScreen = lazy(() => import('./pages/RentalContractsScreen'));

// Form Pages
const WorkOrderFormPage = lazy(() => import('./pages/forms/WorkOrderFormPage'));
const WorkOrderDetailPage = lazy(() => import('./pages/forms/WorkOrderDetailPage'));
const PMScheduleFormPage = lazy(() => import('./pages/forms/PMScheduleFormPage'));
const IncidentReportFormPage = lazy(() => import('./pages/forms/IncidentReportFormPage'));
const RentalContractFormPage = lazy(() => import('./pages/forms/RentalContractFormPage'));


// Settings Pages
const AppearanceSettings = lazy(() => import('./pages/settings/AppearanceSettings'));
const ModuleSettings = lazy(() => import('./pages/settings/ModuleSettings'));
const WorkflowSettings = lazy(() => import('./pages/settings/WorkflowSettings'));
const SapMappingScreen = lazy(() => import('./pages/settings/SapMappingScreen'));
const NotificationSettings = lazy(() => import('./pages/settings/NotificationSettings'));

// Detailed Module Setup Pages
const MaintenanceSetupPage = lazy(() => import('./pages/settings/modules/MaintenanceSetupPage'));
const AssetSetupPage = lazy(() => import('./pages/settings/modules/AssetSetupPage'));
const InventorySetupPage = lazy(() => import('./pages/settings/modules/InventorySetupPage'));
const SafetySetupPage = lazy(() => import('./pages/settings/modules/SafetySetupPage'));
const RentalSetupPage = lazy(() => import('./pages/settings/modules/RentalSetupPage'));
const ProjectSetupPage = lazy(() => import('./pages/settings/modules/ProjectSetupPage'));
const CrmSetupPage = lazy(() => import('./pages/settings/modules/CrmSetupPage'));

// Reporting & Dashboard Pages
const ReportingHub = lazy(() => import('./pages/ReportingHub'));
const MaintenanceDashboard = lazy(() => import('./pages/AnalyticsScreen'));
const AssetDashboard = lazy(() => import('./pages/dashboards/AssetDashboard'));
const InventoryDashboard = lazy(() => import('./pages/dashboards/InventoryDashboard'));
const FinancialDashboard = lazy(() => import('./pages/dashboards/FinancialDashboard'));
const PersonnelDashboard = lazy(() => import('./pages/dashboards/PersonnelDashboard'));
const SafetyDashboard = lazy(() => import('./pages/dashboards/SafetyDashboard'));

// CRM Pages
const CustomersScreen = lazy(() => import('./pages/crm/CustomersScreen'));
const CustomerDetailScreen = lazy(() => import('./pages/crm/CustomerDetailScreen'));


// --- CONFIGURATOR PAGES ---
const ConfiguratorLayout = lazy(() => import('./components/ConfiguratorLayout'));
const ConfiguratorDashboard = lazy(() => import('./pages/config/ConfiguratorDashboard'));
const TenantManagementScreen = lazy(() => import('./pages/config/TenantManagementScreen'));
const TenantDetailScreen = lazy(() => import('./pages/config/TenantDetailScreen'));
const SubscriptionManagementScreen = lazy(() => import('./pages/config/SubscriptionManagementScreen'));
const SharedServicesScreen = lazy(() => import('./pages/config/SharedServicesScreen'));
const SecurityScreen = lazy(() => import('./pages/config/SecurityScreen'));
const CustomizationScreen = lazy(() => import('./pages/config/CustomizationScreen'));

// --- CUSTOMER PORTAL PAGES ---
const CustomerLayout = lazy(() => import('./layouts/CustomerLayout'));
const CustomerDashboard = lazy(() => import('./pages/portal/CustomerDashboard'));
const CustomerTicketsScreen = lazy(() => import('./pages/portal/CustomerTicketsScreen'));
const CustomerTicketFormPage = lazy(() => import('./pages/portal/forms/CustomerTicketFormPage'));
const CustomerTicketDetailPage = lazy(() => import('./pages/portal/CustomerTicketDetailPage'));
const CustomerContractsScreen = lazy(() => import('./pages/portal/CustomerContractsScreen'));
const CustomerInvoicesScreen = lazy(() => import('./pages/portal/CustomerInvoicesScreen'));
const CustomerUnitsScreen = lazy(() => import('./pages/portal/CustomerUnitsScreen'));


// --- ROUTE PROTECTION ---

const SubscriptionGate: React.FC = () => {
    const { subscription } = useAuth();
    const isSubscriptionActive = subscription?.status === SubscriptionStatus.ACTIVE || subscription?.status === SubscriptionStatus.TRIALING;
    
    if (!isSubscriptionActive) {
        return <Navigate to="/subscription-inactive" replace />;
    }
    return <Outlet />;
};

const ProtectedRoute: React.FC = () => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect special roles to their specific layouts/dashboards
  if (user.role === UserRole.CONFIGURATOR) {
      return <Navigate to="/config/dashboard" replace />;
  }
  if (user.role === UserRole.CUSTOMER) {
      return <Navigate to="/portal/dashboard" replace />;
  }

  return (
    <MainLayout>
        <Routes>
            <Route element={<SubscriptionGate />}>
                <Route path="dashboard" element={<DashboardScreen />} />
                <Route path="operator-dashboard" element={<OperatorDashboard />} />
                <Route path="technician-dashboard" element={<TechnicianDashboard />} />
                <Route path="my-timesheet" element={<TimesheetScreen />} />
                <Route path="maintenance" element={<MaintenanceScreen />} />
                
                {/* Form & Detail Pages */}
                <Route path="work-orders/create" element={<WorkOrderFormPage />} />
                <Route path="work-orders/:workOrderId" element={<WorkOrderDetailPage />} />
                <Route path="pm-schedules/create" element={<PMScheduleFormPage />} />
                <Route path="safety/incidents/create" element={<IncidentReportFormPage />} />
                <Route path="rental/contracts/create" element={<RentalContractFormPage />} />


                <Route path="pm-schedules" element={<PMSchedulesScreen />} />
                <Route path="assets" element={<AssetsScreen />} />
                <Route path="projects" element={<ProjectsScreen />} />
                <Route path="scan-asset" element={<ScanAssetScreen />} />
                <Route path="parts" element={<PartsInventoryScreen />} />
                <Route path="rental/equipment" element={<RentalEquipmentScreen />} />
                <Route path="rental/contracts" element={<RentalContractsScreen />} />
                <Route path="purchasing/orders" element={<PurchaseOrdersScreen />} />
                <Route path="purchasing/vendors" element={<VendorsScreen />} />
                <Route path="safety" element={<SafetyScreen />} />
                <Route path="safety/incidents" element={<IncidentReportsScreen />} />
                <Route path="safety/procedures" element={<SafetyProceduresScreen />} />
                <Route path="safety/documents" element={<SafetyDocumentsScreen />} />
                <Route path="knowledge-base" element={<KnowledgeBaseScreen />} />
                <Route path="ai-assistant" element={<AIAssistantScreen />} />
                <Route path="creative-studio" element={<CreativeStudioScreen />} />
                <Route path="predictive-maintenance" element={<PredictiveMaintenanceScreen />} />
                
                <Route path="reporting-hub" element={<ReportingHub />} />
                <Route path="reports" element={<ReportsScreen />} />
                <Route path="budgets" element={<BudgetsScreen />} />
                <Route path="dashboards/maintenance" element={<MaintenanceDashboard />} />
                <Route path="dashboards/assets" element={<AssetDashboard />} />
                <Route path="dashboards/inventory" element={<InventoryDashboard />} />
                <Route path="dashboards/financial" element={<FinancialDashboard />} />
                <Route path="dashboards/personnel" element={<PersonnelDashboard />} />
                <Route path="dashboards/safety" element={<SafetyDashboard />} />
                <Route path="analytics" element={<Navigate to="/dashboards/maintenance" replace />} />

                <Route path="administration" element={<AdministrationScreen />} />
                <Route path="administration/users" element={<UserManagementScreen />} />
                <Route path="administration/user-groups" element={<UserGroupsScreen />} />
                <Route path="administration/sap-integration" element={<SapIntegrationScreen />} />
                <Route path="administration/odoo-integration" element={<OdooIntegrationScreen />} />
                <Route path="administration/sap-integration/history" element={<SyncHistoryScreen />} />
                <Route path="administration/import" element={<DataImportScreen />} />

                <Route path="administration/settings" element={<SystemSettingsScreen />} />
                <Route path="administration/settings/appearance" element={<AppearanceSettings />} />
                <Route path="administration/settings/modules" element={<ModuleSettings />} />
                <Route path="administration/settings/workflows" element={<WorkflowSettings />} />
                <Route path="administration/settings/sap-mapping" element={<SapMappingScreen />} />
                <Route path="administration/settings/notifications" element={<NotificationSettings />} />
                
                {/* Detailed Module Setup Routes */}
                <Route path="administration/settings/modules/maintenance" element={<MaintenanceSetupPage />} />
                <Route path="administration/settings/modules/assets" element={<AssetSetupPage />} />
                <Route path="administration/settings/modules/inventory" element={<InventorySetupPage />} />
                <Route path="administration/settings/modules/safety" element={<SafetySetupPage />} />
                <Route path="administration/settings/modules/rental" element={<RentalSetupPage />} />
                <Route path="administration/settings/modules/projects" element={<ProjectSetupPage />} />
                <Route path="administration/settings/modules/crm" element={<CrmSetupPage />} />

                {/* CRM Routes */}
                <Route path="crm/customers" element={<CustomersScreen />} />
                <Route path="crm/customers/:customerId" element={<CustomerDetailScreen />} />


                {/* Help Center */}
                <Route path="help-center" element={<HelpCenterScreen />} />
            </Route>
        </Routes>
    </MainLayout>
  );
};

const ConfiguratorProtectedRoute: React.FC = () => {
    const { user } = useAuth();
    if (!user || user.role !== UserRole.CONFIGURATOR) {
        return <Navigate to="/login" replace />;
    }
    return (
        <ConfiguratorLayout>
            <Outlet />
        </ConfiguratorLayout>
    );
};

const CustomerProtectedRoute: React.FC = () => {
    const { user } = useAuth();
    if (!user || user.role !== UserRole.CUSTOMER) {
        return <Navigate to="/login" replace />;
    }
    return (
        <CustomerLayout>
            <Outlet />
        </CustomerLayout>
    );
};

const HomeRedirect: React.FC = () => {
    const { user } = useAuth();
    if (user?.role === UserRole.TECHNICIAN) return <Navigate to="/technician-dashboard" replace />;
    if (user?.role === UserRole.OPERATOR) return <Navigate to="/operator-dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
};

const App: React.FC = () => {
  const [isDbReady, setIsDbReady] = useState(false);

  useEffect(() => {
    const setup = async () => {
      await initDB(GLOBAL_DB_NAME); // Always init global first
      await seedInitialData();
      setIsDbReady(true);
    };
    setup();
  }, []);

  if (!isDbReady) {
    return <div className="dark:bg-gray-900 dark:text-gray-300">Initializing database...</div>;
  }

  return (
    <SettingsProvider>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <Router>
                <Suspense fallback={<div className="dark:bg-gray-900 dark:text-gray-300">Loading page...</div>}>
                    <Routes>
                        <Route path="/login" element={<LoginScreen />} />
                        <Route path="/subscription-inactive" element={<SubscriptionInactiveScreen />} />
                        <Route path="/*" element={<ProtectedRoute />} />
                        <Route path="/config/*" element={
                            <Routes>
                                <Route element={<ConfiguratorProtectedRoute />}>
                                    <Route path="dashboard" element={<ConfiguratorDashboard />} />
                                    <Route path="tenants" element={<TenantManagementScreen />} />
                                    <Route path="tenants/:tenantId" element={<TenantDetailScreen />} />
                                    <Route path="subscriptions" element={<SubscriptionManagementScreen />} />
                                    <Route path="services" element={<SharedServicesScreen />} />
                                    <Route path="security" element={<SecurityScreen />} />
                                    <Route path="customization" element={<CustomizationScreen />} />
                                </Route>
                            </Routes>
                        } />
                        <Route path="/portal/*" element={
                             <Routes>
                                <Route element={<CustomerProtectedRoute />}>
                                     <Route path="dashboard" element={<CustomerDashboard />} />
                                     <Route path="tickets" element={<CustomerTicketsScreen />} />
                                     <Route path="tickets/new" element={<CustomerTicketFormPage />} />
                                     <Route path="tickets/:ticketId" element={<CustomerTicketDetailPage />} />
                                     <Route path="contracts" element={<CustomerContractsScreen />} />
                                     <Route path="invoices" element={<CustomerInvoicesScreen />} />
                                     <Route path="units" element={<CustomerUnitsScreen />} />
                                </Route>
                            </Routes>
                        } />
                        <Route path="/" element={<HomeRedirect />} />
                    </Routes>
                </Suspense>
            </Router>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </SettingsProvider>
  );
};

export default App;
