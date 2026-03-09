import { v4 as uuidv4 } from 'uuid';
import { Machine, User, WorkOrder, UserRole, MachineStatus } from '../types';
import * as db from './dbService';

// This file simulates an API layer that would connect to SAP Business One.

// --- REALISTIC DATA SOURCE SIMULATION ---
// This data simulates what we would get from a live SAP B1 API call.
// It includes updates to existing records and entirely new records.

const REALISTIC_SAP_ASSETS: Omit<Machine, 'id' | 'lastMaintenanceDate'>[] = [
    // 1. An existing asset with an updated location
    { sapAssetCode: 'A00001', name: 'CNC Lathe TX-500 (SAP)', serialNumber: 'SN-TX500-001', manufacturer: 'Machina Corp', location: 'Shop Floor A - Bay 1 (Moved)', status: MachineStatus.OPERATIONAL },
    // 2. An existing asset with no changes (should not be updated)
    { sapAssetCode: 'A00002', name: 'Hydraulic Press HP-20', serialNumber: 'SN-HP20-005', manufacturer: 'PressWorks', location: 'Fabrication Bay', status: MachineStatus.UNDER_MAINTENANCE },
    // 3. A brand new asset to be created
    { sapAssetCode: 'A00031', name: 'Automated Guided Vehicle AGV-1', serialNumber: 'SN-AGV1-001', manufacturer: 'AutoMove', location: 'Warehouse Logistics', status: MachineStatus.OPERATIONAL },
    // 4. Another brand new asset to be created
    { sapAssetCode: 'A00032', name: 'High-Speed Compressor C-750', serialNumber: 'SN-C750-008', manufacturer: 'AirWorks', location: 'Utility Room', status: MachineStatus.OPERATIONAL },
];

const REALISTIC_SAP_RESOURCES: Omit<User, 'id' | 'username' | 'avatarUrl'>[] = [
    // 1. An existing resource with an updated name
    { sapResourceCode: 'R002', name: 'John A. Technician (SAP)', role: UserRole.TECHNICIAN },
    // 2. An existing resource with no changes
    { sapResourceCode: 'R003', name: 'Jane Mechanic', role: UserRole.TECHNICIAN },
    // 3. A new resource to be created
    { sapResourceCode: 'R016', name: 'Nancy Wheeler', role: UserRole.TECHNICIAN },
];

const simulateDelay = <T,>(data: T, delay: number = 1000): Promise<T> =>
  new Promise(resolve => setTimeout(() => resolve(JSON.parse(JSON.stringify(data))), delay));

/**
 * Simulates fetching asset master data from SAP B1.
 */
export const fetchAssetsFromSAP = async (): Promise<Omit<Machine, 'id' | 'lastMaintenanceDate'>[]> => {
    console.log('SAP B1 SIM: Fetching asset master data...');
    return simulateDelay(REALISTIC_SAP_ASSETS);
};

/**
 * Simulates fetching resource master data from SAP B1.
 */
export const fetchResourcesFromSAP = async (): Promise<Omit<User, 'id' | 'username' | 'avatarUrl'>[]> => {
    console.log('SAP B1 SIM: Fetching resource master data...');
    return simulateDelay(REALISTIC_SAP_RESOURCES);
};

/**
 * Simulates fetching assets from SAP and syncing them with the local DB.
 */
export const syncAssetsFromSAP = async (): Promise<string> => {
    console.log('SAP B1 SIM: Starting Asset Synchronization...');
    const sapAssets = await fetchAssetsFromSAP();
    const maintProAssets = await db.getAll<Machine>('machines');

    const maintProAssetMap = new Map(maintProAssets.map(a => [a.sapAssetCode, a]));
    let createdCount = 0;
    let updatedCount = 0;

    for (const sapAsset of sapAssets) {
        const existingAsset = maintProAssetMap.get(sapAsset.sapAssetCode);

        if (existingAsset) {
            // Update existing asset if there are changes
            if (existingAsset.name !== sapAsset.name || existingAsset.location !== sapAsset.location) {
                 const updatedAsset: Machine = {
                    ...existingAsset,
                    name: sapAsset.name,
                    location: sapAsset.location,
                    manufacturer: sapAsset.manufacturer,
                };
                await db.update('machines', updatedAsset);
                updatedCount++;
            }
        } else {
            // Create new asset
            const newAsset: Machine = {
                ...sapAsset,
                id: uuidv4(),
                lastMaintenanceDate: new Date().toISOString(), // Default last maintenance
            };
            await db.add('machines', newAsset);
            createdCount++;
        }
    }
    
    const summary = `Synced Assets: ${createdCount} created, ${updatedCount} updated.`;
    console.log(`SAP B1 SIM: ${summary}`);
    return summary;
};


/**
 * Simulates fetching resources from SAP and syncing them with the local DB.
 */
export const syncResourcesFromSAP = async (): Promise<string> => {
    console.log('SAP B1 SIM: Starting Resource Synchronization...');
    const sapResources = await fetchResourcesFromSAP();
    const maintProUsers = await db.getAll<User>('users');

    const maintProUserMap = new Map(maintProUsers.map(u => [u.sapResourceCode, u]));
    let createdCount = 0;
    let updatedCount = 0;

    for (const sapResource of sapResources) {
        const existingUser = maintProUserMap.get(sapResource.sapResourceCode);

        if (existingUser) {
            if (existingUser.name !== sapResource.name) {
                const updatedUser: User = { ...existingUser, name: sapResource.name };
                await db.update('users', updatedUser);
                updatedCount++;
            }
        } else {
            const username = `${sapResource.name.split(' ')[0][0]}.${sapResource.name.split(' ').pop()}`.toLowerCase();
            const newUser: User = {
                ...sapResource,
                id: uuidv4(),
                username,
                avatarUrl: `/avatars/avatar-${Math.floor(Math.random() * 12) + 1}.jpg`,
            };
            await db.add('users', newUser);
            createdCount++;
        }
    }

    const summary = `Synced Resources: ${createdCount} created, ${updatedCount} updated.`;
    console.log(`SAP B1 SIM: ${summary}`);
    return summary;
};


/**
 * Simulates posting a completed work order as a Service Call in SAP B1.
 */
export const postWorkOrderToSAP = async (workOrder: WorkOrder, machine: Machine): Promise<{ success: boolean; serviceCallId: number }> => {
    console.log('SAP B1 SIM: Posting Work Order to create Service Call...');
    const users = await db.getAll<User>('users');
    console.log({
        customerCode: 'INTERNAL', // Assuming internal customer for maintenance
        assetCode: machine.sapAssetCode,
        subject: workOrder.title,
        problemType: workOrder.type,
        callType: 'Maintenance',
        technicianCode: users.find(u => u.id === workOrder.assignedTechnicianId)?.sapResourceCode,
        resolution: workOrder.activityLog.map(log => log.notes).join('\n'),
        expenses: workOrder.activityLog.flatMap(log => log.partsUsed || []).map(part => ({
            itemCode: part.itemCode,
            quantity: part.quantity
        })),
    });
    const mockServiceCallId = Math.floor(10000 + Math.random() * 90000);
    console.log(`SAP B1 SIM: Successfully created Service Call #${mockServiceCallId}`);
    return simulateDelay({ success: true, serviceCallId: mockServiceCallId });
};