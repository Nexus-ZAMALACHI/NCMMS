import React from 'react';
import { PMSchedule, WorkOrderPriority } from '../types';
import Modal from './Modal';
import { createWorkOrder, updatePMSchedule } from '../services/mockApiService';

interface PMScheduleDetailProps {
    schedule: PMSchedule;
    machineName: string;
    onClose: () => void;
    onUpdate: (schedule: PMSchedule) => void;
}

const PMScheduleDetail: React.FC<PMScheduleDetailProps> = ({ schedule, machineName, onClose, onUpdate }) => {

    const handleGenerateWO = async () => {
        const newWorkOrder = await createWorkOrder({
            title: schedule.taskDescription,
            description: `Generated from PM Schedule for ${machineName}.`,
            machineId: schedule.machineId,
            priority: WorkOrderPriority.MEDIUM,
            type: 'Preventive',
            pmScheduleId: schedule.id,
        });
        
        const newDueDate = new Date(schedule.nextDueDate);
        switch (schedule.frequency) {
            case 'Daily': newDueDate.setDate(newDueDate.getDate() + 1); break;
            case 'Weekly': newDueDate.setDate(newDueDate.getDate() + 7); break;
            case 'Monthly': newDueDate.setMonth(newDueDate.getMonth() + 1); break;
            case 'Quarterly': newDueDate.setMonth(newDueDate.getMonth() + 3); break;
            case 'Annually': newDueDate.setFullYear(newDueDate.getFullYear() + 1); break;
        }

        const updatedSchedule: PMSchedule = {
            ...schedule,
            nextDueDate: newDueDate.toISOString(),
            completionHistory: [
                ...(schedule.completionHistory || []),
                {
                    date: new Date().toISOString(),
                    technicianId: '1', // Mock current user
                    workOrderId: newWorkOrder.id
                }
            ]
        };
        
        await updatePMSchedule(updatedSchedule);
        onUpdate(updatedSchedule);
        alert(`Work Order #${newWorkOrder.id} created successfully.`);
        onClose();
    };

    const isOverdue = new Date(schedule.nextDueDate) < new Date();

    return (
        <Modal isOpen={true} onClose={onClose} title="PM Schedule Details" size="lg">
            <div className="text-sm text-gray-700 dark:text-gray-300">
                <h3 className="text-base sm:text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">{schedule.taskDescription}</h3>
                
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                     <div>
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Machine</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{machineName}</dd>
                    </div>
                     <div>
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Frequency</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{schedule.frequency}</dd>
                    </div>
                    <div className="col-span-2">
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Next Due Date</dt>
                        <dd className={`mt-1 font-semibold ${isOverdue ? 'text-red-500' : 'text-gray-900 dark:text-gray-100'}`}>
                            {new Date(schedule.nextDueDate).toLocaleDateString()}
                            {isOverdue && ' (Overdue)'}
                        </dd>
                    </div>
                </div>

                <div className="mt-6">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200">Completion History</h4>
                    {(schedule.completionHistory && schedule.completionHistory.length > 0) ? (
                        <ul className="mt-2 space-y-1 list-disc list-inside">
                           {schedule.completionHistory.slice().reverse().map((item, index) => (
                               <li key={index}>
                                   Completed on {new Date(item.date).toLocaleDateString()} (WO: {item.workOrderId})
                               </li>
                           ))}
                        </ul>
                    ) : (
                        <p className="mt-2 text-gray-500 dark:text-gray-400">
                            No completion history available.
                        </p>
                    )}
                </div>
            </div>

            <div className="flex justify-end pt-6 mt-6 border-t border-gray-200 dark:border-gray-700 space-x-2">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
                <button type="button" onClick={handleGenerateWO} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                    Generate Work Order
                </button>
            </div>
        </Modal>
    );
};

export default PMScheduleDetail;