import React, { useState, useMemo } from 'react';
import Modal from './Modal';
import { CheckCircleIcon } from './icons';

interface PMCompletionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

const PMCompletionModal: React.FC<PMCompletionModalProps> = ({ isOpen, onClose, onConfirm }) => {
    const [checklist, setChecklist] = useState({
        tasksComplete: false,
        logsComplete: false,
        areaClean: false,
        updateSchedule: false,
    });

    const handleCheckboxChange = (key: keyof typeof checklist) => {
        setChecklist(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const allChecked = useMemo(() => Object.values(checklist).every(Boolean), [checklist]);
    
    const checklistItems = [
        { key: 'tasksComplete', label: 'All tasks in the work order are complete.' },
        { key: 'logsComplete', label: 'All necessary parts and labor have been logged.' },
        { key: 'areaClean', label: 'The work area is clean and safe.' },
        { key: 'updateSchedule', label: 'Acknowledge the PM Schedule will be updated to the next due date.' },
    ];

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Confirm PM Completion">
            <div className="space-y-4">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    This work order is part of a Preventive Maintenance schedule. Please confirm the following before marking as complete:
                </p>
                
                <div className="space-y-3">
                    {checklistItems.map(item => (
                         <label key={item.key} className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700">
                            <input
                                type="checkbox"
                                checked={checklist[item.key as keyof typeof checklist]}
                                onChange={() => handleCheckboxChange(item.key as keyof typeof checklist)}
                                className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className="ml-3 text-sm text-gray-800 dark:text-gray-200">{item.label}</span>
                        </label>
                    ))}
                </div>

                <div className="flex justify-end pt-4 space-x-2 border-t dark:border-gray-700 mt-6">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">
                        Cancel
                    </button>
                    <button 
                        type="button" 
                        onClick={onConfirm} 
                        disabled={!allChecked}
                        className="flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed"
                    >
                        <CheckCircleIcon className="w-5 h-5 mr-2" />
                        Confirm & Complete
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default PMCompletionModal;
