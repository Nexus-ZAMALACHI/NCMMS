import React from 'react';
import { Part, Machine } from '../types';
import Modal from './Modal';

interface PartDetailProps {
    part: Part;
    machines: Machine[];
    onClose: () => void;
}

const PartDetail: React.FC<PartDetailProps> = ({ part, machines, onClose }) => {
    
    const associatedMachines = machines.filter(m => part.machineIds?.includes(m.id));

    return (
        <Modal isOpen={true} onClose={onClose} title={`Part Details: ${part.name}`} size="lg">
            <div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-3">
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Item Code</dt>
                            <dd className="mt-1 text-sm text-gray-900 dark:text-gray-100">{part.itemCode}</dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Location</dt>
                            <dd className="mt-1 text-sm text-gray-900 dark:text-gray-100">{part.location}</dd>
                        </div>
                        <div className="sm:col-span-1">
                             <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Stock Level</dt>
                            <dd className={`mt-1 text-sm font-bold ${part.quantityInStock <= part.reorderPoint ? 'text-yellow-500' : 'text-green-500'}`}>
                                {part.quantityInStock} / {part.reorderPoint} (Reorder)
                            </dd>
                        </div>
                         <div className="sm:col-span-3">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Description</dt>
                            <dd className="mt-1 text-sm text-gray-900 dark:text-gray-100">{part.description}</dd>
                        </div>
                    </dl>
                </div>
                 <div className="mt-6">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200">Used On Machines</h4>
                    {(associatedMachines && associatedMachines.length > 0) ? (
                        <ul className="mt-2 space-y-1 list-disc list-inside text-sm">
                           {associatedMachines.map(m => (
                               <li key={m.id}>{m.name}</li>
                           ))}
                        </ul>
                    ) : (
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                           Not specifically associated with any machine.
                        </p>
                    )}
                </div>

            </div>
             <div className="flex justify-end pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
            </div>
        </Modal>
    );
};

export default PartDetail;