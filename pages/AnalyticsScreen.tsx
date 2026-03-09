
import React, { useEffect, useState, useMemo } from 'react';
import { fetchWorkOrders, fetchMachines, fetchUsers } from '../services/mockApiService';
import { WorkOrder, Machine, ChartDataPoint, WorkOrderStatus, WorkOrderPriority, User } from '../types';
import { useLanguage } from '../context/LanguageContext';
import LineChart from '../components/charts/LineChart';
import BarChart from '../components/charts/BarChart';
import PieChart from '../components/charts/PieChart';

const COLORS = {
    STATUS: {
        [WorkOrderStatus.OPEN]: '#3b82f6',
        [WorkOrderStatus.IN_PROGRESS]: '#f59e0b',
        [WorkOrderStatus.ON_HOLD]: '#6b7280',
        [WorkOrderStatus.COMPLETED]: '#10b981',
        [WorkOrderStatus.CANCELLED]: '#ef4444',
    },
    PRIORITY: {
        [WorkOrderPriority.LOW]: '#10b981',
        [WorkOrderPriority.MEDIUM]: '#f59e0b',
        [WorkOrderPriority.HIGH]: '#ef4444',
        [WorkOrderPriority.URGENT]: '#dc2626',
    },
    MACHINE: ['#4f46e5', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']
};

const MaintenanceDashboard: React.FC = () => {
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [machines, setMachines] = useState<Machine[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    useEffect(() => {
        const loadData = async () => {
            try {
                const [woData, machineData, userData] = await Promise.all([
                    fetchWorkOrders(),
                    fetchMachines(),
                    fetchUsers(),
                ]);
                setWorkOrders(woData);
                setMachines(machineData);
                setUsers(userData);
            } catch (error) {
                console.error("Failed to fetch analytics data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);
    
    const workOrderTrendData: ChartDataPoint[] = useMemo(() => {
        const months: { [key: string]: number } = {};
        const monthLabels: string[] = [];
        
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const monthLabel = d.toLocaleString('default', { month: 'short' });
            months[monthKey] = 0;
            monthLabels.push(monthLabel);
        }
        
        workOrders.forEach(wo => {
            const d = new Date(wo.creationDate);
            const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            if (months.hasOwnProperty(monthKey)) {
                months[monthKey]++;
            }
        });

        return monthLabels.map((label, i) => {
             const key = Object.keys(months)[i];
             return { label, value: months[key] };
        });

    }, [workOrders]);

    const workOrdersByMachineData: ChartDataPoint[] = useMemo(() => {
        const counts: { [key: string]: number } = {};
        workOrders.forEach(wo => {
            counts[wo.machineId] = (counts[wo.machineId] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([machineId, count], i) => ({
                label: machines.find(m => m.id === machineId)?.name || 'Unknown',
                value: count,
                color: COLORS.MACHINE[i % COLORS.MACHINE.length]
            }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 10); // Show top 10

    }, [workOrders, machines]);
    
    const workOrdersByStatusData: ChartDataPoint[] = useMemo(() => {
        const counts = workOrders.reduce((acc, wo) => {
            acc[wo.status] = (acc[wo.status] || 0) + 1;
            return acc;
        }, {} as Record<WorkOrderStatus, number>);
        
        return Object.entries(counts).map(([status, value]) => ({
            label: status,
            value,
            color: COLORS.STATUS[status as WorkOrderStatus]
        }));
    }, [workOrders]);

    const workOrdersByPriorityData: ChartDataPoint[] = useMemo(() => {
         const counts = workOrders.reduce((acc, wo) => {
            acc[wo.priority] = (acc[wo.priority] || 0) + 1;
            return acc;
        }, {} as Record<WorkOrderPriority, number>);
        
        return Object.entries(counts).map(([priority, value]) => ({
            label: priority,
            value,
            color: COLORS.PRIORITY[priority as WorkOrderPriority]
        }));
    }, [workOrders]);
    
    const technicianHoursData: ChartDataPoint[] = useMemo(() => {
        const hours: { [key: string]: number } = {};
        workOrders.forEach(wo => {
            wo.timeEntries?.forEach(entry => {
                hours[entry.technicianId] = (hours[entry.technicianId] || 0) + entry.durationMinutes / 60;
            });
        });
        
        return Object.entries(hours)
            .map(([techId, totalHours], i) => ({
                label: users.find(u => u.id === techId)?.name || 'Unknown',
                value: Math.round(totalHours * 10) / 10, // round to 1 decimal place
                color: COLORS.MACHINE[i % COLORS.MACHINE.length]
            }))
            .sort((a,b) => b.value - a.value);

    }, [workOrders, users]);


    if (loading) {
        return <div className="dark:text-gray-300">Loading analytics...</div>;
    }

    return (
        <div>
            <h1 className="mb-6 text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">{t('maintenanceDashboard')}</h1>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">{t('workOrderTrends')}</h2>
                    <LineChart data={workOrderTrendData} />
                </div>
                 <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">{t('hoursLoggedByTechnician')}</h2>
                    <BarChart data={technicianHoursData} />
                </div>
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">{t('workOrdersByStatus')}</h2>
                    <PieChart data={workOrdersByStatusData} />
                </div>
                 <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">{t('workOrdersByPriority')}</h2>
                    <PieChart data={workOrdersByPriorityData} />
                </div>
                 <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800 lg:col-span-2">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">{t('workOrdersByMachine')}</h2>
                    <BarChart data={workOrdersByMachineData} />
                </div>
            </div>
        </div>
    );
};

export default MaintenanceDashboard;
