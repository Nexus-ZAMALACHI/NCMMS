
import React, { useEffect, useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { fetchPMSchedules, fetchMachines } from '../services/mockApiService';
import { PMSchedule, Machine, MachineStatus } from '../types';
import { PlusIcon, CalendarIcon } from '../components/icons';
import PMScheduleDetail from '../components/PMScheduleDetail';

const PMSchedulesScreen: React.FC = () => {
    const [schedules, setSchedules] = useState<PMSchedule[]>([]);
    const [machines, setMachines] = useState<Machine[]>([]);
    const [selectedSchedule, setSelectedSchedule] = useState<PMSchedule | null>(null);
    const [loading, setLoading] = useState(true);

    const location = useLocation();
    const navigate = useNavigate();
    const initialFilters = location.state?.filters;

    useEffect(() => {
        const loadData = async () => {
            try {
                const [scheduleData, machineData] = await Promise.all([
                    fetchPMSchedules(),
                    fetchMachines(),
                ]);
                setSchedules(scheduleData.sort((a,b) => new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime()));
                setMachines(machineData);
            } catch (error) {
                console.error("Failed to fetch PM schedule data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [location.key]);
    
    const getMachine = (id: string) => machines.find(m => m.id === id);

    const filteredSchedules = useMemo(() => {
        if (!initialFilters) return schedules;
        
        return schedules.filter(schedule => {
            if (initialFilters.due && new Date(schedule.nextDueDate) > new Date()) {
                return false;
            }
            return true;
        });

    }, [schedules, initialFilters]);
    
    const machineStatusDot: Record<MachineStatus, string> = {
        [MachineStatus.OPERATIONAL]: 'bg-green-500',
        [MachineStatus.UNDER_MAINTENANCE]: 'bg-yellow-500',
        [MachineStatus.OUT_OF_SERVICE]: 'bg-red-500',
    };

    if (loading) return <div className="dark:text-gray-300">Loading PM Schedules...</div>;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <CalendarIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                    Preventive Maintenance Schedules
                </h1>
                <button 
                    onClick={() => navigate('/pm-schedules/create')}
                    className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
                >
                    <PlusIcon className="mr-2" />
                    New Schedule
                </button>
            </div>
            
            <div className="overflow-x-auto bg-white rounded-lg shadow dark:bg-gray-800">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Task Description</th>
                            <th scope="col" className="px-6 py-3">Machine</th>
                            <th scope="col" className="px-6 py-3">Frequency</th>
                            <th scope="col" className="px-6 py-3">Next Due Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSchedules.map(schedule => {
                            const machine = getMachine(schedule.machineId);
                            return (
                                <tr 
                                    key={schedule.id}
                                    onClick={() => setSelectedSchedule(schedule)}
                                    className={`border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${new Date(schedule.nextDueDate) < new Date() ? 'bg-yellow-50 dark:bg-yellow-900/20' : ''}`}
                                >
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{schedule.taskDescription}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            {machine && <div className={`h-2.5 w-2.5 rounded-full mr-2 flex-shrink-0 ${machineStatusDot[machine.status]}`} title={machine.status}></div>}
                                            <span>{machine?.name || 'Unknown'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">{schedule.frequency}</td>
                                    <td className="px-6 py-4 font-semibold">{new Date(schedule.nextDueDate).toLocaleDateString()}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {selectedSchedule && (
                <PMScheduleDetail
                    schedule={selectedSchedule}
                    machineName={getMachine(selectedSchedule.machineId)?.name || 'Unknown'}
                    onClose={() => setSelectedSchedule(null)}
                    onUpdate={(updatedSchedule) => {
                        setSchedules(schedules.map(s => s.id === updatedSchedule.id ? updatedSchedule : s));
                        setSelectedSchedule(updatedSchedule);
                    }}
                />
            )}
        </div>
    );
};

export default PMSchedulesScreen;
