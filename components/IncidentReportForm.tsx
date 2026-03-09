
import React, { useState } from 'react';
import { IncidentReport, User, IncidentStatus } from '../types';
import { useAuth } from '../context/AuthContext';

interface IncidentReportFormProps {
    users: User[];
    onCancel: () => void;
    onSubmit: (data: Omit<IncidentReport, 'id'>) => void;
}

const IncidentReportForm: React.FC<IncidentReportFormProps> = ({ users, onCancel, onSubmit }) => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        reportDate: new Date().toISOString().split('T')[0],
        incidentTime: new Date().toTimeString().substring(0, 5),
        location: '',
        description: '',
        involvedPersonnel: [] as string[],
        witnesses: '',
        severity: 'Low' as 'Low' | 'Medium' | 'High',
        correctiveActions: '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleMultiSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedOptions = Array.from(e.target.selectedOptions, (option: HTMLOptionElement) => option.value);
        setFormData(prev => ({ ...prev, involvedPersonnel: selectedOptions }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            alert("You must be logged in to submit a report.");
            return;
        }
        onSubmit({
            ...formData,
            submitterId: user.id,
            status: IncidentStatus.OPEN,
        });
    };

    const inputBaseClasses = "w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm";

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 max-w-3xl mx-auto">
            <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-200">New Incident Report</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="reportDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Report Date</label>
                        <input type="date" name="reportDate" value={formData.reportDate} onChange={handleChange} required className={inputBaseClasses} />
                    </div>
                     <div>
                        <label htmlFor="incidentTime" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Time of Incident</label>
                        <input type="time" name="incidentTime" value={formData.incidentTime} onChange={handleChange} required className={inputBaseClasses} />
                    </div>
                     <div>
                        <label htmlFor="severity" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Severity</label>
                        <select name="severity" value={formData.severity} onChange={handleChange} required className={inputBaseClasses}>
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>
                    </div>
                </div>
                 <div>
                    <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Location of Incident</label>
                    <input type="text" name="location" value={formData.location} onChange={handleChange} required className={inputBaseClasses} />
                </div>
                 <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                    <textarea name="description" value={formData.description} onChange={handleChange} required rows={4} className={inputBaseClasses}></textarea>
                </div>
                 <div>
                    <label htmlFor="correctiveActions" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Immediate Corrective Actions Taken</label>
                    <textarea name="correctiveActions" value={formData.correctiveActions} onChange={handleChange} rows={3} className={inputBaseClasses}></textarea>
                </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="involvedPersonnel" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Involved Personnel</label>
                        <select name="involvedPersonnel" multiple value={formData.involvedPersonnel} onChange={handleMultiSelectChange} className={`${inputBaseClasses} h-24`}>
                            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="witnesses" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Witnesses</label>
                        <input type="text" name="witnesses" value={formData.witnesses} onChange={handleChange} className={inputBaseClasses} placeholder="Enter names, comma separated"/>
                    </div>
                </div>

                <div className="flex justify-end pt-4 space-x-2 border-t dark:border-gray-700 mt-6">
                    <button type="button" onClick={onCancel} className="px-4 py-2 text-sm bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-gray-200">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm text-white bg-red-600 rounded-md hover:bg-red-700">Submit Report</button>
                </div>
            </form>
        </div>
    );
};

export default IncidentReportForm;
