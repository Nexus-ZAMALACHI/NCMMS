
export enum UserRole {
  ADMIN = 'Administrator',
  OPERATOR = 'Operator',
  TECHNICIAN = 'Technician',
  MANAGER = 'Manager',
  CONFIGURATOR = 'Configurator',
  CUSTOMER = 'Customer',
}

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  tenantId?: string; // All regular users belong to a tenant
  avatarUrl?: string;
  sapResourceCode?: string;
  groupId?: string;
  customerId?: string; // Link user to a customer account
}

export enum TenantStatus {
  ACTIVE = 'Active',
  SUSPENDED = 'Suspended',
  PROVISIONING = 'Provisioning',
}

export interface TenantBranding {
  logoUrl?: string;
  primaryColor?: string;
}

export interface Tenant {
  id: string;
  name: string;
  databaseName: string;
  port: number;
  subscriptionId: string | null;
  status: TenantStatus;
  branding: TenantBranding;
  customDomain?: string;
  size?: string;
}

export enum SubscriptionStatus {
    ACTIVE = 'Active',
    TRIALING = 'Trialing',
    PAST_DUE = 'Past Due',
    CANCELED = 'Canceled',
    EXPIRED = 'Expired',
}

export enum SubscriptionPlanId {
    FREE = 'plan-free',
    PRO = 'plan-pro',
    ENTERPRISE = 'plan-enterprise',
    CUSTOM = 'plan-custom',
}

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  name: string;
  price: number; // per month
  userLimit: number;
  storageQuotaMB: number;
  features: string[];
}

export interface Subscription {
  id: string;
  tenantId: string;
  planId: SubscriptionPlanId | string;
  status: SubscriptionStatus;
  startDate: string;
  endDate?: string; // For fixed term licenses
  trialEndDate?: string;
  nextBillingDate?: string;
  modules: string[]; // Granular module access control
}


export interface UserGroup {
  id: string;
  name: string;
  permissions: Record<string, boolean>; 
}

export enum MachineStatus {
  OPERATIONAL = 'Operational',
  UNDER_MAINTENANCE = 'Under Maintenance',
  OUT_OF_SERVICE = 'Out of Service',
}

export interface MeterReading {
  name: 'Temperature' | 'Pressure' | 'Vibration' | 'RuntimeHours';
  value: number;
  unit: '°C' | 'PSI' | 'g' | 'hours';
  timestamp: string;
}

export interface Machine {
  id: string;
  sapAssetCode?: string;
  name:string;
  location: string;
  serialNumber: string;
  manufacturer: string;
  status: MachineStatus;
  lastMaintenanceDate: string;
  meterReadings?: MeterReading[];
  parentId?: string;
  generatedPmPlan?: string;
  generatedVideoUrl?: string;
  healthScore?: number;
  customValues?: Record<string, any>;
  unitId?: string; // Link asset to a customer unit
}

export enum WorkOrderStatus {
  OPEN = 'Open',
  IN_PROGRESS = 'In Progress',
  ON_HOLD = 'On Hold',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

export enum WorkOrderPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  URGENT = 'Urgent',
}

export interface PartUsed {
  itemCode: string;
  name: string;
  quantity: number;
  cost: number;
}

export interface TimeEntry {
  id: string;
  technicianId: string;
  durationMinutes: number;
  date: string;
  notes?: string;
}

export interface ActivityLog {
  timestamp: string;
  technicianId: string;
  notes: string;
  statusChange?: WorkOrderStatus;
  partsUsed?: PartUsed[];
}

export interface WorkOrder {
  id: string;
  title: string;
  description: string;
  machineId: string; // Internal asset
  status: WorkOrderStatus;
  priority: WorkOrderPriority;
  type: 'Corrective' | 'Preventive' | 'Inspection' | 'Customer Request';
  creationDate: string;
  startTime?: string;
  endTime?: string;
  completionDate?: string;
  dueDate?: string;
  assignedTechnicianId?: string;
  cancellationReason?: string;
  pmScheduleId?: string;
  dependentWorkOrderId?: string;
  activityLog: ActivityLog[];
  timeEntries?: TimeEntry[];
  totalCost?: number;
  generatedInstructions?: string;
  generatedVideoUrl?: string;
  safetyProcedureIds?: string[];
  permitsRequired?: ('Hot Work' | 'Confined Space' | 'Electrical Safety')[];
  // Fix: Add missing projectId property.
  projectId?: string;
  
  // Link to customer portal
  customerId?: string;
  unitId?: string;
  ticketId?: string;

  // CMMI / Best Practice Fields for Causal Analysis
  failureCode?: string; // e.g., "ELEC-01", "MECH-05"
  rootCause?: string;   // e.g., "Wear and tear", "Operator Error", "Lack of Lubrication"
  resolutionNotes?: string; // Detailed technical resolution
  
  customValues?: Record<string, any>;
}

export interface Notification {
  id: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface KnowledgeBaseDocument {
  id: string;
  title: string;
  content: string;
  type: 'Manual' | 'Troubleshooting Guide' | 'Schematic' | 'AI Generated';
  machineIds: string[];
  videoUrl?: string;
}

export interface PMSchedule {
  id: string;
  machineId: string;
  taskDescription: string;
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Annually';
  nextDueDate: string;
  completionHistory?: {
    date: string;
    technicianId: string;
    workOrderId: string;
  }[];
}

export interface SafetyProcedure {
    id: string;
    title: string;
    description: string;
    steps: string[];
    requiredPPE: string[];
    lockoutTagoutRequired: boolean;
    associatedMachineIds: string[];
}

export interface SafetyDocument {
    id: string;
    title: string;
    documentType: 'SDS' | 'Permit Template' | 'Policy';
    fileUrl: string;
    substanceName?: string;
}


export interface IntegrationSettings {
  apiEndpoint: string;
  dbName: string;
  username: string;
  password?: string;
  isConnected: boolean;
  lastSync: string | null;
}

export interface OdooIntegrationSettings {
  url: string;
  db: string;
  username: string;
  apiKey?: string;
  isConnected: boolean;
  lastSync: string | null;
}


export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface SyncLog {
  id: string;
  timestamp: string;
  status: 'Success' | 'Failure';
  direction: string;
  summary: string;
  details?: string;
}

export interface Part {
  id: string;
  itemCode: string;
  name: string;
  description: string;
  quantityInStock: number;
  reorderPoint: number;
  location: string;
  unitCost: number;
  machineIds?: string[];
  odooId?: number;
}

export interface PurchaseOrder {
    id: string;
    vendorId: string;
    orderDate: string;
    expectedDeliveryDate?: string;
    status: 'Pending' | 'Approved' | 'Shipped' | 'Received' | 'Cancelled';
    items: {
        partId: string;
        quantity: number;
        unitPrice: number;
    }[];
}

export interface Vendor {
    id: string;
    sapBpCode?: string;
    name: string;
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
    odooId?: number;
}

export enum IncidentStatus {
    OPEN = 'Open',
    INVESTIGATING = 'Under Investigation',
    CLOSED = 'Closed',
}

export interface IncidentReport {
    id: string;
    reportDate: string;
    incidentTime: string;
    location: string;
    description: string;
    involvedPersonnel: string[];
    submitterId: string;
    witnesses: string;
    severity: 'Low' | 'Medium' | 'High';
    correctiveActions: string;
    status: IncidentStatus;
    generatedBriefing?: string;
    generatedVideoUrl?: string;
}

export interface FailurePrediction {
  riskLevel: 'Low' | 'Medium' | 'High';
  justification: string;
  suggestedActions: string[];
}

export interface Budget {
    id: string;
    name: string;
    period: 'Monthly' | 'Quarterly' | 'Annually';
    startDate: string;
    endDate: string;
    totalAmount: number;
    spentAmount: number;
}

export interface Warehouse {
  id: string;
  sapWhsCode: string;
  name: string;
  location: string;
}

export interface CostCenter {
  id: string;
  sapPrcCode: string;
  name: string;
  description: string;
}

// --- NEW RENTAL MODULE ---

export enum RentalEquipmentStatus {
    AVAILABLE = 'Available',
    RENTED = 'Rented',
    UNDER_MAINTENANCE = 'Under Maintenance',
    OUT_OF_SERVICE = 'Out of Service',
}

export interface RentalEquipment {
    id: string;
    name: string;
    category: string;
    serialNumber: string;
    hourlyRate: number;
    dailyRate: number;
    weeklyRate?: number;
    monthlyRate?: number;
    status: RentalEquipmentStatus;
    linkedAssetId?: string;
}

export enum RentalContractStatus {
    UPCOMING = 'Upcoming',
    ACTIVE = 'Active',
    RETURNED = 'Returned',
    OVERDUE = 'Overdue',
    DRAFT = 'Draft',
}

export interface RentalChecklist {
    visualInspection: boolean;
    fluidLevels: boolean;
    tiresOrTracks: boolean;
    safetyFeatures: boolean;
    attachments: boolean;
    notes: string;
    reading: number; // e.g., hours or KM
}

export interface RentalContract {
    id: string;
    equipmentId: string;
    status: RentalContractStatus;
    
    // Core Details
    customerName: string; 
    rentedOutDate: string; // ISO String
    rentedOutTime: string; // HH:MM
    expectedReturnDate: string; // ISO String
    expectedReturnTime: string; // HH:MM
    actualReturnDate?: string;
    workOrderId?: string;
    costCenterId?: string;
    
    // Billing
    poNumber?: string;
    billingCycle: 'Daily' | 'Weekly' | 'Monthly' | 'On Return';
    hourlyRate: number;
    dailyRate: number;
    weeklyRate: number;
    monthlyRate: number;
    taxRate: number;
    discount: number;
    totalCost?: number;
    
    // Insurance
    insuranceProvider?: string;
    policyNumber?: string;
    
    // Logistics
    deliveryMethod: 'Customer Pickup' | 'Delivery';
    deliveryAddress?: string;
    contactPerson?: string;
    contactPhone?: string;
    
    // Condition
    preRentalChecklist?: RentalChecklist;
    postRentalChecklist?: RentalChecklist;
    
    // Terms
    notes?: string;
    termsAndConditions?: string;
}

// --- NEW CUSTOMER PORTAL & PROJECTS HIERARCHY ---

export interface Customer {
    id: string;
    name: string;
    contactName: string;
    contactEmail: string;
    address: string;
    odooId?: number;
}

export interface Project {
    id: string;
    name: string;
    customerId: string;
    address: string;
    // Fix: Add missing properties to align with seed data.
    statusId?: string;
    typeId?: string;
    budget?: number;
    actualCost?: number;
    startDate?: string;
    endDate?: string;
}

export interface Building {
    id: string;
    name: string;
    projectId: string;
    address: string;
}

export enum UnitType {
    CONDO = 'Condo',
    VILLA = 'Villa',
    APARTMENT = 'Apartment',
    OFFICE = 'Office',
    RETAIL = 'Retail',
}

export interface Unit {
    id: string;
    customerId: string;
    buildingId: string;
    name: string; // e.g., "Unit 101", "Main Villa"
    type: UnitType;
    notes?: string;
    address?: string;
}

export enum CustomerTicketStatus {
    SUBMITTED = 'Submitted',
    IN_PROGRESS = 'In Progress',
    ON_HOLD = 'On Hold',
    RESOLVED = 'Resolved',
    CLOSED = 'Closed',
}

export interface CustomerTicket {
    id: string;
    subject: string;
    description: string;
    unitId: string;
    machineId?: string; // Link to a specific asset in the unit
    customerId: string;
    status: CustomerTicketStatus;
    creationDate: string;
    resolutionDate?: string;
    workOrderId?: string; // Link to the internal work order
    comments?: {
        author: string;
        timestamp: string;
        text: string;
    }[];
}

export interface CustomerContract {
    id: string;
    customerId: string;
    title: string;
    startDate: string;
    endDate: string;
    coverage: string; // e.g., "HVAC Only", "Full Property Platinum"
    monthlyFee: number;
}

export enum InvoiceStatus {
    DRAFT = 'Draft',
    DUE = 'Due',
    PAID = 'Paid',
    OVERDUE = 'Overdue',
}

export interface Invoice {
    id: string;
    customerId: string;
    issueDate: string;
    dueDate: string;
    amount: number;
    status: InvoiceStatus;
    lineItems: {
        description: string;
        amount: number;
    }[];
}

// Fix: Add missing settings interfaces and correct existing ones.
// --- NEW MODULE SETTINGS ---
export interface ProjectSettings {
    id: number;
    statuses: { id: string; name: string; color: string }[];
    types: { id: string; name: string }[];
    workflows: {
        autoArchive: boolean;
        archiveDays: number;
        notifyOnStatusChange: boolean;
    };
    financials: {
        enableBudgets: boolean;
        defaultCostCenterId: string;
        costCategories: { id: string; name: string; glAccount: string }[];
    };
    numbering: {
        prefix: string;
        nextNumber: number;
    };
    hierarchy: {
        id: string; name: string; fields: { id: string; name: string; type: string; required: boolean; }[];
    }[];
}

export interface CrmSettings {
    id: number;
    ticketCategories: string[];
    slaPolicies: { priority: 'High' | 'Medium' | 'Low'; responseHours: number; resolutionHours: number }[];
    portalSettings: {
        welcomeMessage: string;
        supportEmail: string;
        supportPhone: string;
    };
    automation: {
        autoCreateWo: boolean;
        defaultWoType: string;
    };
}

export interface MaintenanceSettings {
    id: number;
    strategies: { id: string; name: string; category: string; priority: string; permit: string; color: string; active: boolean }[];
    failureCodes: {
        problems: string[];
        causes: string[];
        remedies: string[];
    };
    allowWoWithoutAsset: boolean;
    enforceSafetyChecklist: boolean;
    requireRcaForCorrective: boolean;
    allowSelfAssignment: boolean;
    woPrefix: string;
    woNextNumber: number;
    pmPrefix: string;
}

export interface AssetSettings {
    id: number;
    categories: { id: string; name: string; life: string; dep: string; attrs: string }[];
    criticalityFactors: { factor: string; weight: number }[];
    criticalityThresholds: { a: number; b: number };
    meters: string[];
}

export interface InventorySettings {
    id: number;
    allowNegativeStock: boolean;
    strictSerialTracking: boolean;
    manageBatches: boolean;
    valuationMethod: string;
    safetyStockLogic: string;
    safetyStockMonths: number;
    defaultLeadTimeDays: number;
    autoCreatePurchaseRequests: boolean;
}

export interface SafetySettings {
    id: number;
    permitTypes: { id: string; title: string; req: string; approvers: string; validity: string }[];
    incidentCategories: string[];
    ppeStandards: { id: string; name: string; cat: string; std: string; stock: boolean }[];
    auditTemplates: { id: string; name: string; freq: string; role: string; items: number }[];
}

export interface RentalSettings {
    id: number;
    categories: { id: string; name: string; description: string }[];
}


// --- CONFIGURATOR & PLATFORM SETTINGS ---

export interface ApiGatewaySettings {
  rateLimit: number; // requests per minute
  throttlingEnabled: boolean;
}

export interface FileStorageSettings {
  storageQuotaGlobal: number; // in GB
  perTenantQuotaMB: number;
}

export interface AuditLogSettings {
  retentionDays: number;
  logAdminActions: boolean;
}

export interface SecuritySettings {
  mfaRequired: boolean;
  ssoProvider: 'None' | 'SAML' | 'OAuth';
  dataEncryptionEnabled: boolean;
}

export interface FeatureToggles {
  [key: string]: {
    enabled: boolean;
    description: string;
    plans: SubscriptionPlanId[];
  }
}

// --- CUSTOMIZATION ---
export interface CustomFieldDefinition {
    id: string;
    targetType: 'asset' | 'workOrder';
    label: string;
    key: string; // unique key for the customValues
    type: 'text' | 'number' | 'date' | 'select' | 'boolean';
    options?: string[]; // for select type
    required: boolean;
}

// --- END CONFIGURATOR SETTINGS ---


export type Theme = 'light' | 'dark' | 'emerald' | 'midnight' | 'corporate' | 'sunset' | 'forest' | 'ocean' | 'rose' | 'coffee';
export type FontFamily = 'Inter' | 'Roboto' | 'Source Code Pro';

export interface AppearanceSettings {
  theme: Theme;
  fontFamily: FontFamily;
  fontSize: number;
}

export interface ModuleSettings {
  purchasing: boolean;
  safety: boolean;
  predictiveMaintenance: boolean;
  budgets: boolean;
}

export interface WorkflowSettings {
  approvalRequired: boolean;
  approvalThreshold: number;
}

export interface SapFieldMapping {
  [key: string]: string;
}

export interface SapMappingSettings {
  assetMasterData: SapFieldMapping;
  itemMasterData: SapFieldMapping;
  bpMasterData: SapFieldMapping;
  resourceMasterData: SapFieldMapping;
  serviceCalls: SapFieldMapping;
  warehouses: SapFieldMapping;
  costCenters: SapFieldMapping;
}

export interface NotificationSettings {
  newWorkOrder: boolean;
  statusChange: boolean;
  lowStock: boolean;
}

export interface AppSettings {
  appearance: AppearanceSettings;
  modules: ModuleSettings;
  workflows: WorkflowSettings;
  sapMapping: SapMappingSettings;
  notifications: NotificationSettings;
}
