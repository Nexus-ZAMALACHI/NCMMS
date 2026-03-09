
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// FIX: Import Part and PurchaseOrder types.
import { Machine, WorkOrder, User, WorkOrderStatus, Part, PurchaseOrder } from '../types';
// FIX: Import fetchParts and fetchPurchaseOrders.
import { fetchMachines, fetchWorkOrders, updateWorkOrder, createWorkOrder, fetchUsers, updateMachine, fetchParts, fetchPurchaseOrders } from '../services/mockApiService';
import AssetDetail from '../components/AssetDetail';
import { useAuth } from '../context/AuthContext';

const ScanAssetScreen: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [scanResult, setScanResult] = useState<string | null>(null);
    const [scannedAsset, setScannedAsset] = useState<Machine | null>(null);
    const [startedWorkOrder, setStartedWorkOrder] = useState<WorkOrder | null>(null);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'info' | 'error', message: string } | null>(null);

    const [allMachines, setAllMachines] = useState<Machine[]>([]);
    const [allWorkOrders, setAllWorkOrders] = useState<WorkOrder[]>([]);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    // FIX: Add state for parts and purchase orders.
    const [allParts, setAllParts] = useState<Part[]>([]);
    const [allPurchaseOrders, setAllPurchaseOrders] = useState<PurchaseOrder[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            // FIX: Fetch all necessary data for AssetDetail.
            const [machinesData, workOrdersData, usersData, partsData, poData] = await Promise.all([
                fetchMachines(),
                fetchWorkOrders(),
                fetchUsers(),
                fetchParts(),
                fetchPurchaseOrders(),
            ]);
            setAllMachines(machinesData);
            setAllWorkOrders(workOrdersData);
            setAllUsers(usersData);
            setAllParts(partsData);
            setAllPurchaseOrders(poData);
            setIsLoading(false);
        };
        loadData();
    }, []);

    const resetState = () => {
        setScanResult(null);
        setScannedAsset(null);
        setStartedWorkOrder(null);
        setFeedback(null);
    };

    const handleScan = () => {
        resetState();
        if (allMachines.length === 0 && allWorkOrders.length === 0) return;

        // Simulate a scan result from a list of existing serial numbers or work order IDs
        const scanType = Math.random() > 0.5 ? 'asset' : 'workOrder';
        let scannedValue = '';

        if (scanType === 'asset' && allMachines.length > 0) {
            const randomIndex = Math.floor(Math.random() * allMachines.length);
            scannedValue = allMachines[randomIndex].serialNumber;
        } else {
            const openWorkOrders = allWorkOrders.filter(wo => wo.status === WorkOrderStatus.OPEN);
            if (openWorkOrders.length > 0) {
                const randomIndex = Math.floor(Math.random() * openWorkOrders.length);
                scannedValue = openWorkOrders[randomIndex].id;
            } else if (allWorkOrders.length > 0) {
                // Fallback to any work order if no open ones are available for simulation
                const randomIndex = Math.floor(Math.random() * allWorkOrders.length);
                scannedValue = allWorkOrders[randomIndex].id;
            } else if (allMachines.length > 0) { // Fallback to asset if no WOs
                 const randomIndex = Math.floor(Math.random() * allMachines.length);
                 scannedValue = allMachines[randomIndex].serialNumber;
            }
        }
        
        setScanResult(scannedValue);
    };
    
    useEffect(() => {
        if (!scanResult) return;

        const handleScanResult = async (result: string) => {
            // Check if it's an asset
            const asset = allMachines.find(m => m.serialNumber === result);
            if (asset) {
                setScannedAsset(asset);
                return;
            }

            // Check if it's a work order
            const workOrder = allWorkOrders.find(wo => wo.id === result);
            if (workOrder) {
                if (workOrder.status === WorkOrderStatus.OPEN) {
                    const updatedWO: WorkOrder = {
                        ...workOrder,
                        status: WorkOrderStatus.IN_PROGRESS,
                        startTime: new Date().toISOString(),
                        assignedTechnicianId: workOrder.assignedTechnicianId || user?.id,
                        activityLog: [
                            ...workOrder.activityLog,
                            {
                                timestamp: new Date().toISOString(),
                                technicianId: user!.id,
                                notes: 'Work started via QR code scan.',
                                statusChange: WorkOrderStatus.IN_PROGRESS,
                            },
                        ],
                    };
                    await updateWorkOrder(updatedWO);
                    setAllWorkOrders(prev => prev.map(wo => wo.id === updatedWO.id ? updatedWO : wo));
                    setStartedWorkOrder(updatedWO);
                    setFeedback({ type: 'success', message: `Work Order #${workOrder.id} has been started.` });
                } else {
                    setStartedWorkOrder(workOrder);
                    setFeedback({ type: 'info', message: `Work Order #${workOrder.id} is already in status: ${workOrder.status}.` });
                }
                return;
            }
            
            setFeedback({ type: 'error', message: `QR Code not recognized. Scanned value: ${result}` });
        };

        handleScanResult(scanResult);

    }, [scanResult, allMachines, allWorkOrders, user]);

    const handleUpdateAsset = async (updatedAsset: Machine) => {
        const result = await updateMachine(updatedAsset);
        setAllMachines(prev => prev.map(m => m.id === result.id ? result : m));
        setScannedAsset(result);
    };

    const handleCreateWorkOrder = () => {
        if (scannedAsset) {
            navigate('/work-orders/create', { state: { initialData: { machineId: scannedAsset.id } } });
        }
    };
    
    const feedbackColors = {
        success: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        info: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        error: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    }

    if (isLoading) {
        return <p className="dark:text-gray-200">Loading asset data...</p>
    }

    return (
        <div>
            <h1 className="mb-6 text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">Scan QR Code</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <div className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg border-gray-300 dark:border-gray-600">
                        <p className="text-gray-500">Camera view would be here.</p>
                        <button onClick={handleScan} className="mt-4 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                            Simulate Scan
                        </button>
                    </div>
                </div>
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                     <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Scan Result</h3>
                     {feedback && (
                         <div className={`p-3 my-4 rounded-md text-sm ${feedbackColors[feedback.type]}`}>
                             {feedback.message}
                         </div>
                     )}

                     {scannedAsset && (
                        <div className="mt-4 space-y-4">
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Asset Name</dt>
                                <dd className="text-lg font-semibold">{scannedAsset.name}</dd>
                            </div>
                             <div>
                                <dt className="text-sm font-medium text-gray-500">Status</dt>
                                <dd>{scannedAsset.status}</dd>
                            </div>
                             <div>
                                <dt className="text-sm font-medium text-gray-500">Location</dt>
                                <dd>{scannedAsset.location}</dd>
                            </div>
                            <div className="flex space-x-2 pt-4 border-t dark:border-gray-700">
                                <button onClick={() => setIsDetailOpen(true)} className="px-4 py-2 text-sm text-white bg-gray-600 rounded-md hover:bg-gray-700">View Full Details</button>
                                <button onClick={handleCreateWorkOrder} className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700">Create Work Order</button>
                            </div>
                        </div>
                     )}

                     {startedWorkOrder && (
                         <div className="mt-4 space-y-4">
                            <div>
                                <dt className="text-sm font-medium text-gray-500">Work Order</dt>
                                <dd className="text-lg font-semibold">#{startedWorkOrder.id} - {startedWorkOrder.title}</dd>
                            </div>
                             <div>
                                <dt className="text-sm font-medium text-gray-500">Status</dt>
                                <dd>{startedWorkOrder.status}</dd>
                            </div>
                         </div>
                     )}

                     {!scannedAsset && !startedWorkOrder && !feedback && (
                        <div className="mt-4 flex items-center justify-center h-full text-gray-500">
                            <p>Scan an asset or work order to see its details.</p>
                        </div>
                     )}
                </div>
            </div>
            
            {isDetailOpen && scannedAsset && (
                <AssetDetail 
                    asset={scannedAsset} 
                    workOrders={allWorkOrders} 
                    onClose={() => setIsDetailOpen(false)} 
                    onUpdate={handleUpdateAsset} 
                    allMachines={allMachines}
                    allParts={allParts}
                    allPurchaseOrders={allPurchaseOrders}
                />
            )}
        </div>
    );
};

export default ScanAssetScreen;
