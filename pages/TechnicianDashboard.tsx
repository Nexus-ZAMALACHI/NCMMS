
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchWorkOrders, fetchPMSchedules, fetchMachines, fetchUsers, updateWorkOrder, updatePMSchedule as apiUpdatePMSchedule, fetchParts } from '../services/mockApiService';
import { WorkOrder, WorkOrderStatus, PMSchedule, Machine, User, Part } from '../types';
import { useLanguage } from '../context/LanguageContext';
// FIX: Add WrenchScrewdriverIcon and ClockIcon to imports.
import { PlusIcon, EyeIcon, WrenchScrewdriverIcon, ClockIcon } from '../components/icons';
import WorkOrderDetail from '../components/WorkOrderDetail';
import PMScheduleDetail from '../components/PMScheduleDetail';
import DashboardCard from '../components/DashboardCard';

const TechnicianDashboard: React.FC = () => {
    const { user } = useAuth();
    const { t } = useLanguage();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [assignedWOs, setAssignedWOs] = useState<WorkOrder[]>([]);
    const [upcomingPMs, setUpcomingPMs] = useState<PMSchedule[]>([]);
    const [allData, setAllData] = useState<{
        workOrders: WorkOrder[],
        machines: Machine[],
        schedules: PMSchedule[],
        users: User[],
        parts: Part[],
    }>({ workOrders: [], machines: [], schedules: [], users: [], parts: [] });

    const [selectedWO, setSelectedWO] = useState<WorkOrder | null>(null);
    const [selectedPM, setSelectedPM] = useState<PMSchedule | null>(null);

    useEffect(() => {
        const loadAllData = async () => {
            if (!user) return;
            setLoading(true);
            try {
                const [workOrders, machines, schedules, users, parts] = await Promise.all([
                    fetchWorkOrders(), fetchMachines(), fetchPMSchedules(), fetchUsers(), fetchParts()
                ]);
                
                // Set data for modals
                setAllData({ workOrders, machines, schedules, users, parts });
                
                // Filter assigned work orders
                const myWOs = workOrders.filter(wo =>
                    wo.assignedTechnicianId === user.id &&
                    (wo.status === WorkOrderStatus.OPEN || wo.status === WorkOrderStatus.IN_PROGRESS)
                ).sort((a,b) => new Date(a.creationDate).getTime() - new Date(b.creationDate).getTime());
                setAssignedWOs(myWOs);

                // Filter upcoming PMs based on machines the tech has worked on
                const myMachineIds = new Set(workOrders.filter(wo => wo.assignedTechnicianId === user.id).map(wo => wo.machineId));
                const myPMs = schedules.filter(pm => myMachineIds.has(pm.machineId) && new Date(pm.nextDueDate) > new Date())
                                      .sort((a, b) => new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime())
                                      .slice(0, 5); // Limit to next 5
                setUpcomingPMs(myPMs);

            } catch (error) {
                console.error("Failed to load technician dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        loadAllData();
    }, [user]);
    
    const hoursToday = useMemo(() => {
        if (!user) return 0;
        const today = new Date().toISOString().split('T')[0];
        return allData.workOrders
            .flatMap(wo => wo.timeEntries || [])
            .filter(entry => entry.technicianId === user.id && entry.date.startsWith(today))
            .reduce((acc, entry) => acc + entry.durationMinutes, 0) / 60;
    }, [allData.workOrders, user]);

    const handleUpdateWorkOrder = (updatedWO: WorkOrder) => {
        setAllData(prev => ({...prev, workOrders: prev.workOrders.map(wo => wo.id === updatedWO.id ? updatedWO : wo)}));
        setAssignedWOs(prev => prev.map(wo => wo.id === updatedWO.id ? updatedWO : wo));
        setSelectedWO(updatedWO);
    };

    const handleUpdatePMSchedule = (updatedSchedule: PMSchedule) => {
        setAllData(prev => ({...prev, schedules: prev.schedules.map(s => s.id === updatedSchedule.id ? updatedSchedule : s)}));
    };
    
    const handleCreateSubTask = (data: any) => {
        navigate('/work-orders/create', { state: { initialData: data }});
    };

    if (loading) return <div className="dark:text-gray-300">Loading your dashboard...</div>;

    return (
        <div>
            <h1 className="mb-2 text-xl font-bold text-gray-800 lg:text-2xl dark:text-gray-200">
                {t('technicianDashboard')}
            </h1>
            <p className="mb-6 text-base text-indigo-600 dark:text-indigo-400">{user?.name}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {/* FIX: Add missing icon props */}
                <DashboardCard title={t('myAssignedWorkOrders')} value={assignedWOs.length} icon={<WrenchScrewdriverIcon className="w-8 h-8"/>} color="blue" />
                <DashboardCard title={t('hoursToday')} value={`${hoursToday.toFixed(1)} hrs`} icon={<ClockIcon className="w-8 h-8"/>} color="green" />
            </div>

            {/* Quick Actions */}
            <div className="mb-8">
                <h2 className="text-base font-semibold text-gray-600 dark:text-gray-400 mb-2">{t('quickActions')}</h2>
                <div className="flex space-x-4">
                    <button onClick={() => navigate('/work-orders/create')} className="flex items-center px-6 py-3 font-medium text-white bg-indigo-600 rounded-lg shadow hover:bg-indigo-700">
                        <PlusIcon className="w-5 h-5 mr-2" /> Create New Work Order
                    </button>
                    <button onClick={() => navigate('/scan-asset')} className="flex items-center px-6 py-3 font-medium text-indigo-700 bg-indigo-100 rounded-lg shadow hover:bg-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300 dark:hover:bg-indigo-900">
                        <EyeIcon className="w-5 h-5 mr-2" /> Scan Asset
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {/* My Assigned Work Orders */}
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800 lg:col-span-2">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">{t('myAssignedWorkOrders')}</h2>
                    <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                        {assignedWOs.length > 0 ? assignedWOs.map(wo => (
                            <div key={wo.id} onClick={() => setSelectedWO(wo)} className="p-4 border rounded-lg cursor-pointer dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-bold text-gray-800 dark:text-gray-100">{wo.title}</p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">{allData.machines.find(m => m.id === wo.machineId)?.name || 'Unknown Machine'}</p>
                                    </div>
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${wo.priority === 'High' || wo.priority === 'Urgent' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>{wo.priority}</span>
                                </div>
                            </div>
                        )) : (
                            <p className="text-center text-gray-500 py-8">No active work orders assigned to you. Great job!</p>
                        )}
                    </div>
                </div>

                {/* Upcoming PM Tasks */}
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">{t('myUpcomingPmTasks')}</h2>
                    <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                        {upcomingPMs.length > 0 ? upcomingPMs.map(pm => (
                            <div key={pm.id} onClick={() => setSelectedPM(pm)} className="p-3 border-l-4 border-yellow-400 bg-yellow-50 rounded-r-lg cursor-pointer dark:bg-yellow-900/20 dark:border-yellow-500 hover:bg-yellow-100 dark:hover:bg-yellow-900/40">
                                <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">{pm.taskDescription}</p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">{allData.machines.find(m => m.id === pm.machineId)?.name}</p>
                                <p className="text-xs font-bold text-yellow-700 dark:text-yellow-300">Due: {new Date(pm.nextDueDate).toLocaleDateString()}</p>
                            </div>
                        )) : (
                             <p className="text-center text-gray-500 py-8">No upcoming PMs for your machines.</p>
                        )}
                    </div>
                </div>
            </div>

            {selectedWO && (
                <WorkOrderDetail 
                    workOrder={selectedWO} 
                    machines={allData.machines}
                    users={allData.users}
                    parts={allData.parts}
                    schedules={allData.schedules}
                    workOrders={allData.workOrders}
                    onClose={() => setSelectedWO(null)}
                    onUpdate={handleUpdateWorkOrder}
                    onUpdatePMSchedule={handleUpdatePMSchedule}
                    onCreateSubTask={handleCreateSubTask}
                />
            )}
            
            {selectedPM && (
                 <PMScheduleDetail 
                    schedule={selectedPM}
                    machineName={allData.machines.find(m => m.id === selectedPM.machineId)?.name || ''}
                    onClose={() => setSelectedPM(null)}
                    onUpdate={handleUpdatePMSchedule}
                />
            )}
        </div>
    );
};

export default TechnicianDashboard;
