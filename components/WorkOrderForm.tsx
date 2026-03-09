
import React, { useState } from 'react';
import { WorkOrder, Machine, User, WorkOrderPriority, WorkOrderStatus } from '../types';

interface WorkOrderFormProps {
    workOrder?: WorkOrder; // for editing
    initialValues?: Partial<WorkOrder>; // for creating with defaults
    isSubTask?: boolean; // if true, simplifies form for sub-task creation
    workOrders: WorkOrder[];
    machines: Machine[];
    technicians: User[];
    onCancel: () => void;
    onSubmit: (data: Omit<WorkOrder, 'id' | 'creationDate' | 'activityLog' | 'status'>) => void;
}

const WorkOrderForm: React.FC<WorkOrderFormProps> = ({ workOrder, initialValues, isSubTask, workOrders, machines, technicians, onCancel, onSubmit }) => {
    const [formData, setFormData] = useState({
        title: workOrder?.title || initialValues?.title || '',
        description: workOrder?.description || initialValues?.description || '',
        machineId: workOrder?.machineId || initialValues?.machineId || '',
        priority: workOrder?.priority || initialValues?.priority || WorkOrderPriority.MEDIUM,
        type: workOrder?.type || initialValues?.type || 'Corrective',
        assignedTechnicianId: workOrder?.assignedTechnicianId || initialValues?.assignedTechnicianId || '',
        dueDate: workOrder?.dueDate ? new Date(workOrder.dueDate).toISOString().split('T')[0] : (initialValues?.dueDate ? new Date(initialValues.dueDate).toISOString().split('T')[0] : ''),
        dependentWorkOrderId: workOrder?.dependentWorkOrderId || initialValues?.dependentWorkOrderId || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.title || !formData.machineId) {
            alert('Title and Machine are required.');
            return;
        }
        onSubmit(formData as any);
    };
    
    const potentialDependencies = workOrders.filter(
        wo => (wo.status === WorkOrderStatus.OPEN || wo.status === WorkOrderStatus.IN_PROGRESS) && wo.id !== workOrder?.id
    );
    
    const parentWorkOrder = isSubTask && formData.dependentWorkOrderId 
        ? workOrders.find(wo => wo.id === formData.dependentWorkOrderId) 
        : null;

    const inputBaseClasses = "w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm";

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-200">
                {workOrder ? 'Edit Work Order' : (isSubTask ? 'Create Sub-Task' : 'Create New Work Order')}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                {isSubTask && parentWorkOrder && (
                    <div className="p-3 mb-4 text-sm text-blue-800 bg-blue-100 rounded-md dark:bg-blue-900/50 dark:text-blue-200">
                        <strong>Parent Task:</strong> #{parentWorkOrder.id} - {parentWorkOrder.title}
                    </div>
                )}
                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
                    <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} required className={inputBaseClasses} />
                </div>
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                    <textarea name="description" id="description" value={formData.description} onChange={handleChange} rows={4} className={inputBaseClasses}></textarea>
                </div>
                <div>
                    <label htmlFor="machineId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Machine</label>
                    <select name="machineId" id="machineId" value={formData.machineId} onChange={handleChange} required className={inputBaseClasses}>
                        <option value="">Select a machine</option>
                        {machines.map(m => <option key={m.id} value={m.id}>{m.name} ({m.location}) - {m.status}</option>)}
                    </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Priority</label>
                        <select name="priority" id="priority" value={formData.priority} onChange={handleChange} className={inputBaseClasses}>
                            {Object.values(WorkOrderPriority).map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
                        <select name="type" id="type" value={formData.type} onChange={handleChange} className={inputBaseClasses}>
                            <option>Corrective</option>
                            <option>Preventive</option>
                            <option>Inspection</option>
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="assignedTechnicianId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Assign To</label>
                        <select name="assignedTechnicianId" id="assignedTechnicianId" value={formData.assignedTechnicianId} onChange={handleChange} className={inputBaseClasses}>
                            <option value="">Unassigned</option>
                            {technicians.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Due Date</label>
                        <input type="date" name="dueDate" id="dueDate" value={formData.dueDate} onChange={handleChange} className={inputBaseClasses} />
                    </div>
                </div>
                {!isSubTask && (
                     <div>
                        <label htmlFor="dependentWorkOrderId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Dependent On (Optional)</label>
                        <select name="dependentWorkOrderId" id="dependentWorkOrderId" value={formData.dependentWorkOrderId} onChange={handleChange} className={inputBaseClasses}>
                            <option value="">None</option>
                            {potentialDependencies.map(dep => (
                                <option key={dep.id} value={dep.id}>#{dep.id} - {dep.title}</option>
                            ))}
                        </select>
                    </div>
                )}
                <div className="flex justify-end pt-4 space-x-2 border-t dark:border-gray-700 mt-6">
                    <button type="button" onClick={onCancel} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">{workOrder ? 'Save Changes' : 'Create Work Order'}</button>
                </div>
            </form>
        </div>
    );
};

export default WorkOrderForm;
