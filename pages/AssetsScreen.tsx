
import React, { useEffect, useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchMachines, fetchWorkOrders, updateMachine, fetchParts, fetchPurchaseOrders } from '../services/mockApiService';
import { Machine, MachineStatus, WorkOrder, Part, PurchaseOrder } from '../types';
import AssetDetail from '../components/AssetDetail';
import { PlusIcon } from '../components/icons';

const statusIndicatorColors: Record<MachineStatus, { bg: string; dot: string }> = {
    [MachineStatus.OPERATIONAL]: { bg: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300', dot: 'bg-green-500' },
    [MachineStatus.UNDER_MAINTENANCE]: { bg: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300', dot: 'bg-yellow-500' },
    [MachineStatus.OUT_OF_SERVICE]: { bg: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300', dot: 'bg-red-500' },
};

const AssetsScreen: React.FC = () => {
    const [machines, setMachines] = useState<Machine[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [parts, setParts] = useState<Part[]>([]);
    const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedAsset, setSelectedAsset] = useState<Machine | null>(null);
    const [filter, setFilter] = useState('');
    
    const location = useLocation();
    const initialFilters = location.state?.filters;

    useEffect(() => {
        const loadData = async () => {
            try {
                const [machinesData, workOrdersData, partsData, poData] = await Promise.all([
                    fetchMachines(),
                    fetchWorkOrders(),
                    fetchParts(),
                    fetchPurchaseOrders()
                ]);
                setMachines(machinesData);
                setWorkOrders(workOrdersData);
                setParts(partsData);
                setPurchaseOrders(poData);
            } catch (error) {
                console.error("Failed to fetch assets", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const handleUpdateAsset = async (updatedAsset: Machine) => {
        const result = await updateMachine(updatedAsset);
        setMachines(machines.map(m => m.id === result.id ? result : m));
        setSelectedAsset(result);
    };

    const filteredMachines = useMemo(() => {
        let filtered = machines.filter(machine =>
            machine.name.toLowerCase().includes(filter.toLowerCase()) ||
            machine.location.toLowerCase().includes(filter.toLowerCase()) ||
            machine.serialNumber.toLowerCase().includes(filter.toLowerCase())
        );

        if (initialFilters?.machineStatus) {
            filtered = filtered.filter(machine => initialFilters.machineStatus.includes(machine.status));
        }

        if (initialFilters?.machineId) {
            filtered = filtered.filter(machine => machine.id === initialFilters.machineId);
        }

        return filtered;
    }, [machines, filter, initialFilters]);
    
     const statusColors: { [key in MachineStatus]: string } = {
        [MachineStatus.OPERATIONAL]: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        [MachineStatus.UNDER_MAINTENANCE]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        [MachineStatus.OUT_OF_SERVICE]: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };


    if (loading) return <div className="dark:text-gray-300">Loading assets...</div>;

    return (
        <div>
             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h1 className="text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">Asset Management</h1>
                 <div className="flex items-center mt-4 sm:mt-0">
                    <input
                        type="text"
                        placeholder="Search assets..."
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 text-sm border rounded-md bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                    <button className="flex items-center ml-4 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                        <PlusIcon className="mr-2" />
                        New Asset
                    </button>
                 </div>
            </div>

            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Location</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3">Serial Number</th>
                            <th scope="col" className="px-6 py-3">Manufacturer</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredMachines.map(machine => (
                            <tr key={machine.id} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer" onClick={() => setSelectedAsset(machine)}>
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{machine.name}</td>
                                <td className="px-6 py-4">{machine.location}</td>
                                <td className="px-6 py-4">
                                     <div className="flex items-center">
                                        <div className={`h-2.5 w-2.5 rounded-full mr-2 ${statusIndicatorColors[machine.status].dot}`}></div>
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusIndicatorColors[machine.status].bg}`}>
                                            {machine.status}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">{machine.serialNumber}</td>
                                <td className="px-6 py-4">{machine.manufacturer}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {selectedAsset && (
                <AssetDetail
                    asset={selectedAsset}
                    workOrders={workOrders}
                    allMachines={machines}
                    allParts={parts}
                    allPurchaseOrders={purchaseOrders}
                    onClose={() => setSelectedAsset(null)}
                    onUpdate={handleUpdateAsset}
                />
            )}
        </div>
    );
};

export default AssetsScreen;
