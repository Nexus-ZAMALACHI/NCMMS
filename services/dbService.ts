
import { User, Machine, WorkOrder, Notification, KnowledgeBaseDocument, PMSchedule, IntegrationSettings, OdooIntegrationSettings, SyncLog, Part, IncidentReport, Budget, Vendor, Warehouse, CostCenter, PurchaseOrder, UserGroup, SafetyProcedure, SafetyDocument, Tenant, Subscription, SubscriptionPlan, CustomFieldDefinition, RentalEquipment, RentalContract, Customer, Unit, CustomerTicket, CustomerContract, Invoice, Project, Building, ProjectSettings, CrmSettings, MaintenanceSettings, AssetSettings, InventorySettings, SafetySettings, RentalSettings } from '../types';

export const GLOBAL_DB_NAME = 'MaintPro_GlobalConfig';
// Fix: Update DB version and add Settings tables.
const DB_VERSION = 7; 

let db: IDBDatabase | null = null;
export let name: string | null = null;

interface StoreConfig {
    name: string;
    key: string;
    indexes?: { name: string; keyPath: string }[];
}

const globalObjectStores: StoreConfig[] = [
    { name: 'users', key: 'id' },
    { name: 'tenants', key: 'id' },
    { name: 'subscriptions', key: 'id' },
    { name: 'subscriptionPlans', key: 'id' },
    { name: 'apiGatewaySettings', key: 'throttlingEnabled' },
    { name: 'fileStorageSettings', key: 'storageQuotaGlobal' },
    { name: 'auditLogSettings', key: 'retentionDays' },
    { name: 'securitySettings', key: 'mfaRequired' },
    { name: 'featureToggles', key: 'id' },
];

const tenantObjectStores: StoreConfig[] = [
    { name: 'userGroups', key: 'id' },
    { name: 'machines', key: 'id', indexes: [{name: 'unitId', keyPath: 'unitId'}] },
    { name: 'workOrders', key: 'id', indexes: [{name: 'machineId', keyPath: 'machineId'}] },
    { name: 'notifications', key: 'id' },
    { name: 'knowledgeBase', key: 'id' },
    { name: 'pmSchedules', key: 'id' },
    { name: 'integrationSettings', key: 'dbName' },
    { name: 'odooIntegrationSettings', key: 'url' },
    { name: 'syncHistory', key: 'id' },
    { name: 'parts', key: 'id' },
    { name: 'purchaseOrders', key: 'id' },
    { name: 'incidentReports', key: 'id' },
    { name: 'budgets', key: 'id' },
    { name: 'vendors', key: 'id' },
    { name: 'warehouses', key: 'id' },
    { name: 'costCenters', key: 'id' },
    { name: 'safetyProcedures', key: 'id' },
    { name: 'safetyDocuments', key: 'id' },
    { name: 'customFields', key: 'id', indexes: [{name: 'targetType', keyPath: 'targetType'}]},
    { name: 'rentalEquipment', key: 'id' },
    { name: 'rentalContracts', key: 'id', indexes: [{name: 'workOrderId', keyPath: 'workOrderId'}] },
    // Customer Portal & Projects Hierarchy
    { name: 'customers', key: 'id' },
    { name: 'projects', key: 'id', indexes: [{ name: 'customerId', keyPath: 'customerId' }] },
    { name: 'buildings', key: 'id', indexes: [{ name: 'projectId', keyPath: 'projectId' }] },
    { name: 'units', key: 'id', indexes: [{name: 'customerId', keyPath: 'customerId'}, { name: 'buildingId', keyPath: 'buildingId' }] },
    { name: 'customerTickets', key: 'id', indexes: [{name: 'customerId', keyPath: 'customerId'}] },
    { name: 'customerContracts', key: 'id', indexes: [{name: 'customerId', keyPath: 'customerId'}] },
    { name: 'invoices', key: 'id', indexes: [{name: 'customerId', keyPath: 'customerId'}] },
    // Module Settings (Added in V7)
    { name: 'projectSettings', key: 'id' },
    { name: 'crmSettings', key: 'id' },
    { name: 'maintenanceSettings', key: 'id' },
    { name: 'assetSettings', key: 'id' },
    { name: 'inventorySettings', key: 'id' },
    { name: 'safetySettings', key: 'id' },
    { name: 'rentalSettings', key: 'id' },
];

export const initDB = (dbName: string): Promise<boolean> => {
    return new Promise((resolve, reject) => {
        if (db) {
            db.close();
            db = null;
        }

        const request = indexedDB.open(dbName, DB_VERSION);
        
        const isGlobal = dbName === GLOBAL_DB_NAME;
        const storesToCreate: StoreConfig[] = isGlobal ? globalObjectStores : [...tenantObjectStores, { name: 'users', key: 'id' }];

        request.onupgradeneeded = (event) => {
            const dbInstance = (event.target as IDBOpenDBRequest).result;
            storesToCreate.forEach(storeConfig => {
                if (!dbInstance.objectStoreNames.contains(storeConfig.name)) {
                    const store = dbInstance.createObjectStore(storeConfig.name, { keyPath: storeConfig.key });
                    if (storeConfig.indexes) {
                        storeConfig.indexes.forEach(index => {
                            store.createIndex(index.name, index.keyPath, { unique: false });
                        });
                    }
                }
            });
            
            // Handle specific index updates if coming from older versions
            if (!isGlobal) {
                 const transaction = (event.target as IDBOpenDBRequest).transaction;
                 if (transaction) {
                     // Ensure unitId index exists on machines
                     if (transaction.objectStoreNames.contains('machines')) {
                        const machineStore = transaction.objectStore('machines');
                        if (!machineStore.indexNames.contains('unitId')) {
                            machineStore.createIndex('unitId', 'unitId', { unique: false });
                        }
                     }
                     // Ensure buildingId index exists on units
                     if (transaction.objectStoreNames.contains('units')) {
                        const unitStore = transaction.objectStore('units');
                        if (!unitStore.indexNames.contains('buildingId')) {
                            unitStore.createIndex('buildingId', 'buildingId', { unique: false });
                        }
                     }
                 }
            }
        };

        request.onsuccess = (event) => {
            db = (event.target as IDBOpenDBRequest).result;
            name = dbName;
            console.log(`Database '${dbName}' initialized successfully.`);
            resolve(true);
        };

        request.onerror = (event) => {
            console.error(`Database error for '${dbName}':`, (event.target as IDBOpenDBRequest).error);
            reject(false);
        };
    });
};

export const closeDB = () => {
    if(db) {
        db.close();
        db = null;
        name = null;
        console.log("Database connection closed.");
    }
}

const getStore = (storeName: string, mode: IDBTransactionMode) => {
    if (!db) {
        throw new Error("Database is not initialized. Call initDB first.");
    }
    const transaction = db.transaction(storeName, mode);
    return transaction.objectStore(storeName);
};

export const add = <T>(storeName: string, item: T): Promise<T> => {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName, 'readwrite');
        const request = store.add(item);
        request.onsuccess = () => resolve(item);
        request.onerror = () => reject(request.error);
    });
};

export const update = <T extends { id: any }>(storeName: string, item: T): Promise<T> => {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName, 'readwrite');
        const request = store.put(item);
        request.onsuccess = () => resolve(item);
        request.onerror = () => reject(request.error);
    });
};

export const deleteItem = (storeName: string, id: string | number): Promise<void> => {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName, 'readwrite');
        const request = store.delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
};

export const getAll = <T>(storeName: string): Promise<T[]> => {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName, 'readonly');
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const getById = <T>(storeName: string, id: string | number): Promise<T | undefined> => {
     return new Promise((resolve, reject) => {
        const store = getStore(storeName, 'readonly');
        const request = store.get(id);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const getByIndex = <T>(storeName: string, indexName: string, value: string): Promise<T[]> => {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName, 'readonly');
        const index = store.index(indexName);
        const request = index.getAll(value);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

export const bulkAdd = <T>(storeName: string, items: T[]): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (!items || items.length === 0) {
            return resolve();
        }
        if (!db) {
            return reject(new Error("Database not initialized for bulk add."));
        }
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        
        items.forEach(item => store.add(item));

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
    });
};

export const count = (storeName: string): Promise<number> => {
    return new Promise((resolve, reject) => {
        const store = getStore(storeName, 'readonly');
        const request = store.count();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const clearStore = (storeName: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (!db) return reject(new Error("Database not initialized"));
        const transaction = db.transaction(storeName, 'readwrite');
        if (!transaction.db.objectStoreNames.contains(storeName)) {
            console.warn(`Store ${storeName} does not exist, skipping clear.`);
            return resolve();
        }
        const store = transaction.objectStore(storeName);
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
};
