
import React, { useState, useEffect, useMemo } from 'react';
import { RentalEquipment, RentalEquipmentStatus, WorkOrder, CostCenter, RentalContract, Machine } from '../types';
import { fetchRentalEquipment, fetchWorkOrders, fetchCostCenters, createRentalContract, updateRentalEquipment, fetchMachines } from '../services/mockApiService';
import { PlusIcon, CubeIcon } from '../components/icons';
import RentalEquipmentDetail from '../components/RentalEquipmentDetail';
import { useNavigate } from 'react-router-dom';

const RentalEquipmentScreen: React.FC = () => {
    const [equipment, setEquipment] = useState<RentalEquipment[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [machines, setMachines] = useState<Machine[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedEquipment, setSelectedEquipment] = useState<RentalEquipment | null>(null);
    const [filter, setFilter] = useState('');
    const navigate = useNavigate();

    const loadData = async () => {
        try {
            setLoading(true);
            const [data, woData, ccData, machineData] = await Promise.all([
                fetchRentalEquipment(),
                fetchWorkOrders(),
                fetchCostCenters(),
                fetchMachines(),
            ]);
            setEquipment(data);
            setWorkOrders(woData);
            setCostCenters(ccData);
            setMachines(machineData);
        } catch (error) {
            console.error("Failed to fetch rental equipment data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredEquipment = useMemo(() => {
        return equipment.filter(e => 
            e.name.toLowerCase().includes(filter.toLowerCase()) ||
            e.serialNumber.toLowerCase().includes(filter.toLowerCase()) ||
            e.category.toLowerCase().includes(filter.toLowerCase())
        );
    }, [equipment, filter]);

    const statusColors: { [key in RentalEquipmentStatus]: { bg: string, dot: string } } = {
        [RentalEquipmentStatus.AVAILABLE]: { bg: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300', dot: 'bg-green-500' },
        [RentalEquipmentStatus.RENTED]: { bg: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300', dot: 'bg-blue-500' },
        [RentalEquipmentStatus.UNDER_MAINTENANCE]: { bg: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300', dot: 'bg-yellow-500' },
        [RentalEquipmentStatus.OUT_OF_SERVICE]: { bg: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300', dot: 'bg-red-500' },
    };

    if (loading) return <div className="dark:text-gray-300">Loading rental equipment...</div>;

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <CubeIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                    Rental Equipment List
                </h1>
                <div className="flex items-center mt-4 sm:mt-0">
                    <input
                        type="text"
                        placeholder="Search equipment..."
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 text-sm border rounded-md bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                    <button onClick={() => navigate('/rental/contracts/create')} className="flex items-center ml-4 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                        <PlusIcon className="mr-2" />
                        New Contract
                    </button>
                 </div>
            </div>
            
            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Category</th>
                            <th scope="col" className="px-6 py-3">Serial Number</th>
                            <th scope="col" className="px-6 py-3">Daily Rate</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredEquipment.map(item => (
                            <tr key={item.id} onClick={() => setSelectedEquipment(item)} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{item.name}</td>
                                <td className="px-6 py-4">{item.category}</td>
                                <td className="px-6 py-4 font-mono text-xs">{item.serialNumber}</td>
                                <td className="px-6 py-4">${item.dailyRate.toFixed(2)}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center">
                                        <div className={`h-2.5 w-2.5 rounded-full mr-2 ${statusColors[item.status].dot}`}></div>
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[item.status].bg}`}>
                                            {item.status}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {selectedEquipment && (
                <RentalEquipmentDetail
                    equipment={selectedEquipment}
                    machines={machines}
                    workOrders={workOrders}
                    onClose={() => setSelectedEquipment(null)}
                    onCreateContract={() => {
                        navigate('/rental/contracts/create', { state: { preselectedEquipmentId: selectedEquipment.id } });
                        setSelectedEquipment(null);
                    }}
                />
            )}
        </div>
    );
};

export default RentalEquipmentScreen;
