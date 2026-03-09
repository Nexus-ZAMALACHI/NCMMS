import React, { useState } from 'react';
import Modal from './Modal';
import { WorkOrder, User, WorkOrderStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface LogTimeModalProps {
    onClose: () => void;
    onSubmit: (data: { workOrderId: string, technicianId: string; durationMinutes: number; date: string; notes?: string; }) => void;
    workOrders: WorkOrder[];
    technicians: User[];
    preselectedWorkOrderId?: string;
}

const LogTimeModal: React.FC<LogTimeModalProps> = ({ onClose, onSubmit, workOrders, technicians, preselectedWorkOrderId }) => {
    const { user } = useAuth();
    const { t } = useLanguage();

    const [workOrderId, setWorkOrderId] = useState(preselectedWorkOrderId || '');
    const [duration, setDuration] = useState('');
    const [notes, setNotes] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const durationMinutes = parseInt(duration, 10);
        if (!workOrderId || !duration || durationMinutes <= 0) {
            alert("Please select a work order and enter a valid duration.");
            return;
        }

        onSubmit({
            workOrderId,
            technicianId: user!.id,
            durationMinutes,
            date: new Date(date).toISOString(),
            notes
        });
    };
    
    const inputClasses = "w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white";
    const activeWorkOrders = workOrders.filter(wo => wo.assignedTechnicianId === user?.id && (wo.status === WorkOrderStatus.OPEN || wo.status === WorkOrderStatus.IN_PROGRESS));

    return (
        <Modal isOpen={true} onClose={onClose} title={t('logTime')} size="md">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="workOrderId" className="block text-sm font-medium">Work Order</label>
                    <select
                        id="workOrderId"
                        value={workOrderId}
                        onChange={(e) => setWorkOrderId(e.target.value)}
                        required
                        disabled={!!preselectedWorkOrderId}
                        className={`${inputClasses} disabled:bg-gray-100 dark:disabled:bg-gray-800`}
                    >
                        <option value="">Select a work order</option>
                        {activeWorkOrders.map(wo => (
                            <option key={wo.id} value={wo.id}>#{wo.id} - {wo.title}</option>
                        ))}
                    </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="date" className="block text-sm font-medium">Date</label>
                        <input type="date" id="date" value={date} onChange={(e) => setDate(e.target.value)} required className={inputClasses} />
                    </div>
                    <div>
                        <label htmlFor="duration" className="block text-sm font-medium">Duration (minutes)</label>
                        <input type="number" id="duration" value={duration} onChange={(e) => setDuration(e.target.value)} required min="1" className={inputClasses} />
                    </div>
                </div>
                <div>
                    <label htmlFor="notes" className="block text-sm font-medium">Notes (Optional)</label>
                    <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className={inputClasses}></textarea>
                </div>

                <div className="flex justify-end pt-4 space-x-2 border-t dark:border-gray-700">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Save Entry</button>
                </div>
            </form>
        </Modal>
    );
};

export default LogTimeModal;