
import React, { useState } from 'react';
import { PMSchedule, Machine } from '../types';

interface PMScheduleFormProps {
    onCancel: () => void;
    onSubmit: (data: Omit<PMSchedule, 'id'>) => void;
    machines: Machine[];
}

const PMScheduleForm: React.FC<PMScheduleFormProps> = ({ onCancel, onSubmit, machines }) => {
    const [taskDescription, setTaskDescription] = useState('');
    const [machineId, setMachineId] = useState('');
    const [frequency, setFrequency] = useState<PMSchedule['frequency']>('Monthly');
    const [nextDueDate, setNextDueDate] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!taskDescription || !machineId || !nextDueDate) {
            alert("All fields are required.");
            return;
        }
        onSubmit({
            taskDescription,
            machineId,
            frequency,
            // Adjust for timezone offset to ensure correct date is stored
            nextDueDate: new Date(new Date(nextDueDate).getTime() + new Date(nextDueDate).getTimezoneOffset() * 60000).toISOString(),
        });
    };

    const inputBaseClasses = "w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm";

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 max-w-2xl mx-auto">
            <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-200">Create New PM Schedule</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="taskDescription" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Task Description</label>
                    <input type="text" id="taskDescription" value={taskDescription} onChange={e => setTaskDescription(e.target.value)} required className={inputBaseClasses} />
                </div>
                <div>
                    <label htmlFor="machineId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Machine</label>
                    <select id="machineId" value={machineId} onChange={e => setMachineId(e.target.value)} required className={inputBaseClasses}>
                        <option value="">Select a machine</option>
                        {machines.map(m => <option key={m.id} value={m.id}>{m.name} ({m.location})</option>)}
                    </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="frequency" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Frequency</label>
                        <select id="frequency" value={frequency} onChange={e => setFrequency(e.target.value as any)} className={inputBaseClasses}>
                            {['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annually'].map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="nextDueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Next Due Date</label>
                        <input type="date" id="nextDueDate" value={nextDueDate} onChange={e => setNextDueDate(e.target.value)} required className={inputBaseClasses} />
                    </div>
                </div>
                <div className="flex justify-end pt-4 space-x-2 border-t dark:border-gray-700 mt-6">
                    <button type="button" onClick={onCancel} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Create Schedule</button>
                </div>
            </form>
        </div>
    );
};

export default PMScheduleForm;
