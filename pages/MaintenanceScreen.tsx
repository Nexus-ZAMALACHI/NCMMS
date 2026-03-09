
import React, { useEffect, useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchWorkOrders, fetchMachines, fetchUsers, updateWorkOrder, fetchParts, fetchPMSchedules, updatePMSchedule as apiUpdatePMSchedule } from '../services/mockApiService';
import { WorkOrder, Machine, User, WorkOrderStatus, UserRole, Part, PMSchedule, MachineStatus } from '../types';
import { PlusIcon, WrenchScrewdriverIcon } from '../components/icons';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

const MaintenanceScreen: React.FC = () => {
    const { user } = useAuth();
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [machines, setMachines] = useState<Machine[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [parts, setParts] = useState<Part[]>([]);
    const [schedules, setSchedules] = useState<PMSchedule[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [showAll, setShowAll] = useState(user?.role !== UserRole.TECHNICIAN);
    
    const { t } = useLanguage();
    const location = useLocation();
    const navigate = useNavigate();
    const initialFilters = location.state?.filters;

    useEffect(() => {
        const loadData = async () => {
            try {
                const [woData, machineData, userData, partsData, scheduleData] = await Promise.all([
                    fetchWorkOrders(),
                    fetchMachines(),
                    fetchUsers(),
                    fetchParts(),
                    fetchPMSchedules(),
                ]);
                setWorkOrders(woData);
                setMachines(machineData);
                setUsers(userData);
                setParts(partsData);
                setSchedules(scheduleData);
            } catch (error) {
                console.error("Failed to fetch maintenance data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [location.key]); // Reload on location change if needed
    
    const getMachine = (id: string) => machines.find(m => m.id === id);
    const getTechnicianName = (id?: string) => users.find(u => u.id === id)?.name || 'Unassigned';

    const filteredWorkOrders = useMemo(() => {
        let filtered = workOrders;

        if (!showAll && user?.role === UserRole.TECHNICIAN) {
            filtered = filtered.filter(wo => wo.assignedTechnicianId === user.id);
        }

        if (filter) {
            filtered = filtered.filter(wo => 
                wo.title.toLowerCase().includes(filter.toLowerCase()) || 
                wo.id.toLowerCase().includes(filter.toLowerCase())
            );
        }
        

        if (initialFilters?.status) {
            filtered = filtered.filter(wo => initialFilters.status.includes(wo.status));
        }
        if (initialFilters?.overdue) {
            filtered = filtered.filter(wo => wo.dueDate && new Date(wo.dueDate) < new Date() && wo.status !== WorkOrderStatus.COMPLETED);
        }

        return filtered;
    }, [workOrders, filter, initialFilters, showAll, user]);

    const statusColors: { [key in WorkOrderStatus]: string } = {
        [WorkOrderStatus.OPEN]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        [WorkOrderStatus.IN_PROGRESS]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        [WorkOrderStatus.ON_HOLD]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        [WorkOrderStatus.COMPLETED]: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        [WorkOrderStatus.CANCELLED]: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };
    
    const machineStatusDot: Record<MachineStatus, string> = {
        [MachineStatus.OPERATIONAL]: 'bg-green-500',
        [MachineStatus.UNDER_MAINTENANCE]: 'bg-yellow-500',
        [MachineStatus.OUT_OF_SERVICE]: 'bg-red-500',
    };

    if (loading) return <div className="dark:text-gray-300">Loading work orders...</div>;

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <WrenchScrewdriverIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                    {t('workOrders')}
                </h1>
                <div className="flex items-center mt-4 sm:mt-0 space-x-4">
                    {user?.role === UserRole.TECHNICIAN && (
                        <label className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                            <input type="checkbox" checked={showAll} onChange={() => setShowAll(!showAll)} className="mr-2 h-4 w-4 rounded text-indigo-600"/>
                            Show All
                        </label>
                    )}
                    <input
                        type="text"
                        placeholder="Search by title or ID..."
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 text-sm border rounded-md bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                    <button onClick={() => navigate('/work-orders/create')} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                        <PlusIcon className="mr-2" />
                        New
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">ID</th>
                            <th scope="col" className="px-6 py-3">Title</th>
                            <th scope="col" className="px-6 py-3">Machine</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3">Priority</th>
                            <th scope="col" className="px-6 py-3">Assigned To</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredWorkOrders.map(wo => {
                            const machine = getMachine(wo.machineId);
                            return (
                                <tr key={wo.id} onClick={() => navigate(`/work-orders/${wo.id}`)} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">#{wo.id}</td>
                                    <td className="px-6 py-4">{wo.title}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            {machine && <div className={`h-2.5 w-2.5 rounded-full mr-2 flex-shrink-0 ${machineStatusDot[machine.status]}`} title={machine.status}></div>}
                                            <span>{machine?.name || 'Unknown'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4"><span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[wo.status]}`}>{wo.status}</span></td>
                                    <td className="px-6 py-4">{wo.priority}</td>
                                    <td className="px-6 py-4">{getTechnicianName(wo.assignedTechnicianId)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MaintenanceScreen;
