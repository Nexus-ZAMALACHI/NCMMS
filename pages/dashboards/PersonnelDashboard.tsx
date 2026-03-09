
import React, { useEffect, useState, useMemo } from 'react';
import { fetchUsers, fetchWorkOrders } from '../../services/mockApiService';
import { User, WorkOrder, ChartDataPoint, UserRole, WorkOrderStatus } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import BarChart from '../../components/charts/BarChart';
import DashboardCard from '../../components/DashboardCard';
import { Link } from 'react-router-dom';
// FIX: Add icon imports
import { UsersIcon, ClockIcon, CheckCircleIcon, WrenchScrewdriverIcon } from '../../components/icons';

const PersonnelDashboard: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    useEffect(() => {
        const loadData = async () => {
            try {
                const [usersData, workOrdersData] = await Promise.all([
                    fetchUsers(),
                    fetchWorkOrders(),
                ]);
                setUsers(usersData);
                setWorkOrders(workOrdersData);
            } catch (error) {
                console.error("Failed to fetch personnel dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);
    
    const technicians = useMemo(() => users.filter(u => u.role === UserRole.TECHNICIAN), [users]);

    const personnelMetrics = useMemo(() => {
        const completedWOs = workOrders.filter(wo => wo.status === WorkOrderStatus.COMPLETED && wo.timeEntries && wo.timeEntries.length > 0);
        const totalHours = completedWOs.flatMap(wo => wo.timeEntries || []).reduce((acc, t) => acc + t.durationMinutes, 0) / 60;
        const avgCompletionTime = completedWOs.length > 0 ? totalHours / completedWOs.length : 0;
        const activeWOs = workOrders.filter(wo => wo.status === 'Open' || wo.status === 'In Progress').length;
        
        return {
            totalTechnicians: technicians.length,
            totalHoursLogged: totalHours.toFixed(1),
            avgCompletionTime: avgCompletionTime.toFixed(1),
            activeWOs,
        };
    }, [workOrders, technicians]);
    
    const hoursByTechnicianData: ChartDataPoint[] = useMemo(() => {
        const hours: { [key: string]: number } = {};
        workOrders.forEach(wo => {
            (wo.timeEntries || []).forEach(entry => {
                hours[entry.technicianId] = (hours[entry.technicianId] || 0) + (entry.durationMinutes / 60);
            });
        });
        return Object.entries(hours).map(([techId, totalHours]) => ({
            label: users.find(u => u.id === techId)?.name || 'Unknown',
            value: parseFloat(totalHours.toFixed(1)),
        })).sort((a,b) => b.value - a.value);
    }, [workOrders, users]);

    const assignedWOsByTechnicianData: ChartDataPoint[] = useMemo(() => {
        const assignments: { [key: string]: number } = {};
        workOrders.filter(wo => wo.status === 'Open' || wo.status === 'In Progress').forEach(wo => {
            if (wo.assignedTechnicianId) {
                 assignments[wo.assignedTechnicianId] = (assignments[wo.assignedTechnicianId] || 0) + 1;
            }
        });
        return technicians.map(tech => ({
            label: tech.name,
            value: assignments[tech.id] || 0
        }));
    }, [workOrders, technicians]);

    if (loading) return <div className="dark:text-gray-300">Loading personnel dashboard...</div>;

    return (
        <div>
             <div className="flex justify-between items-start">
                <h1 className="mb-6 text-xl font-bold text-gray-800 lg:text-2xl dark:text-gray-200">{t('personnelDashboard')}</h1>
                 <Link to="/administration/users" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">Manage Users</Link>
            </div>
            
            <div className="grid grid-cols-1 gap-6 mb-6 sm:grid-cols-2 lg:grid-cols-4">
                {/* FIX: Add missing icon props */}
                <DashboardCard title="Active Technicians" value={personnelMetrics.totalTechnicians} icon={<UsersIcon className="w-8 h-8" />} color="blue" />
                <DashboardCard title="Total Hours Logged" value={personnelMetrics.totalHoursLogged} icon={<ClockIcon className="w-8 h-8" />} />
                <DashboardCard title="Avg. WO Completion Time (hrs)" value={personnelMetrics.avgCompletionTime} icon={<CheckCircleIcon className="w-8 h-8" />} color="green" />
                <DashboardCard title="Total Active WOs" value={personnelMetrics.activeWOs} icon={<WrenchScrewdriverIcon className="w-8 h-8" />} color="yellow" />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Total Hours Logged by Technician</h2>
                    <BarChart data={hoursByTechnicianData} />
                </div>
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Currently Assigned Active WOs</h2>
                    <BarChart data={assignedWOsByTechnicianData} />
                </div>
            </div>
        </div>
    );
};

export default PersonnelDashboard;
