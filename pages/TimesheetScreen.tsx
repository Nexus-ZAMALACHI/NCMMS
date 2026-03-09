
import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchWorkOrders, addTimeEntryToWorkOrder, fetchUsers } from '../services/mockApiService';
import { WorkOrder, TimeEntry, User, UserRole, WorkOrderStatus } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { ClockIcon, PlusIcon } from '../components/icons';
import DashboardCard from '../components/DashboardCard';
import LogTimeModal from '../components/LogTimeModal';

// Date helpers
const getStartOfWeek = (date: Date): Date => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(d.setDate(diff));
};

const addDays = (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const TimesheetScreen: React.FC = () => {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [isLogTimeModalOpen, setIsLogTimeModalOpen] = useState(false);
    
    const [currentDate, setCurrentDate] = useState(new Date());
    const startOfWeek = getStartOfWeek(currentDate);

    useEffect(() => {
        const loadData = async () => {
            if (!user) return;
            setLoading(true);
            try {
                const [woData, usersData] = await Promise.all([fetchWorkOrders(), fetchUsers()]);
                setWorkOrders(woData);
                setUsers(usersData);
            } catch (error) {
                console.error("Failed to load data for timesheet", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [user]);

    const myTimeEntries = useMemo(() => {
        if (!user) return [];
        return workOrders.flatMap(wo => (wo.timeEntries || []).map(t => ({ ...t, workOrderId: wo.id, workOrderTitle: wo.title })))
                         .filter(t => t.technicianId === user.id);
    }, [workOrders, user]);

    const currentWeekEntries = useMemo(() => {
        const endOfWeek = addDays(startOfWeek, 7);
        return myTimeEntries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entryDate >= startOfWeek && entryDate < endOfWeek;
        });
    }, [myTimeEntries, startOfWeek]);

    const weeklyTotalHours = useMemo(() => {
        return currentWeekEntries.reduce((acc, entry) => acc + entry.durationMinutes, 0) / 60;
    }, [currentWeekEntries]);

    const entriesByDay = useMemo(() => {
        const grouped: { [key: string]: typeof currentWeekEntries } = {};
        currentWeekEntries.forEach(entry => {
            const day = new Date(entry.date).toISOString().split('T')[0];
            if (!grouped[day]) {
                grouped[day] = [];
            }
            grouped[day].push(entry);
        });
        return Object.entries(grouped).sort(([dateA], [dateB]) => new Date(dateA).getTime() - new Date(dateB).getTime());
    }, [currentWeekEntries]);
    
    const handleLogTime = async (data: { workOrderId: string; technicianId: string; durationMinutes: number; date: string; notes?: string; }) => {
        const updatedWorkOrder = await addTimeEntryToWorkOrder(data.workOrderId, data);
        setWorkOrders(prev => prev.map(wo => wo.id === updatedWorkOrder.id ? updatedWorkOrder : wo));
        setIsLogTimeModalOpen(false);
    };

    if (loading) return <div className="dark:text-gray-300">Loading your timesheet...</div>;

    const weekDays = Array.from({ length: 7 }).map((_, i) => addDays(startOfWeek, i));
    const activeWorkOrders = workOrders.filter(wo => wo.assignedTechnicianId === user?.id && (wo.status === WorkOrderStatus.OPEN || wo.status === WorkOrderStatus.IN_PROGRESS));

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                 <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <ClockIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400"/>
                    {t('myTimesheet')}
                </h1>
                 <button onClick={() => setIsLogTimeModalOpen(true)} className="flex items-center mt-4 sm:mt-0 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                    <PlusIcon className="mr-2" />
                    {t('logTime')}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Summary Card */}
                <div className="md:col-span-1">
                    <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                        <h2 className="text-base font-semibold text-gray-600 dark:text-gray-400">{t('weeklySummary')}</h2>
                        <div className="flex items-center justify-center space-x-4 my-4">
                            <button onClick={() => setCurrentDate(addDays(currentDate, -7))}>&lt; Prev</button>
                            <span className="font-semibold text-center">Week of<br/>{startOfWeek.toLocaleDateString()}</span>
                            <button onClick={() => setCurrentDate(addDays(currentDate, 7))}>Next &gt;</button>
                        </div>
                        {/* FIX: Add missing icon prop */}
                        <DashboardCard title={t('totalHoursThisWeek')} value={`${weeklyTotalHours.toFixed(1)} hrs`} icon={<ClockIcon className="w-8 h-8" />} color="blue" />
                    </div>
                </div>

                {/* Daily Entries */}
                <div className="md:col-span-3">
                    <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800 space-y-6">
                        {entriesByDay.length > 0 ? entriesByDay.map(([day, entries]) => (
                            <div key={day}>
                                <h3 className="font-bold text-gray-800 dark:text-gray-200 border-b dark:border-gray-700 pb-1 mb-2">
                                    {new Date(day).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                                </h3>
                                <ul className="space-y-2">
                                    {entries.map(entry => (
                                        <li key={entry.id} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md flex justify-between items-start">
                                            <div>
                                                <p className="font-semibold text-sm">#{entry.workOrderId} - {entry.workOrderTitle}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 italic">{entry.notes || 'No notes'}</p>
                                            </div>
                                            <span className="font-bold text-sm text-indigo-600 dark:text-indigo-400 whitespace-nowrap ml-4">{entry.durationMinutes} min</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )) : (
                            <div className="text-center text-gray-500 py-16">No time logged for this week.</div>
                        )}
                    </div>
                </div>
            </div>

            {isLogTimeModalOpen && (
                <LogTimeModal
                    onClose={() => setIsLogTimeModalOpen(false)}
                    onSubmit={handleLogTime}
                    workOrders={activeWorkOrders}
                    technicians={users.filter(u => u.role === UserRole.TECHNICIAN)}
                />
            )}
        </div>
    );
};

export default TimesheetScreen;
