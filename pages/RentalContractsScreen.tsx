
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { RentalContract, RentalEquipment, WorkOrder, CostCenter, RentalContractStatus, RentalEquipmentStatus } from '../types';
import { 
    fetchRentalContracts, 
    fetchRentalEquipment,
    fetchWorkOrders,
    fetchCostCenters,
    createRentalContract,
    updateRentalContract,
    updateRentalEquipment,
    updateWorkOrder
} from '../services/mockApiService';
import { PlusIcon, ClipboardDocumentCheckIcon } from '../components/icons';
import RentalContractDetail from '../components/RentalContractDetail';

const RentalContractsScreen: React.FC = () => {
    const navigate = useNavigate();
    // State for data
    const [contracts, setContracts] = useState<RentalContract[]>([]);
    const [equipment, setEquipment] = useState<RentalEquipment[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
    const [loading, setLoading] = useState(true);

    // State for UI
    const [selectedContract, setSelectedContract] = useState<RentalContract | null>(null);
    const [filter, setFilter] = useState('');

    const loadData = async () => {
        setLoading(true);
        try {
            const [cData, eData, wData, ccData] = await Promise.all([
                fetchRentalContracts(),
                fetchRentalEquipment(),
                fetchWorkOrders(),
                fetchCostCenters(),
            ]);
            setContracts(cData.sort((a, b) => new Date(b.rentedOutDate).getTime() - new Date(a.rentedOutDate).getTime()));
            setEquipment(eData);
            setWorkOrders(wData);
            setCostCenters(ccData);
        } catch (error) {
            console.error("Failed to load rental contracts data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);
    
    const handleUpdateContract = async (updatedContract: RentalContract) => {
        await updateRentalContract(updatedContract);
        if(updatedContract.status === RentalContractStatus.RETURNED) {
            // If returned, update the equipment status back to available
            const returnedItem = equipment.find(e => e.id === updatedContract.equipmentId);
            if(returnedItem) {
                await updateRentalEquipment({ ...returnedItem, status: RentalEquipmentStatus.AVAILABLE });
            }
            // If linked to a work order, add cost
            if (updatedContract.workOrderId && updatedContract.totalCost) {
                const wo = workOrders.find(w => w.id === updatedContract.workOrderId);
                if (wo) {
                    const updatedWO = {
                        ...wo,
                        totalCost: (wo.totalCost || 0) + updatedContract.totalCost,
                        activityLog: [
                            ...wo.activityLog,
                            {
                                timestamp: new Date().toISOString(),
                                technicianId: 'system', // or logged in user
                                notes: `Rental cost of $${updatedContract.totalCost.toFixed(2)} for ${returnedItem?.name} added to work order.`,
                            }
                        ]
                    };
                    await updateWorkOrder(updatedWO);
                }
            }
        }
        setSelectedContract(null);
        await loadData();
    };

    const getEquipmentName = (id: string) => equipment.find(e => e.id === id)?.name || 'Unknown';
    
    const statusColors: { [key in RentalContractStatus]: string } = {
        [RentalContractStatus.DRAFT]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        [RentalContractStatus.UPCOMING]: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
        [RentalContractStatus.ACTIVE]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        [RentalContractStatus.RETURNED]: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        [RentalContractStatus.OVERDUE]: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };

    if (loading) return <div className="dark:text-gray-300">Loading rental contracts...</div>;

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <ClipboardDocumentCheckIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                    Rental Contracts
                </h1>
                <div className="flex items-center mt-4 sm:mt-0">
                    <button onClick={() => navigate('/rental/contracts/create')} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                        <PlusIcon className="mr-2" />
                        New Contract
                    </button>
                 </div>
            </div>
            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Contract ID</th>
                            <th scope="col" className="px-6 py-3">Equipment</th>
                            <th scope="col" className="px-6 py-3">Start Date</th>
                            <th scope="col" className="px-6 py-3">Return Date</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {contracts.map(contract => (
                            <tr key={contract.id} onClick={() => setSelectedContract(contract)} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">#{contract.id}</td>
                                <td className="px-6 py-4">{getEquipmentName(contract.equipmentId)}</td>
                                <td className="px-6 py-4">{new Date(contract.rentedOutDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4">{new Date(contract.expectedReturnDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[contract.status]}`}>
                                        {contract.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            {selectedContract && (
                <RentalContractDetail
                    contract={selectedContract}
                    equipment={equipment.find(e => e.id === selectedContract.equipmentId)}
                    workOrder={workOrders.find(w => w.id === selectedContract.workOrderId)}
                    onClose={() => setSelectedContract(null)}
                    onUpdate={handleUpdateContract}
                />
            )}

        </div>
    );
};

export default RentalContractsScreen;
