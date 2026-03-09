
import { User, UserRole, Machine, MachineStatus, WorkOrder, WorkOrderStatus, WorkOrderPriority, Notification, KnowledgeBaseDocument, PMSchedule, IntegrationSettings, SyncLog, Part, IncidentReport, IncidentStatus, Budget, Vendor, Warehouse, CostCenter, MeterReading, PurchaseOrder, UserGroup, TimeEntry, ActivityLog, SafetyProcedure, SafetyDocument, Tenant, Subscription, SubscriptionStatus, SubscriptionPlan, SubscriptionPlanId, ApiGatewaySettings, FileStorageSettings, AuditLogSettings, SecuritySettings, FeatureToggles, TenantStatus, TenantBranding, CustomFieldDefinition, RentalEquipment, RentalEquipmentStatus, RentalContract, RentalContractStatus, Customer, Unit, UnitType, CustomerTicket, CustomerTicketStatus, CustomerContract, Invoice, InvoiceStatus, Project, Building, OdooIntegrationSettings, ProjectSettings, CrmSettings, MaintenanceSettings, AssetSettings, InventorySettings, SafetySettings, RentalSettings } from '../types';
import { v4 as uuidv4 } from 'uuid';
import * as db from './dbService';

const GLOBAL_DB = db.GLOBAL_DB_NAME;

// --- GLOBAL DATA ---
const oneYearFromNow = new Date();
oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);

const oneMonthFromNow = new Date();
oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);

const TENANTS_SEED: Tenant[] = [
    { id: 'tenant-demo', name: 'MaintPro Demo', databaseName: 'MaintPro_Demo', port: 8001, subscriptionId: 'sub-demo', status: TenantStatus.ACTIVE, branding: {} },
    { id: 'tenant-stark', name: 'Stark Industries', databaseName: 'MaintPro_Stark', port: 8002, subscriptionId: 'sub-stark', status: TenantStatus.ACTIVE, branding: {} },
    { id: 'tenant-wayne', name: 'Wayne Enterprises', databaseName: 'MaintPro_Wayne', port: 8003, subscriptionId: null, status: TenantStatus.PROVISIONING, branding: {} },
];

const SUBSCRIPTION_PLANS_SEED: SubscriptionPlan[] = [
    { id: SubscriptionPlanId.FREE, name: 'Free Tier', price: 0, userLimit: 5, storageQuotaMB: 500, features: ['Basic Work Orders', 'Asset Tracking'] },
    { id: SubscriptionPlanId.PRO, name: 'Pro Tier', price: 79, userLimit: 50, storageQuotaMB: 5000, features: ['All Free features', 'SAP B1 Integration', 'AI Assistant'] },
    { id: SubscriptionPlanId.ENTERPRISE, name: 'Enterprise', price: 249, userLimit: 200, storageQuotaMB: 25000, features: ['All Pro features', 'Predictive Maintenance', 'Advanced Reporting'] },
];

const SUBSCRIPTIONS_SEED: Subscription[] = [
    {
        id: 'sub-demo',
        tenantId: 'tenant-demo',
        planId: SubscriptionPlanId.ENTERPRISE,
        status: SubscriptionStatus.ACTIVE,
        startDate: new Date().toISOString(),
        nextBillingDate: oneMonthFromNow.toISOString(),
        modules: ['maintenance', 'assets', 'inventory', 'purchasing', 'safety', 'predictive_maintenance', 'budgets', 'reporting', 'ai_assistant'],
    },
    {
        id: 'sub-stark',
        tenantId: 'tenant-stark',
        planId: SubscriptionPlanId.PRO,
        status: SubscriptionStatus.PAST_DUE,
        startDate: yesterday.toISOString(),
        nextBillingDate: oneMonthFromNow.toISOString(),
        modules: ['maintenance', 'assets', 'inventory', 'ai_assistant'],
    },
];

const GLOBAL_USERS_SEED: User[] = [
    { id: '0', username: 'Configurator', name: 'System Configurator', role: UserRole.CONFIGURATOR },
    { id: '1', username: 'admin', name: 'Admin User', role: UserRole.ADMIN, tenantId: 'tenant-demo', sapResourceCode: 'R001', avatarUrl: 'https://i.pravatar.cc/150?u=1', groupId: 'groupAdmin' },
    { id: '2', username: 'j.tech', name: 'John Technician', role: UserRole.TECHNICIAN, tenantId: 'tenant-demo', sapResourceCode: 'R002', avatarUrl: 'https://i.pravatar.cc/150?u=2', groupId: 'group1' },
    { id: '3', username: 'j.mech', name: 'Jane Mechanic', role: UserRole.TECHNICIAN, tenantId: 'tenant-demo', sapResourceCode: 'R003', avatarUrl: 'https://i.pravatar.cc/150?u=3', groupId: 'group1' },
    { id: '4', username: 'm.elec', name: 'Mike Electrician', role: UserRole.TECHNICIAN, tenantId: 'tenant-demo', sapResourceCode: 'R004', avatarUrl: 'https://i.pravatar.cc/150?u=4', groupId: 'group1' },
    { id: '5', username: 's.manager', name: 'Sarah Manager', role: UserRole.MANAGER, tenantId: 'tenant-demo', sapResourceCode: 'R005', avatarUrl: 'https://i.pravatar.cc/150?u=5', groupId: 'group2' },
    { id: '6', username: 'd.ops', name: 'David Ops', role: UserRole.OPERATOR, tenantId: 'tenant-demo', sapResourceCode: 'R006', avatarUrl: 'https://i.pravatar.cc/150?u=6', groupId: 'group3' },
    { id: '7', username: 'a.safety', name: 'Alice Safety', role: UserRole.TECHNICIAN, tenantId: 'tenant-demo', sapResourceCode: 'R007', avatarUrl: 'https://i.pravatar.cc/150?u=7', groupId: 'group1' },
    { id: '8', username: 'customer', name: 'Valued Customer', role: UserRole.CUSTOMER, tenantId: 'tenant-demo', customerId: 'cust-1', avatarUrl: 'https://i.pravatar.cc/150?u=8' },
    { id: '9', username: 'ahmed', name: 'Ahmed Operator', role: UserRole.OPERATOR, tenantId: 'tenant-demo', groupId: 'group3', avatarUrl: 'https://i.pravatar.cc/150?u=9' },
    { id: '100', username: 't.stark', name: 'Tony Stark', role: UserRole.ADMIN, tenantId: 'tenant-stark', sapResourceCode: 'S001', avatarUrl: 'https://i.pravatar.cc/150?u=10' },
    { id: '101', username: 'p.potts', name: 'Pepper Potts', role: UserRole.MANAGER, tenantId: 'tenant-stark', sapResourceCode: 'S002', avatarUrl: 'https://i.pravatar.cc/150?u=11' },
    { id: '200', username: 'b.wayne', name: 'Bruce Wayne', role: UserRole.ADMIN, tenantId: 'tenant-wayne', sapResourceCode: 'W001', avatarUrl: 'https://i.pravatar.cc/150?u=6' },
];

// --- "MAINTPRO DEMO" TENANT DATA ---
const now = new Date().toISOString();
const LABOR_RATE_PER_HOUR = 60;

const DEMO_USER_GROUPS_SEED: UserGroup[] = [
    {
        id: 'groupAdmin',
        name: 'Administrators',
        permissions: { 
            'dashboard': true, 'operator_dashboard': true, 'technician_dashboard': true, 'my_timesheet': true, 'maintenance': true, 'pm_schedules': true, 'assets': true, 'projects': true, 'parts': true, 'purchasing': true, 'purchasing_orders': true, 'purchasing_vendors': true, 'rental': true, 'rental_equipment': true, 'rental_contracts': true, 'safety': true, 'safety_incidents': true, 'safety_procedures': true, 'safety_documents': true, 'crm': true, 'crm_customers': true, 'knowledge_base': true, 'ai_assistant': true, 'creative_studio': true, 'predictive_maintenance': true, 'reporting_hub': true, 'dashboards': true, 'dashboards_maintenance': true, 'dashboards_assets': true, 'dashboards_inventory': true, 'dashboards_financial': true, 'dashboards_personnel': true, 'dashboards_safety': true, 'budgets': true, 'administration': true, 'administration_users': true, 'administration_user_groups': true, 'administration_sap': true, 'administration_odoo': true, 'administration_import': true, 'administration_settings': true, 'help_center': true
        }
    },
    {
        id: 'group1',
        name: 'Technicians',
        permissions: {
            'dashboard': true, 'technician_dashboard': true, 'my_timesheet': true, 'maintenance': true, 'pm_schedules': true, 'assets': true, 'parts': true, 'safety': true, 'safety_incidents': true, 'safety_procedures': true, 'safety_documents': true, 'knowledge_base': true, 'ai_assistant': true, 'creative_studio': true,
        }
    },
    {
        id: 'group2',
        name: 'Managers',
        permissions: {
            'dashboard': true, 'maintenance': true, 'pm_schedules': true, 'assets': true, 'parts': true, 'purchasing': true, 'purchasing_orders': true, 'purchasing_vendors': true, 'safety': true, 'safety_incidents': true, 'safety_procedures': true, 'safety_documents': true, 'knowledge_base': true, 'ai_assistant': true, 'creative_studio': true, 'predictive_maintenance': true, 'reporting': true, 'reporting_hub': true, 'dashboards': true, 'dashboards_maintenance': true, 'dashboards_assets': true, 'dashboards_inventory': true, 'dashboards_financial': true, 'dashboards_personnel': true, 'dashboards_safety': true, 'administration': true, 'administration_users': true, 'administration_user_groups': true,
        }
    },
    {
        id: 'group3',
        name: 'Operators',
        permissions: { // Grant all permissions for demo purposes
            'dashboard': true, 'operator_dashboard': true, 'my_timesheet': true, 'maintenance': true, 'pm_schedules': true, 'assets': true, 'projects': true, 'parts': true, 'purchasing': true, 'purchasing_orders': true, 'purchasing_vendors': true, 'rental': true, 'rental_equipment': true, 'rental_contracts': true, 'safety': true, 'safety_incidents': true, 'safety_procedures': true, 'safety_documents': true, 'crm': true, 'crm_customers': true, 'knowledge_base': true, 'ai_assistant': true, 'creative_studio': true, 'predictive_maintenance': true, 'reporting_hub': true, 'dashboards': true, 'dashboards_maintenance': true, 'dashboards_assets': true, 'dashboards_inventory': true, 'dashboards_financial': true, 'dashboards_personnel': true, 'dashboards_safety': true, 'budgets': true, 'administration': true, 'administration_users': true, 'administration_user_groups': true, 'administration_sap': true, 'administration_odoo': true, 'administration_import': true, 'administration_settings': true, 'help_center': true
        }
    }
];

// Helper to generate random date within last N days
const randomDate = (daysAgo: number) => {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * daysAgo));
    return date.toISOString();
};

const DEMO_CUSTOMERS_SEED: Customer[] = [
    { id: 'cust-1', name: 'Azure Interior', contactName: 'Wood Corner', contactEmail: 'info@azure-interior.com', address: '250 Executive Park Blvd, Suite 3400, San Francisco, 94134' },
];

const DEMO_PROJECTS_SEED: Project[] = [
    { id: 'proj-1', name: 'Main Office & Warehouse Complex', customerId: 'cust-1', address: '123 Industrial Way', statusId: '2', typeId: 'type-1', budget: 500000, actualCost: 125000, startDate: new Date('2023-01-15').toISOString(), endDate: new Date('2024-12-31').toISOString() },
];

const DEMO_BUILDINGS_SEED: Building[] = [
    { id: 'build-1', name: 'Main Office Building', projectId: 'proj-1', address: '123 Industrial Way, Building A' },
    { id: 'build-2', name: 'Warehouse A', projectId: 'proj-1', address: '123 Industrial Way, Building B' },
];

const DEMO_UNITS_SEED: Unit[] = [
    { id: 'unit-1', customerId: 'cust-1', buildingId: 'build-1', name: 'First Floor Office', type: UnitType.OFFICE, address: '123 Industrial Way, Building A, 1st Floor' },
    { id: 'unit-2', customerId: 'cust-1', buildingId: 'build-2', name: 'Main Warehouse Floor', type: UnitType.RETAIL, address: '123 Industrial Way, Building B, Main Floor' },
];

// 25+ Machines
const DEMO_MACHINES_SEED: Machine[] = [
    { id: 'm1', sapAssetCode: 'A00001', name: 'CNC Lathe TX-500', serialNumber: 'SN-TX500-001', manufacturer: 'Machina Corp', location: 'Shop Floor A', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(30), meterReadings: [{ name: 'Temperature', value: 65.2, unit: '°C', timestamp: now }, { name: 'Vibration', value: 0.85, unit: 'g', timestamp: now }] },
    { id: 'm2', sapAssetCode: 'A00002', name: 'Hydraulic Press HP-20', serialNumber: 'SN-HP20-005', manufacturer: 'PressWorks', location: 'Fabrication Bay', status: MachineStatus.UNDER_MAINTENANCE, lastMaintenanceDate: randomDate(60), meterReadings: [{ name: 'Pressure', value: 2950, unit: 'PSI', timestamp: now }] },
    { id: 'm3', sapAssetCode: 'A00003', name: 'Packaging Robot PR-5', serialNumber: 'SN-PR5-109', manufacturer: 'RoboPack', location: 'Assembly Line 2', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(90) },
    { id: 'm4', sapAssetCode: 'A00004', name: 'Conveyor Belt CB-100', serialNumber: 'SN-CB100-012', manufacturer: 'MoveIt', location: 'Assembly Line 1', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(120) },
    { id: 'm5', sapAssetCode: 'A00005', name: 'Injection Molder IM-88', serialNumber: 'SN-IM88-003', manufacturer: 'Plastix', location: 'Molding Room', status: MachineStatus.OUT_OF_SERVICE, lastMaintenanceDate: randomDate(10) },
    { id: 'm6', sapAssetCode: 'A00006', name: 'Air Compressor AC-50', serialNumber: 'SN-AC50-221', manufacturer: 'AirForce', location: 'Utility Room', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(45), unitId: 'unit-1' },
    { id: 'm7', sapAssetCode: 'A00007', name: 'Backup Generator BG-2', serialNumber: 'SN-BG2-998', manufacturer: 'PowerGen', location: 'Exterior Pad', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(180) },
    { id: 'm8', sapAssetCode: 'A00008', name: 'Forklift FL-01', serialNumber: 'SN-FL01-445', manufacturer: 'LiftKing', location: 'Warehouse A', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(20), unitId: 'unit-2' },
    { id: 'm9', sapAssetCode: 'A00009', name: 'Forklift FL-02', serialNumber: 'SN-FL02-446', manufacturer: 'LiftKing', location: 'Warehouse B', status: MachineStatus.UNDER_MAINTENANCE, lastMaintenanceDate: randomDate(5), unitId: 'unit-2' },
    { id: 'm10', sapAssetCode: 'A00010', name: 'CNC Miller CM-300', serialNumber: 'SN-CM300-055', manufacturer: 'Machina Corp', location: 'Shop Floor A', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(40) },
    { id: 'm11', sapAssetCode: 'A00011', name: 'Paint Booth PB-1', serialNumber: 'SN-PB1-009', manufacturer: 'CoatingsPro', location: 'Finishing Area', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(60) },
    { id: 'm12', sapAssetCode: 'A00012', name: 'Welding Robot WR-7', serialNumber: 'SN-WR7-112', manufacturer: 'RoboPack', location: 'Welding Bay', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(25) },
    { id: 'm13', sapAssetCode: 'A00013', name: 'Overhead Crane OC-5T', serialNumber: 'SN-OC5T-001', manufacturer: 'HeavyLift', location: 'Fabrication Bay', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(100) },
    { id: 'm14', sapAssetCode: 'A00014', name: 'Chiller Unit CH-10', serialNumber: 'SN-CH10-334', manufacturer: 'CoolSys', location: 'Utility Room', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(200) },
    { id: 'm15', sapAssetCode: 'A00015', name: 'Stamping Press SP-500', serialNumber: 'SN-SP500-022', manufacturer: 'PressWorks', location: 'Fabrication Bay', status: MachineStatus.OUT_OF_SERVICE, lastMaintenanceDate: randomDate(2) },
    { id: 'm16', sapAssetCode: 'A00016', name: 'Drill Press DP-12', serialNumber: 'SN-DP12-887', manufacturer: 'ToolMaster', location: 'Shop Floor B', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(300) },
    { id: 'm17', sapAssetCode: 'A00017', name: 'Band Saw BS-4', serialNumber: 'SN-BS4-111', manufacturer: 'CutRight', location: 'Shop Floor B', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(90) },
    { id: 'm18', sapAssetCode: 'A00018', name: 'AGV Unit 01', serialNumber: 'SN-AGV01-555', manufacturer: 'AutoMove', location: 'Logistics Aisle', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(15) },
    { id: 'm19', sapAssetCode: 'A00019', name: 'AGV Unit 02', serialNumber: 'SN-AGV02-556', manufacturer: 'AutoMove', location: 'Logistics Aisle', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(15) },
    { id: 'm20', sapAssetCode: 'A00020', name: 'Palletizer PZ-100', serialNumber: 'SN-PZ100-777', manufacturer: 'PackSys', location: 'Shipping Dock', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(50) },
    { id: 'm21', sapAssetCode: 'A00021', name: 'Shrink Wrapper SW-20', serialNumber: 'SN-SW20-888', manufacturer: 'PackSys', location: 'Shipping Dock', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(50) },
    { id: 'm22', sapAssetCode: 'A00022', name: 'Boiler B-500', serialNumber: 'SN-B500-999', manufacturer: 'HeatMaster', location: 'Boiler Room', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(80) },
    { id: 'm23', sapAssetCode: 'A00023', name: 'Water Pump WP-1', serialNumber: 'SN-WP1-123', manufacturer: 'FlowTech', location: 'Pump House', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(120) },
    { id: 'm24', sapAssetCode: 'A00024', name: 'Water Pump WP-2', serialNumber: 'SN-WP2-124', manufacturer: 'FlowTech', location: 'Pump House', status: MachineStatus.UNDER_MAINTENANCE, lastMaintenanceDate: randomDate(5) },
    { id: 'm25', sapAssetCode: 'A00025', name: 'Dust Collector DC-1', serialNumber: 'SN-DC1-456', manufacturer: 'CleanAir', location: 'Shop Floor A', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(60) },
    { id: 'm26', sapAssetCode: 'A00026', name: 'Portable Generator 5kW', serialNumber: 'GEN5-002', manufacturer: 'PowerGen', location: 'Rental Pool', status: MachineStatus.UNDER_MAINTENANCE, lastMaintenanceDate: randomDate(10) },
    { id: 'm27', name: 'HVAC Unit 1 (Rooftop)', serialNumber: 'HVAC-RT-001', manufacturer: 'CoolSys', location: 'Main Office Rooftop', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(30), unitId: 'unit-1' },
    { id: 'm28', name: 'Air Handler AHU-01', serialNumber: 'AHU-01-SN', manufacturer: 'AirForce', location: 'Main Office Mech. Room', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(30), unitId: 'unit-1' },
    { id: 'm29', name: 'Warehouse Bay Door 1', serialNumber: 'DOOR-BAY1', manufacturer: 'LiftMaster', location: 'Warehouse Loading Dock', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(90), unitId: 'unit-2' },
    { id: 'm30', name: 'Warehouse Exhaust Fan 1', serialNumber: 'EX-FAN-1', manufacturer: 'CleanAir', location: 'Warehouse Ceiling', status: MachineStatus.OPERATIONAL, lastMaintenanceDate: randomDate(60), unitId: 'unit-2' },
];

// 25+ Parts
const DEMO_PARTS_SEED: Part[] = [
    { id: 'p1', itemCode: 'BR-001', name: 'Spindle Bearing', description: 'High-speed ceramic spindle bearing', quantityInStock: 5, reorderPoint: 2, location: 'WH-A, Bin 101', unitCost: 150.00, machineIds: ['m1', 'm10'] },
    { id: 'p2', itemCode: 'SEAL-045', name: 'Hydraulic Seal Kit', description: 'Seal kit for main cylinder', quantityInStock: 1, reorderPoint: 3, location: 'WH-B, Bin 203', unitCost: 75.50, machineIds: ['m2', 'm15'] },
    { id: 'p3', itemCode: 'FILT-AIR-01', name: 'Air Filter Element', description: 'Heavy duty air filter', quantityInStock: 20, reorderPoint: 10, location: 'WH-A, Bin 105', unitCost: 12.00, machineIds: ['m6', 'm25'] },
    { id: 'p4', itemCode: 'BELT-V-500', name: 'V-Belt B52', description: 'Rubber V-Belt for motors', quantityInStock: 8, reorderPoint: 5, location: 'WH-A, Bin 106', unitCost: 25.00, machineIds: ['m4', 'm6'] },
    { id: 'p5', itemCode: 'LUBE-HYD-5G', name: 'Hydraulic Oil ISO 46', description: '5 Gallon Pail', quantityInStock: 12, reorderPoint: 8, location: 'WH-C, Bulk', unitCost: 85.00, machineIds: ['m2', 'm15', 'm8', 'm9'] },
    { id: 'p6', itemCode: 'LUBE-GRS-CART', name: 'Lithium Grease', description: 'Cartridge', quantityInStock: 50, reorderPoint: 20, location: 'WH-A, Bin 108', unitCost: 5.50, machineIds: ['m1', 'm3', 'm4', 'm12'] },
    { id: 'p7', itemCode: 'SENS-PROX-1', name: 'Proximity Sensor', description: 'Inductive proximity sensor 12V', quantityInStock: 6, reorderPoint: 4, location: 'WH-B, Bin 210', unitCost: 45.00, machineIds: ['m3', 'm12', 'm18', 'm19'] },
    { id: 'p8', itemCode: 'FUSE-10A', name: 'Fuse 10A Slow Blow', description: 'Glass fuse', quantityInStock: 100, reorderPoint: 30, location: 'WH-B, Bin 211', unitCost: 0.50, machineIds: [] },
    { id: 'p9', itemCode: 'MOT-AC-5HP', name: 'AC Motor 5HP', description: '3-Phase Induction Motor', quantityInStock: 1, reorderPoint: 1, location: 'WH-C, Pallet 1', unitCost: 450.00, machineIds: ['m4', 'm23', 'm24'] },
    { id: 'p10', itemCode: 'VALV-SOL-24', name: 'Solenoid Valve 24V', description: 'Pneumatic control valve', quantityInStock: 4, reorderPoint: 2, location: 'WH-B, Bin 215', unitCost: 60.00, machineIds: ['m2', 'm3', 'm20'] },
    { id: 'p11', itemCode: 'HOS-HYD-1/2', name: 'Hydraulic Hose 1/2"', description: 'Per foot', quantityInStock: 500, reorderPoint: 100, location: 'WH-B, Reel 1', unitCost: 4.00, machineIds: ['m2', 'm8', 'm9'] },
    { id: 'p12', itemCode: 'BRG-6204', name: 'Ball Bearing 6204', description: 'Standard ball bearing', quantityInStock: 15, reorderPoint: 5, location: 'WH-A, Bin 102', unitCost: 8.00, machineIds: ['m1', 'm4', 'm16', 'm17'] },
    { id: 'p13', itemCode: 'GASK-HEAD', name: 'Head Gasket', description: 'Compressor head gasket', quantityInStock: 2, reorderPoint: 2, location: 'WH-B, Bin 220', unitCost: 18.00, machineIds: ['m6'] },
    { id: 'p14', itemCode: 'COOL-GLY', name: 'Glycol Coolant', description: '5 Gallon Pail', quantityInStock: 10, reorderPoint: 5, location: 'WH-C, Bulk', unitCost: 120.00, machineIds: ['m14', 'm1'] },
    { id: 'p15', itemCode: 'CIRC-BRK-20', name: 'Circuit Breaker 20A', description: 'DIN rail mount', quantityInStock: 8, reorderPoint: 4, location: 'WH-B, Bin 212', unitCost: 15.00, machineIds: [] },
    { id: 'p16', itemCode: 'PLC-MOD-IN', name: 'PLC Input Module', description: '16-channel digital input', quantityInStock: 1, reorderPoint: 1, location: 'WH-B, Secure', unitCost: 350.00, machineIds: ['m3', 'm12', 'm20'] },
    { id: 'p17', itemCode: 'NOZ-WELD', name: 'Welding Nozzle', description: 'Copper nozzle for MIG', quantityInStock: 30, reorderPoint: 10, location: 'WH-A, Bin 115', unitCost: 12.00, machineIds: ['m12'] },
    { id: 'p18', itemCode: 'WHEEL-FORK', name: 'Forklift Wheel', description: 'Solid rubber tire', quantityInStock: 4, reorderPoint: 4, location: 'WH-C, Pallet 2', unitCost: 200.00, machineIds: ['m8', 'm9'] },
    { id: 'p19', itemCode: 'BAT-12V', name: '12V Battery', description: 'Lead acid deep cycle', quantityInStock: 2, reorderPoint: 2, location: 'WH-C, Pallet 3', unitCost: 150.00, machineIds: ['m7', 'm18', 'm19'] },
    { id: 'p20', itemCode: 'FILTER-OIL', name: 'Oil Filter', description: 'Spin-on oil filter', quantityInStock: 12, reorderPoint: 6, location: 'WH-A, Bin 109', unitCost: 9.00, machineIds: ['m6', 'm8', 'm9'] },
    { id: 'p21', itemCode: 'CHAIN-DRV', name: 'Drive Chain #40', description: 'Per foot', quantityInStock: 100, reorderPoint: 20, location: 'WH-A, Reel 2', unitCost: 5.00, machineIds: ['m4', 'm20'] },
    { id: 'p22', itemCode: 'SW-LIM', name: 'Limit Switch', description: 'Heavy duty roller lever', quantityInStock: 5, reorderPoint: 3, location: 'WH-B, Bin 216', unitCost: 35.00, machineIds: ['m13', 'm15'] },
    { id: 'p23', itemCode: 'DISC-GRIND', name: 'Grinding Disc 4"', description: 'Abrasive disc', quantityInStock: 50, reorderPoint: 20, location: 'WH-A, Bin 120', unitCost: 3.00, machineIds: [] },
    { id: 'p24', itemCode: 'RAGS-BOX', name: 'Shop Rags', description: 'Box of 50lb', quantityInStock: 5, reorderPoint: 2, location: 'WH-A, Floor', unitCost: 40.00, machineIds: [] },
    { id: 'p25', itemCode: 'TAPE-ELEC', name: 'Electrical Tape', description: 'Black vinyl 3M', quantityInStock: 40, reorderPoint: 10, location: 'WH-A, Bin 130', unitCost: 2.00, machineIds: [] }
];

// 25+ Vendors
const DEMO_VENDORS_SEED: Vendor[] = [
    { id: 'v1', sapBpCode: 'V1001', name: 'Global Parts Inc.', contactPerson: 'John Smith', email: 'sales@globalparts.com', phone: '555-0101', address: '123 Industrial Way' },
    { id: 'v2', sapBpCode: 'V1002', name: 'Hydraulic Supply Co.', contactPerson: 'Jane Doe', email: 'contact@hydrosupply.com', phone: '555-0102', address: '456 Fluid Dr' },
    { id: 'v3', sapBpCode: 'V1003', name: 'ElectroWorld', contactPerson: 'Mike Watt', email: 'orders@electroworld.com', phone: '555-0103', address: '789 Circuit Ave' },
    { id: 'v4', sapBpCode: 'V1004', name: 'Bearing Brothers', contactPerson: 'Barry Ball', email: 'sales@bearingbros.com', phone: '555-0104', address: '321 Roll St' },
    { id: 'v5', sapBpCode: 'V1005', name: 'Safety First Suppliers', contactPerson: 'Sarah Safe', email: 'info@safetyfirst.com', phone: '555-0105', address: '654 Vest Rd' },
    { id: 'v6', sapBpCode: 'V1006', name: 'Lubricants R Us', contactPerson: 'Larry Oil', email: 'sales@luberus.com', phone: '555-0106', address: '987 Slick Ln' },
    { id: 'v7', sapBpCode: 'V1007', name: 'Fastener Depot', contactPerson: 'Bolt Nut', email: 'orders@fasteners.com', phone: '555-0107', address: '147 Screw Blvd' },
    { id: 'v8', sapBpCode: 'V1008', name: 'Pneumatic Pros', contactPerson: 'Paul Air', email: 'contact@pneumaticpros.com', phone: '555-0108', address: '258 Pressure Pl' },
    { id: 'v9', sapBpCode: 'V1009', name: 'Motor Masters', contactPerson: 'Tim Torque', email: 'sales@motormasters.com', phone: '555-0109', address: '369 Spin Ct' },
    { id: 'v10', sapBpCode: 'V1010', name: 'Tool Time Industrial', contactPerson: 'Tim Taylor', email: 'binford@tooltime.com', phone: '555-0110', address: '999 Power Way' },
    { id: 'v11', sapBpCode: 'V1011', name: 'Clean Shop Supplies', contactPerson: 'Mr. Clean', email: 'sales@cleanshop.com', phone: '555-0111', address: '555 Soap St' },
    { id: 'v12', sapBpCode: 'V1012', name: 'Filter Experts', contactPerson: 'Phil Ter', email: 'orders@filterexperts.com', phone: '555-0112', address: '777 Mesh Rd' },
    { id: 'v13', sapBpCode: 'V1013', name: 'Rubber & Gasket Co', contactPerson: 'Gary Gasket', email: 'info@rubberco.com', phone: '555-0113', address: '888 Seal St' },
    { id: 'v14', sapBpCode: 'V1014', name: 'Welding Wonders', contactPerson: 'Arc Sparks', email: 'sales@weldingwonders.com', phone: '555-0114', address: '444 Flash Ln' },
    { id: 'v15', sapBpCode: 'V1015', name: 'Automation Direct', contactPerson: 'Rob Otto', email: 'orders@automation.com', phone: '555-0115', address: '101 Logic Ln' },
    { id: 'v16', sapBpCode: 'V1016', name: 'Coolant Kings', contactPerson: 'Freeon Smith', email: 'sales@coolantkings.com', phone: '555-0116', address: '202 Chill Ave' },
    { id: 'v17', sapBpCode: 'V1017', name: 'Heavy Lift Support', contactPerson: 'Crane Crane', email: 'support@heavylift.com', phone: '555-0117', address: '303 Sky High Dr' },
    { id: 'v18', sapBpCode: 'V1018', name: 'Battery Barn', contactPerson: 'Volt Amp', email: 'sales@batterybarn.com', phone: '555-0118', address: '404 Charge St' },
    { id: 'v19', sapBpCode: 'V1019', name: 'Paint & Finish Co', contactPerson: 'Hue Gloss', email: 'orders@paintco.com', phone: '555-0119', address: '505 Color Blvd' },
    { id: 'v20', sapBpCode: 'V1020', name: 'Raw Materials Inc', contactPerson: 'Steel Irons', email: 'sales@rawmat.com', phone: '555-0120', address: '606 Metal Way' },
    { id: 'v21', sapBpCode: 'V1021', name: 'Office Depot Industrial', contactPerson: 'Paper Clips', email: 'b2b@officedepot.com', phone: '555-0121', address: '707 Desk Dr' },
    { id: 'v22', sapBpCode: 'V1022', name: 'Tech Sensors Ltd', contactPerson: 'Sensei Sor', email: 'info@techsensors.com', phone: '555-0122', address: '808 Data Rd' },
    { id: 'v23', sapBpCode: 'V1023', name: 'Pump Patrol', contactPerson: 'Flow Wright', email: 'service@pumppatrol.com', phone: '555-0123', address: '909 Water Way' },
    { id: 'v24', sapBpCode: 'V1024', name: 'HVAC Heroes', contactPerson: 'Air Flow', email: 'help@hvacheroes.com', phone: '555-0124', address: '111 Duct St' },
    { id: 'v25', sapBpCode: 'V1025', name: 'Local Hardware', contactPerson: 'Joe Neighbor', email: 'joe@localhw.com', phone: '555-0125', address: '222 Main St' }
];

const DEMO_PURCHASE_ORDERS_SEED: PurchaseOrder[] = [
    { id: 'PO-2023-001', vendorId: 'v1', orderDate: randomDate(30), expectedDeliveryDate: randomDate(5), status: 'Shipped', items: [{ partId: 'p2', quantity: 10, unitPrice: 75.50 }] },
    { id: 'PO-2023-002', vendorId: 'v2', orderDate: randomDate(20), expectedDeliveryDate: randomDate(2), status: 'Approved', items: [{ partId: 'p11', quantity: 100, unitPrice: 4.00 }] },
    { id: 'PO-2023-003', vendorId: 'v3', orderDate: randomDate(60), status: 'Received', items: [{ partId: 'p7', quantity: 10, unitPrice: 45.00 }] },
    { id: 'PO-2023-004', vendorId: 'v6', orderDate: randomDate(10), status: 'Pending', items: [{ partId: 'p5', quantity: 5, unitPrice: 85.00 }] },
    { id: 'PO-2023-005', vendorId: 'v4', orderDate: randomDate(40), status: 'Received', items: [{ partId: 'p1', quantity: 20, unitPrice: 150.00 }] },
    { id: 'PO-2023-006', vendorId: 'v11', orderDate: randomDate(5), status: 'Approved', items: [{ partId: 'p24', quantity: 10, unitPrice: 40.00 }] },
    { id: 'PO-2023-007', vendorId: 'v25', orderDate: randomDate(1), status: 'Pending', items: [{ partId: 'p25', quantity: 50, unitPrice: 2.00 }] },
    { id: 'PO-2023-008', vendorId: 'v5', orderDate: randomDate(90), status: 'Received', items: [{ partId: 'p3', quantity: 50, unitPrice: 12.00 }] },
    // ... more can be added similarly
];

const DEMO_WAREHOUSES_SEED: Warehouse[] = [ 
    { id: 'wh1', sapWhsCode: '01', name: 'Main Warehouse', location: 'Building A' },
    { id: 'wh2', sapWhsCode: '02', name: 'Production Stores', location: 'Building B' },
    { id: 'wh3', sapWhsCode: '03', name: 'Chemical Storage', location: 'Building C' },
    { id: 'wh4', sapWhsCode: '04', name: 'Spares Depot', location: 'Building A - Mezzanine' }
];

const DEMO_COST_CENTERS_SEED: CostCenter[] = [ 
    { id: 'cc1', sapPrcCode: 'MNT_GEN', name: 'General Maintenance', description: 'General plant maintenance' },
    { id: 'cc2', sapPrcCode: 'PROD_A', name: 'Production Line A', description: 'Production A assets' },
    { id: 'cc3', sapPrcCode: 'FAC_OPS', name: 'Facilities Ops', description: 'Building and grounds' },
    { id: 'cc4', sapPrcCode: 'LOG_WH', name: 'Logistics', description: 'Warehouse equipment' }
];

// 25+ Work Orders
const DEMO_WORK_ORDERS_SEED: WorkOrder[] = [
    { id: 'wo1', title: 'Replace worn spindle bearing', description: 'TX-500 main spindle noisy.', machineId: 'm1', status: WorkOrderStatus.COMPLETED, completionDate: randomDate(2), priority: WorkOrderPriority.HIGH, type: 'Corrective', creationDate: randomDate(5), assignedTechnicianId: '2', totalCost: 450.00, activityLog: [], timeEntries: [] },
    { id: 'wo2', title: 'Monthly lubrication', description: 'Grease all points.', machineId: 'm3', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.MEDIUM, type: 'Preventive', creationDate: randomDate(1), dueDate: oneMonthFromNow.toISOString(), pmScheduleId: 'pm2', activityLog: [] },
    { id: 'wo3', title: 'Hydraulic leak repair', description: 'Oil pooling under press.', machineId: 'm2', status: WorkOrderStatus.IN_PROGRESS, priority: WorkOrderPriority.URGENT, type: 'Corrective', creationDate: randomDate(3), assignedTechnicianId: '3', activityLog: [] },
    { id: 'wo4', title: 'Conveyor belt tension', description: 'Belt slipping under load.', machineId: 'm4', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.MEDIUM, type: 'Corrective', creationDate: randomDate(2), assignedTechnicianId: '4', activityLog: [] },
    { id: 'wo5', title: 'Replace heater band', description: 'Zone 2 heater failed.', machineId: 'm5', status: WorkOrderStatus.ON_HOLD, priority: WorkOrderPriority.HIGH, type: 'Corrective', creationDate: randomDate(4), assignedTechnicianId: '2', cancellationReason: 'Waiting on parts', activityLog: [] },
    { id: 'wo6', title: 'Annual Compressor Service', description: 'Change oil, filters, separator.', machineId: 'm6', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.HIGH, type: 'Preventive', creationDate: randomDate(10), projectId: 'proj-1', activityLog: [] },
    { id: 'wo7', title: 'Forklift tire change', description: 'Rear tires worn.', machineId: 'm9', status: WorkOrderStatus.IN_PROGRESS, priority: WorkOrderPriority.MEDIUM, type: 'Corrective', creationDate: randomDate(2), assignedTechnicianId: '3', projectId: 'proj-1', activityLog: [] },
    { id: 'wo8', title: 'Generator load test', description: 'Quarterly test run.', machineId: 'm7', status: WorkOrderStatus.COMPLETED, completionDate: randomDate(20), priority: WorkOrderPriority.MEDIUM, type: 'Preventive', creationDate: randomDate(22), assignedTechnicianId: '4', activityLog: [] },
    { id: 'wo9', title: 'Coolant flush', description: 'System contaminated.', machineId: 'm1', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.LOW, type: 'Preventive', creationDate: randomDate(1), activityLog: [] },
    { id: 'wo10', title: 'Safety guard repair', description: 'Hinge broken on door.', machineId: 'm10', status: WorkOrderStatus.COMPLETED, completionDate: randomDate(5), priority: WorkOrderPriority.HIGH, type: 'Corrective', creationDate: randomDate(6), assignedTechnicianId: '2', activityLog: [] },
    { id: 'wo11', title: 'Robot calibration', description: 'Positional error > 1mm.', machineId: 'm3', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.HIGH, type: 'Corrective', creationDate: randomDate(1), activityLog: [] },
    { id: 'wo12', title: 'Welding tip replacement', description: 'Routine consumable change.', machineId: 'm12', status: WorkOrderStatus.COMPLETED, completionDate: randomDate(1), priority: WorkOrderPriority.LOW, type: 'Preventive', creationDate: randomDate(2), assignedTechnicianId: '3', activityLog: [] },
    { id: 'wo13', title: 'Crane inspection', description: 'Annual safety certification.', machineId: 'm13', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.HIGH, type: 'Inspection', creationDate: randomDate(14), activityLog: [] },
    { id: 'wo14', title: 'Chiller refrigerant top-up', description: 'Low pressure alarm.', machineId: 'm14', status: WorkOrderStatus.IN_PROGRESS, priority: WorkOrderPriority.HIGH, type: 'Corrective', creationDate: randomDate(1), assignedTechnicianId: '4', activityLog: [] },
    { id: 'wo15', title: 'Stamping Press Die Stuck', description: 'Die will not release from part.', machineId: 'm15', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.URGENT, type: 'Corrective', creationDate: randomDate(0), activityLog: [] },
    { id: 'wo16', title: 'Replace chuck jaws', description: 'Worn jaws causing slippage.', machineId: 'm16', status: WorkOrderStatus.COMPLETED, completionDate: randomDate(3), priority: WorkOrderPriority.MEDIUM, type: 'Corrective', creationDate: randomDate(4), assignedTechnicianId: '2', activityLog: [] },
    { id: 'wo17', title: 'Change saw blade', description: 'Blade dull, poor cuts.', machineId: 'm17', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.MEDIUM, type: 'Corrective', creationDate: randomDate(2), assignedTechnicianId: '3', activityLog: [] },
    { id: 'wo18', title: 'AGV battery replacement', description: 'Battery not holding charge.', machineId: 'm18', status: WorkOrderStatus.CANCELLED, priority: WorkOrderPriority.LOW, type: 'Corrective', creationDate: randomDate(8), assignedTechnicianId: '4', cancellationReason: 'Duplicate request', activityLog: [] },
    { id: 'wo19', title: 'Palletizer sensor alignment', description: 'Sensor fault alarm.', machineId: 'm20', status: WorkOrderStatus.COMPLETED, completionDate: randomDate(1), priority: WorkOrderPriority.HIGH, type: 'Corrective', creationDate: randomDate(1), assignedTechnicianId: '2', activityLog: [] },
    { id: 'wo20', title: 'Replace boiler igniter', description: 'Boiler fails to start.', machineId: 'm22', status: WorkOrderStatus.IN_PROGRESS, priority: WorkOrderPriority.URGENT, type: 'Corrective', creationDate: randomDate(0), assignedTechnicianId: '3', activityLog: [] },
    { id: 'wo21', title: 'Water Pump Seal Leak', description: 'Minor drip from pump seal.', machineId: 'm24', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.MEDIUM, type: 'Corrective', creationDate: randomDate(1), activityLog: [] },
    { id: 'wo22', title: 'Clean dust collector filters', description: 'Routine PM task.', machineId: 'm25', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.MEDIUM, type: 'Preventive', creationDate: randomDate(5), pmScheduleId: 'pm3', activityLog: [] },
    { id: 'wo23', title: 'HVAC filter change - Office', description: 'PM for office HVAC unit.', machineId: 'm27', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.MEDIUM, type: 'Preventive', creationDate: randomDate(3), unitId: 'unit-1', customerId: 'cust-1', projectId: 'proj-1', activityLog: [] },
    { id: 'wo24', title: 'Warehouse Door Stuck', description: 'Bay door #1 is not opening.', machineId: 'm29', status: WorkOrderStatus.IN_PROGRESS, priority: WorkOrderPriority.HIGH, type: 'Customer Request', creationDate: randomDate(0), unitId: 'unit-2', customerId: 'cust-1', ticketId: 'ticket-1', projectId: 'proj-1', activityLog: [] },
    { id: 'wo25', title: 'Quarterly Inspection', description: 'Visual and operational check.', machineId: 'm8', status: WorkOrderStatus.OPEN, priority: WorkOrderPriority.LOW, type: 'Inspection', creationDate: randomDate(7), projectId: 'proj-1', activityLog: [] },
];

const DEMO_PM_SCHEDULES_SEED: PMSchedule[] = [
    { id: 'pm1', machineId: 'm1', taskDescription: 'Quarterly CNC Lathe Service', frequency: 'Quarterly', nextDueDate: randomDate(-30) },
    { id: 'pm2', machineId: 'm3', taskDescription: 'Monthly Robot Lubrication', frequency: 'Monthly', nextDueDate: randomDate(-5) },
    { id: 'pm3', machineId: 'm25', taskDescription: 'Clean Dust Collector Filters', frequency: 'Monthly', nextDueDate: randomDate(-10) },
    { id: 'pm4', machineId: 'm7', taskDescription: 'Annual Generator Test', frequency: 'Annually', nextDueDate: randomDate(-90) },
    { id: 'pm5', machineId: 'm8', taskDescription: 'Forklift Weekly Inspection', frequency: 'Weekly', nextDueDate: randomDate(-2) },
    { id: 'pm6', machineId: 'm13', taskDescription: 'Overhead Crane Annual Inspection', frequency: 'Annually', nextDueDate: randomDate(-150) },
];

const DEMO_INCIDENT_REPORTS_SEED: IncidentReport[] = [
    { id: 'inc1', reportDate: randomDate(5), incidentTime: '10:30', location: 'Fabrication Bay', description: 'Minor burn from welding sparks on forearm.', involvedPersonnel: ['3'], submitterId: '3', witnesses: 'John Smith', severity: 'Low', correctiveActions: 'Applied first aid, reviewed PPE compliance.', status: IncidentStatus.CLOSED },
    { id: 'inc2', reportDate: randomDate(20), incidentTime: '14:00', location: 'Warehouse A', description: 'Near miss - Forklift backed into racking, no damage.', involvedPersonnel: ['2'], submitterId: '5', witnesses: 'Jane Mechanic', severity: 'Medium', correctiveActions: 'Reviewing forklift safety procedures and warehouse layout.', status: IncidentStatus.INVESTIGATING },
    { id: 'inc3', reportDate: randomDate(45), incidentTime: '09:15', location: 'Molding Room', description: 'Small hydraulic oil spill from IM-88.', involvedPersonnel: [], submitterId: '1', witnesses: '', severity: 'Low', correctiveActions: 'Cleaned spill with kit, placed work order for repair.', status: IncidentStatus.CLOSED },
    { id: 'inc4', reportDate: randomDate(2), incidentTime: '11:00', location: 'Shop Floor A', description: 'Incorrect LOTO procedure followed on CNC Lathe.', involvedPersonnel: ['4'], submitterId: '5', witnesses: 'Sarah Manager', severity: 'High', correctiveActions: 'Immediate stop-work, retraining scheduled for entire team.', status: IncidentStatus.OPEN },
];

const DEMO_BUDGETS_SEED: Budget[] = [
    { id: 'bud1', name: 'Q3 Maintenance Budget', period: 'Quarterly', startDate: '2023-07-01T00:00:00Z', endDate: '2023-09-30T23:59:59Z', totalAmount: 50000, spentAmount: 42500 },
    { id: 'bud2', name: 'Annual Facilities Budget', period: 'Annually', startDate: '2023-01-01T00:00:00Z', endDate: '2023-12-31T23:59:59Z', totalAmount: 200000, spentAmount: 150000 },
];

const DEMO_SAFETY_PROCEDURES: SafetyProcedure[] = [
    { id: 'sp1', title: 'Lockout/Tagout (LOTO)', description: 'Procedure for de-energizing machinery before maintenance.', steps: ['Notify affected employees', 'Shut down machine', 'Isolate energy sources', 'Apply locks and tags', 'Verify isolation'], requiredPPE: ['Safety Glasses'], lockoutTagoutRequired: true, associatedMachineIds: ['m1', 'm2', 'm5', 'm10', 'm15'] },
    { id: 'sp2', title: 'Working at Heights', description: 'Procedure for safely working on elevated platforms or ladders.', steps: ['Inspect harness and lanyard', 'Secure 3 points of contact', 'Establish exclusion zone below'], requiredPPE: ['Hard Hat', 'Safety Harness'], lockoutTagoutRequired: false, associatedMachineIds: ['m13', 'm27'] },
];

const DEMO_SAFETY_DOCUMENTS: SafetyDocument[] = [
    { id: 'sd1', title: 'SDS - Hydraulic Oil ISO 46', documentType: 'SDS', fileUrl: '/docs/sds_hydraulic_oil.pdf', substanceName: 'Hydraulic Oil ISO 46' },
    { id: 'sd2', title: 'Hot Work Permit Template', documentType: 'Permit Template', fileUrl: '/docs/hot_work_permit.pdf' },
];

const DEMO_RENTAL_EQUIPMENT: RentalEquipment[] = [
    { id: 're1', name: 'Scissor Lift 19ft', category: 'Aerial Lift', serialNumber: 'SL-19-001', hourlyRate: 50, dailyRate: 200, status: RentalEquipmentStatus.AVAILABLE },
    { id: 're2', name: 'Mini Excavator', category: 'Earth Moving', serialNumber: 'MX-005', hourlyRate: 90, dailyRate: 450, status: RentalEquipmentStatus.RENTED },
    { id: 're3', name: 'Portable Generator 10kW', category: 'Power', serialNumber: 'GEN10-002', hourlyRate: 30, dailyRate: 120, status: RentalEquipmentStatus.AVAILABLE, linkedAssetId: 'm26' }
];

const DEMO_RENTAL_CONTRACTS: RentalContract[] = [
    { id: 'rc1', equipmentId: 're2', status: RentalContractStatus.ACTIVE, customerName: 'Internal - Project X', rentedOutDate: randomDate(5), rentedOutTime: '09:00', expectedReturnDate: randomDate(-10), expectedReturnTime: '17:00', billingCycle: 'Daily', hourlyRate: 90, dailyRate: 450, weeklyRate: 2000, monthlyRate: 6000, taxRate: 0, discount: 0, deliveryMethod: 'Delivery' }
];

const DEMO_CUSTOMER_TICKETS: CustomerTicket[] = [
    { id: 'ticket-1', subject: 'Warehouse door is stuck', description: 'The main roll-up door in Warehouse A will not open.', unitId: 'unit-2', machineId: 'm29', customerId: 'cust-1', status: CustomerTicketStatus.IN_PROGRESS, creationDate: randomDate(0), workOrderId: 'wo24' },
    { id: 'ticket-2', subject: 'AC not cooling on first floor', description: 'The main office area is very warm, AC seems to be running but not cooling.', unitId: 'unit-1', machineId: 'm27', customerId: 'cust-1', status: CustomerTicketStatus.SUBMITTED, creationDate: randomDate(1) }
];

const DEMO_CUSTOMER_CONTRACTS: CustomerContract[] = [
    { id: 'cc-1', customerId: 'cust-1', title: 'Gold Service Plan', startDate: new Date('2023-01-01').toISOString(), endDate: new Date('2024-12-31').toISOString(), coverage: 'Full property HVAC and electrical maintenance.', monthlyFee: 1500 }
];

const DEMO_INVOICES: Invoice[] = [
    { id: 'inv-001', customerId: 'cust-1', issueDate: randomDate(35), dueDate: randomDate(5), amount: 1500, status: InvoiceStatus.PAID, lineItems: [{ description: 'Monthly Service Fee', amount: 1500 }] },
    { id: 'inv-002', customerId: 'cust-1', issueDate: randomDate(5), dueDate: randomDate(-25), amount: 1500, status: InvoiceStatus.DUE, lineItems: [{ description: 'Monthly Service Fee', amount: 1500 }] }
];

const DEMO_PROJECT_SETTINGS_SEED: ProjectSettings = {
    id: 1,
    statuses: [
        { id: '1', name: 'Planning', color: '#60a5fa' },
        { id: '2', name: 'In Progress', color: '#3b82f6' },
        { id: '3', name: 'On Hold', color: '#f59e0b' },
        { id: '4', name: 'Completed', color: '#10b981' },
        { id: '5', name: 'Cancelled', color: '#ef4444' },
    ],
    // Fix: Changed type to match ProjectSettings interface
    types: [
        { id: 'type-1', name: 'New Construction' },
        { id: 'type-2', name: 'Renovation' },
        { id: 'type-3', name: 'Long-Term Maintenance' }
    ],
    workflows: {
        autoArchive: true,
        archiveDays: 90,
        notifyOnStatusChange: true,
    },
    financials: {
        enableBudgets: true,
        defaultCostCenterId: 'cc3',
        costCategories: [
            { id: 'pcat-1', name: 'Labor', glAccount: '50100' },
            { id: 'pcat-2', name: 'Materials', glAccount: '50200' },
            { id: 'pcat-3', name: 'Subcontractor Fees', glAccount: '50300' },
        ],
    },
    numbering: {
        prefix: 'PROJ-',
        nextNumber: 1002,
    },
    hierarchy: [
        {
            id: 'level-1', name: 'Project', fields: [
                { id: 'field-1', name: 'Budget', type: 'number', required: true },
                { id: 'field-2', name: 'Start Date', type: 'date', required: true },
                { id: 'field-3', name: 'End Date', type: 'date', required: false },
            ]
        },
        {
            id: 'level-2', name: 'Building', fields: [
                { id: 'field-4', name: 'Address', type: 'text', required: true },
                { id: 'field-5', name: 'Number of Floors', type: 'number', required: false },
            ]
        },
        {
            id: 'level-3', name: 'Unit', fields: [
                { id: 'field-6', name: 'Unit Number', type: 'text', required: true },
                { id: 'field-7', name: 'Square Footage', type: 'number', required: false },
                { id: 'field-8', name: 'Has Balcony', type: 'boolean', required: false },
            ]
        }
    ]
};

const DEMO_CRM_SETTINGS_SEED: CrmSettings = {
    id: 1,
    ticketCategories: ['General Inquiry', 'Plumbing', 'Electrical', 'HVAC', 'Structural', 'Appliance Repair'],
    slaPolicies: [
        { priority: 'High', responseHours: 4, resolutionHours: 24 },
        { priority: 'Medium', responseHours: 8, resolutionHours: 72 },
        { priority: 'Low', responseHours: 24, resolutionHours: 168 },
    ],
    portalSettings: {
        welcomeMessage: 'Welcome to the MaintPro Customer Portal!',
        supportEmail: 'support@maintpro.demo',
        supportPhone: '1-800-555-1234'
    },
    automation: {
        autoCreateWo: true,
        defaultWoType: 'Customer Request',
    }
};

const DEMO_MAINTENANCE_SETTINGS_SEED: MaintenanceSettings = {
    id: 1,
    strategies: [
        { id: 'strat-1', name: 'Corrective Maintenance', category: 'Reactive', priority: 'Medium', permit: 'No', color: '#ef4444', active: true },
        { id: 'strat-2', name: 'Preventive Maintenance', category: 'Proactive', priority: 'Medium', permit: 'No', color: '#3b82f6', active: true },
        { id: 'strat-3', name: 'Inspection', category: 'Proactive', priority: 'Low', permit: 'No', color: '#10b981', active: true },
        { id: 'strat-4', name: 'Emergency Repair', category: 'Reactive', priority: 'Urgent', permit: 'Yes', color: '#f97316', active: true },
    ],
    failureCodes: {
        problems: ['Leaking', 'Noisy', 'Overheating', 'Vibrating', 'Not Starting'],
        causes: ['Wear and Tear', 'Operator Error', 'Lack of Lubrication', 'Electrical Fault', 'Contamination'],
        remedies: ['Replace Part', 'Clean Component', 'Lubricate', 'Calibrate', 'Tighten Connection'],
    },
    allowWoWithoutAsset: false,
    enforceSafetyChecklist: true,
    requireRcaForCorrective: true,
    allowSelfAssignment: true,
    woPrefix: 'WO-',
    woNextNumber: 1026,
    pmPrefix: 'PM-',
};

const DEMO_ASSET_SETTINGS_SEED: AssetSettings = {
    id: 1,
    categories: [
        { id: 'cat-1', name: 'HVAC Equipment', life: '10 Years', dep: 'Straight Line', attrs: 'Cooling Capacity, Refrigerant Type' },
        { id: 'cat-2', name: 'Production Machinery', life: '15 Years', dep: 'Declining Balance', attrs: 'RPM, Power Rating, Voltage' },
    ],
    criticalityFactors: [
        { factor: 'Safety Impact', weight: 10 },
        { factor: 'Production Impact', weight: 8 },
    ],
    criticalityThresholds: { a: 80, b: 50 },
    meters: ['Running Hours', 'Temperature (C)', 'Pressure (PSI)'],
};

const DEMO_INVENTORY_SETTINGS_SEED: InventorySettings = {
    id: 1,
    allowNegativeStock: false,
    strictSerialTracking: true,
    manageBatches: false,
    valuationMethod: 'Moving Average',
    safetyStockLogic: 'Static',
    safetyStockMonths: 3,
    defaultLeadTimeDays: 14,
    autoCreatePurchaseRequests: true,
};

const DEMO_SAFETY_SETTINGS_SEED: SafetySettings = {
    id: 1,
    permitTypes: [
        { id: 'pt-1', title: 'Hot Work Permit', req: 'Welding, Grinding', approvers: 'Safety Officer', validity: 'Shift' },
        { id: 'pt-2', title: 'Confined Space Entry', req: 'Tanks, Vessels', approvers: 'Supervisor', validity: '8 hours' },
    ],
    incidentCategories: ['Injury', 'Near Miss', 'Property Damage', 'Environmental'],
    ppeStandards: [
        { id: 'ppe-1', name: 'Safety Helmet', cat: 'Head', std: 'ANSI Z89.1', stock: true },
        { id: 'ppe-2', name: 'Safety Glasses', cat: 'Eye', std: 'ANSI Z87.1', stock: true },
    ],
    auditTemplates: [
        { id: 'aud-1', name: 'Monthly Workshop Audit', freq: 'Monthly', role: 'Supervisor', items: 25 },
    ]
};

const DEMO_RENTAL_SETTINGS_SEED: RentalSettings = {
    id: 1,
    categories: [
        { id: 'rcat-1', name: 'Aerial Lift', description: 'Scissor lifts, boom lifts' },
        { id: 'rcat-2', name: 'Power Generation', description: 'Portable generators, light towers' },
    ]
};


// --- DATABASE SEEDING ---
let isSeeding = false;

export const seedInitialData = async () => {
    if (isSeeding) return;
    isSeeding = true;
    
    try {
        // Seed Global DB
        await db.initDB(GLOBAL_DB);
        const tenantCount = await db.count('tenants');
        if (tenantCount === 0) {
            console.log('Seeding Global DB...');
            await db.bulkAdd('tenants', TENANTS_SEED);
            await db.bulkAdd('subscriptions', SUBSCRIPTIONS_SEED);
            await db.bulkAdd('subscriptionPlans', SUBSCRIPTION_PLANS_SEED);
            // Add all users to global for auth, then filter by tenantId on login
            await db.bulkAdd('users', GLOBAL_USERS_SEED);
        }

        // Seed Tenant DB ("MaintPro_Demo")
        const demoTenant = TENANTS_SEED[0];
        await db.initDB(demoTenant.databaseName);
        const machineCount = await db.count('machines');

        if (machineCount === 0) {
            console.log(`Seeding Tenant DB: ${demoTenant.databaseName}...`);

            const tenantStoresToSeed: { name: string, data: any[] }[] = [
                { name: 'userGroups', data: DEMO_USER_GROUPS_SEED },
                { name: 'machines', data: DEMO_MACHINES_SEED },
                { name: 'parts', data: DEMO_PARTS_SEED },
                { name: 'vendors', data: DEMO_VENDORS_SEED },
                { name: 'warehouses', data: DEMO_WAREHOUSES_SEED },
                { name: 'costCenters', data: DEMO_COST_CENTERS_SEED },
                { name: 'workOrders', data: DEMO_WORK_ORDERS_SEED },
                { name: 'pmSchedules', data: DEMO_PM_SCHEDULES_SEED },
                { name: 'incidentReports', data: DEMO_INCIDENT_REPORTS_SEED },
                { name: 'budgets', data: DEMO_BUDGETS_SEED },
                { name: 'purchaseOrders', data: DEMO_PURCHASE_ORDERS_SEED },
                { name: 'safetyProcedures', data: DEMO_SAFETY_PROCEDURES },
                { name: 'safetyDocuments', data: DEMO_SAFETY_DOCUMENTS },
                { name: 'rentalEquipment', data: DEMO_RENTAL_EQUIPMENT },
                { name: 'rentalContracts', data: DEMO_RENTAL_CONTRACTS },
                { name: 'customers', data: DEMO_CUSTOMERS_SEED },
                { name: 'projects', data: DEMO_PROJECTS_SEED },
                { name: 'buildings', data: DEMO_BUILDINGS_SEED },
                { name: 'units', data: DEMO_UNITS_SEED },
                { name: 'customerTickets', data: DEMO_CUSTOMER_TICKETS },
                { name: 'customerContracts', data: DEMO_CUSTOMER_CONTRACTS },
                { name: 'invoices', data: DEMO_INVOICES },
                { name: 'projectSettings', data: [DEMO_PROJECT_SETTINGS_SEED]},
                { name: 'crmSettings', data: [DEMO_CRM_SETTINGS_SEED]},
                { name: 'maintenanceSettings', data: [DEMO_MAINTENANCE_SETTINGS_SEED] },
                { name: 'assetSettings', data: [DEMO_ASSET_SETTINGS_SEED] },
                { name: 'inventorySettings', data: [DEMO_INVENTORY_SETTINGS_SEED] },
                { name: 'safetySettings', data: [DEMO_SAFETY_SETTINGS_SEED] },
                { name: 'rentalSettings', data: [DEMO_RENTAL_SETTINGS_SEED] },
            ];
            
            for (const store of tenantStoresToSeed) {
                 await db.clearStore(store.name);
                 await db.bulkAdd(store.name, store.data);
            }
        }

    } catch (error) {
        console.error("Seeding failed", error);
    } finally {
        isSeeding = false;
    }
};

// --- API FUNCTIONS ---
// Authentication
export const authenticateUser = async (username: string, password: string): Promise<{ user: User, tenant: Tenant | null, subscription: Subscription | null } | null> => {
    await db.initDB(GLOBAL_DB);
    const users = await db.getAll<User>('users');
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    
    // In a real app, you'd check a hashed password.
    if (!user) return null;
    if (user.role === UserRole.CONFIGURATOR && password !== 'Config@123') return null;
    if (user.role !== UserRole.CONFIGURATOR && password !== '1234') return null;

    if (user.tenantId) {
        const tenants = await db.getAll<Tenant>('tenants');
        const tenant = tenants.find(t => t.id === user.tenantId);
        if (tenant) {
            const subscriptions = await db.getAll<Subscription>('subscriptions');
            const subscription = subscriptions.find(s => s.id === tenant.subscriptionId);
            return { user, tenant, subscription: subscription || null };
        }
    }
    
    // Configurator has no tenant
    return { user, tenant: null, subscription: null };
};

// Generic Fetch/Update
export const fetchUsers = (): Promise<User[]> => db.getAll<User>('users');
export const fetchMachines = (): Promise<Machine[]> => db.getAll<Machine>('machines');
export const updateMachine = (machine: Machine): Promise<Machine> => db.update('machines', machine);
export const fetchWorkOrders = (): Promise<WorkOrder[]> => db.getAll<WorkOrder>('workOrders');
export const updateWorkOrder = (wo: WorkOrder): Promise<WorkOrder> => db.update('workOrders', wo);
export const fetchPMSchedules = (): Promise<PMSchedule[]> => db.getAll<PMSchedule>('pmSchedules');
export const updatePMSchedule = (schedule: PMSchedule): Promise<PMSchedule> => db.update('pmSchedules', schedule);
export const createPMSchedule = (data: Omit<PMSchedule, 'id'>): Promise<PMSchedule> => db.add('pmSchedules', { ...data, id: uuidv4() });
export const fetchNotifications = (): Promise<Notification[]> => db.getAll<Notification>('notifications');
export const fetchKnowledgeBaseDocuments = (): Promise<KnowledgeBaseDocument[]> => db.getAll<KnowledgeBaseDocument>('knowledgeBase');
export const createKnowledgeBaseDocument = (doc: Omit<KnowledgeBaseDocument, 'id'>): Promise<KnowledgeBaseDocument> => db.add('knowledgeBase', { ...doc, id: uuidv4() });
export const fetchParts = (): Promise<Part[]> => db.getAll<Part>('parts');
export const fetchPurchaseOrders = (): Promise<PurchaseOrder[]> => db.getAll<PurchaseOrder>('purchaseOrders');
export const fetchVendors = (): Promise<Vendor[]> => db.getAll<Vendor>('vendors');
export const fetchIncidentReports = (): Promise<IncidentReport[]> => db.getAll<IncidentReport>('incidentReports');
export const updateIncidentReport = (report: IncidentReport): Promise<IncidentReport> => db.update('incidentReports', report);
export const createIncidentReport = (data: Omit<IncidentReport, 'id'>): Promise<IncidentReport> => db.add('incidentReports', { ...data, id: uuidv4() });
export const fetchBudgets = (): Promise<Budget[]> => db.getAll<Budget>('budgets');
export const fetchUserGroups = (): Promise<UserGroup[]> => db.getAll<UserGroup>('userGroups');
export const updateUserGroup = (group: UserGroup): Promise<UserGroup> => db.update('userGroups', group);
export const fetchSafetyProcedures = (): Promise<SafetyProcedure[]> => db.getAll<SafetyProcedure>('safetyProcedures');
export const fetchSafetyDocuments = (): Promise<SafetyDocument[]> => db.getAll<SafetyDocument>('safetyDocuments');
export const fetchWarehouses = (): Promise<Warehouse[]> => db.getAll<Warehouse>('warehouses');
export const fetchCostCenters = (): Promise<CostCenter[]> => db.getAll<CostCenter>('costCenters');

export const createWorkOrder = (data: Omit<WorkOrder, 'id' | 'creationDate' | 'activityLog' | 'status'>): Promise<WorkOrder> => {
    const newWorkOrder: WorkOrder = {
        ...data,
        id: uuidv4().substring(0, 5),
        creationDate: new Date().toISOString(),
        status: WorkOrderStatus.OPEN,
        activityLog: [{ timestamp: new Date().toISOString(), technicianId: 'system', notes: 'Work order created.' }],
    };
    return db.add('workOrders', newWorkOrder);
};

export const addTimeEntryToWorkOrder = async (workOrderId: string, entryData: Omit<TimeEntry, 'id'>): Promise<WorkOrder> => {
    const wo = await db.getById<WorkOrder>('workOrders', workOrderId);
    if (!wo) throw new Error("Work order not found");
    
    const newEntry: TimeEntry = { ...entryData, id: uuidv4() };
    const updatedWO: WorkOrder = {
        ...wo,
        timeEntries: [...(wo.timeEntries || []), newEntry],
        totalCost: (wo.totalCost || 0) + (newEntry.durationMinutes / 60 * LABOR_RATE_PER_HOUR)
    };
    return db.update('workOrders', updatedWO);
};

// Integration Settings
export const fetchIntegrationSettings = async (): Promise<IntegrationSettings> => {
    const settings = await db.getAll<IntegrationSettings>('integrationSettings');
    return settings[0] || { apiEndpoint: 'https://sap.example.com:50000/b1s/v1/', dbName: 'SBODEMOUS', username: 'manager', isConnected: false, lastSync: null };
};
export const updateIntegrationSettings = async (settings: IntegrationSettings): Promise<IntegrationSettings> => {
    // Mock connection logic
    const isConnected = settings.username === 'manager' && settings.password === '1234';
    const updated = { ...settings, isConnected, lastSync: isConnected ? new Date().toISOString() : settings.lastSync };
    await db.clearStore('integrationSettings');
    await db.add('integrationSettings', updated);
    return updated;
};
export const fetchSyncHistory = (): Promise<SyncLog[]> => db.getAll<SyncLog>('syncHistory');
export const addSyncLog = (log: Omit<SyncLog, 'id' | 'timestamp'>): Promise<SyncLog> => {
    const newLog: SyncLog = { ...log, id: uuidv4(), timestamp: new Date().toISOString() };
    return db.add('syncHistory', newLog);
};

// Bulk Import
export const processBulkImport = async (type: 'Machines' | 'Parts' | 'Users', csvContent: string): Promise<{ success: boolean; message: string }> => {
    try {
        const lines = csvContent.split('\n').filter(line => line.trim() !== '');
        const headers = lines.shift()?.toLowerCase().split(',') || [];
        const data = lines.map(line => {
            const values = line.split(',');
            return headers.reduce((obj, header, index) => {
                obj[header] = values[index];
                return obj;
            }, {} as any);
        });

        if (type === 'Machines') {
            const newMachines: Machine[] = data.map(d => ({
                id: uuidv4(),
                sapAssetCode: d.sapassetcode,
                name: d.name,
                location: d.location,
                serialNumber: d.serialnumber,
                manufacturer: d.manufacturer,
                status: d.status as MachineStatus || MachineStatus.OPERATIONAL,
                lastMaintenanceDate: new Date().toISOString(),
            }));
            await db.bulkAdd('machines', newMachines);
        } else if (type === 'Parts') {
            // ... logic for parts ...
        } else if (type === 'Users') {
            // ... logic for users ...
        }
        
        return { success: true, message: `Successfully imported ${data.length} ${type.toLowerCase()}.` };
    } catch (e) {
        console.error(e);
        return { success: false, message: 'Failed to process CSV file.' };
    }
};

// Platform Configurator APIs
export const fetchAllTenants = (): Promise<Tenant[]> => db.getAll<Tenant>('tenants');
export const fetchTenantById = (id: string): Promise<Tenant | undefined> => db.getById<Tenant>('tenants', id);
export const createTenant = (name: string, port: number): Promise<Tenant> => {
    const newTenant: Tenant = {
        id: `tenant-${name.toLowerCase().replace(/\s/g, '')}`,
        name, port,
        databaseName: `MaintPro_${name.replace(/\s/g, '')}`,
        subscriptionId: null,
        status: TenantStatus.PROVISIONING,
        branding: {},
    };
    return db.add('tenants', newTenant);
};
export const updateTenantDetails = (tenant: Tenant): Promise<Tenant> => db.update('tenants', tenant);
export const fetchSubscriptionPlans = (): Promise<SubscriptionPlan[]> => db.getAll<SubscriptionPlan>('subscriptionPlans');
export const fetchSubscriptions = (): Promise<Subscription[]> => db.getAll<Subscription>('subscriptions');
export const getSubscriptionByTenantId = async (tenantId: string): Promise<Subscription | null> => {
    const subs = await db.getAll<Subscription>('subscriptions');
    return subs.find(s => s.tenantId === tenantId) || null;
};
export const createSubscription = (sub: Subscription): Promise<Subscription> => db.add('subscriptions', sub);
export const updateSubscription = (sub: Subscription): Promise<Subscription> => db.update('subscriptions', sub);

// Shared Services APIs
export const fetchApiGatewaySettings = async (): Promise<ApiGatewaySettings> => (await db.getAll<ApiGatewaySettings>('apiGatewaySettings'))[0] || { rateLimit: 1000, throttlingEnabled: true };
export const updateApiGatewaySettings = async (settings: ApiGatewaySettings) => { await db.clearStore('apiGatewaySettings'); db.add('apiGatewaySettings', settings); };
export const fetchFileStorageSettings = async (): Promise<FileStorageSettings> => (await db.getAll<FileStorageSettings>('fileStorageSettings'))[0] || { storageQuotaGlobal: 500, perTenantQuotaMB: 5000 };
export const updateFileStorageSettings = async (settings: FileStorageSettings) => { await db.clearStore('fileStorageSettings'); db.add('fileStorageSettings', settings); };
export const fetchAuditLogSettings = async (): Promise<AuditLogSettings> => (await db.getAll<AuditLogSettings>('auditLogSettings'))[0] || { retentionDays: 365, logAdminActions: true };
export const updateAuditLogSettings = async (settings: AuditLogSettings) => { await db.clearStore('auditLogSettings'); db.add('auditLogSettings', settings); };
export const fetchSecuritySettings = async (): Promise<SecuritySettings> => (await db.getAll<SecuritySettings>('securitySettings'))[0] || { mfaRequired: false, ssoProvider: 'None', dataEncryptionEnabled: true };
export const updateSecuritySettings = async (settings: SecuritySettings) => { await db.clearStore('securitySettings'); db.add('securitySettings', settings); };
export const fetchFeatureToggles = async (): Promise<FeatureToggles> => (await db.getAll<FeatureToggles>('featureToggles'))[0] || {};
export const updateFeatureToggles = async (toggles: FeatureToggles) => { await db.clearStore('featureToggles'); db.add('featureToggles', toggles); };
export const fetchCustomFields = (target: 'asset' | 'workOrder' | 'project'): Promise<CustomFieldDefinition[]> => db.getByIndex('customFields', 'targetType', target);
export const createCustomField = (field: Omit<CustomFieldDefinition, 'id'>) => db.add('customFields', {...field, id: uuidv4() });
export const deleteCustomField = (id: string) => db.deleteItem('customFields', id);

// Rental Module
export const fetchRentalEquipment = (): Promise<RentalEquipment[]> => db.getAll<RentalEquipment>('rentalEquipment');
export const updateRentalEquipment = (eq: RentalEquipment): Promise<RentalEquipment> => db.update('rentalEquipment', eq);
export const fetchRentalContracts = (): Promise<RentalContract[]> => db.getAll<RentalContract>('rentalContracts');
export const createRentalContract = (data: Omit<RentalContract, 'id'>): Promise<RentalContract> => db.add('rentalContracts', { ...data, id: uuidv4() });
export const updateRentalContract = (contract: RentalContract): Promise<RentalContract> => db.update('rentalContracts', contract);

// Customer Portal
export const fetchUnits = (customerId: string): Promise<Unit[]> => db.getByIndex<Unit>('units', 'customerId', customerId);
export const fetchCustomerTickets = (customerId: string): Promise<CustomerTicket[]> => db.getByIndex<CustomerTicket>('customerTickets', 'customerId', customerId);
export const createCustomerTicket = (data: Omit<CustomerTicket, 'id' | 'creationDate' | 'status'>): Promise<CustomerTicket> => db.add('customerTickets', { ...data, id: uuidv4(), creationDate: new Date().toISOString(), status: CustomerTicketStatus.SUBMITTED });
export const updateCustomerTicket = (ticket: CustomerTicket): Promise<CustomerTicket> => db.update('customerTickets', ticket);
export const fetchCustomerContracts = (customerId: string): Promise<CustomerContract[]> => db.getByIndex<CustomerContract>('customerContracts', 'customerId', customerId);
export const fetchInvoices = (customerId: string): Promise<Invoice[]> => db.getByIndex<Invoice>('invoices', 'customerId', customerId);
export const updateInvoice = (invoice: Invoice): Promise<Invoice> => db.update('invoices', invoice);

// --- HIERARCHY & CRM API FUNCTIONS ---
export const fetchCustomers = (): Promise<Customer[]> => db.getAll<Customer>('customers');
export const getCustomerById = (id: string): Promise<Customer | undefined> => db.getById<Customer>('customers', id);
export const fetchAllProjects = (): Promise<Project[]> => db.getAll<Project>('projects');
export const fetchProjectsByCustomer = (customerId: string): Promise<Project[]> => db.getByIndex<Project>('projects', 'customerId', customerId);
export const fetchAllBuildings = (): Promise<Building[]> => db.getAll<Building>('buildings');
export const fetchBuildingsByProject = (projectId: string): Promise<Building[]> => db.getByIndex<Building>('buildings', 'projectId', projectId);
export const fetchUnitsByBuilding = (buildingId: string): Promise<Unit[]> => db.getByIndex<Unit>('units', 'buildingId', buildingId);
export const fetchMachinesByUnit = (unitId: string): Promise<Machine[]> => db.getByIndex<Machine>('machines', 'unitId', unitId);

// --- MODULE SETTINGS ---
const createSettingsFetcher = <T>(storeName: string, defaultSeed: T) => async (): Promise<T> => (await db.getAll<T>(storeName))[0] || defaultSeed;
const createSettingsUpdater = <T extends {id: number}>(storeName: string) => async (settings: T): Promise<T> => {
    const currentSettings = (await db.getAll<T>(storeName))[0];
    const newSettings = { ...settings, id: currentSettings ? currentSettings.id : 1 };
    await db.update(storeName, newSettings);
    return newSettings;
};

export const fetchProjectSettings = createSettingsFetcher('projectSettings', DEMO_PROJECT_SETTINGS_SEED);
export const updateProjectSettings = createSettingsUpdater<ProjectSettings>('projectSettings');

export const fetchCrmSettings = createSettingsFetcher('crmSettings', DEMO_CRM_SETTINGS_SEED);
export const updateCrmSettings = createSettingsUpdater<CrmSettings>('crmSettings');

export const fetchMaintenanceSettings = createSettingsFetcher('maintenanceSettings', DEMO_MAINTENANCE_SETTINGS_SEED);
export const updateMaintenanceSettings = createSettingsUpdater<MaintenanceSettings>('maintenanceSettings');

export const fetchAssetSettings = createSettingsFetcher('assetSettings', DEMO_ASSET_SETTINGS_SEED);
export const updateAssetSettings = createSettingsUpdater<AssetSettings>('assetSettings');

export const fetchInventorySettings = createSettingsFetcher('inventorySettings', DEMO_INVENTORY_SETTINGS_SEED);
export const updateInventorySettings = createSettingsUpdater<InventorySettings>('inventorySettings');

export const fetchSafetySettings = createSettingsFetcher('safetySettings', DEMO_SAFETY_SETTINGS_SEED);
export const updateSafetySettings = createSettingsUpdater<SafetySettings>('safetySettings');

export const fetchRentalSettings = createSettingsFetcher('rentalSettings', DEMO_RENTAL_SETTINGS_SEED);
export const updateRentalSettings = createSettingsUpdater<RentalSettings>('rentalSettings');
