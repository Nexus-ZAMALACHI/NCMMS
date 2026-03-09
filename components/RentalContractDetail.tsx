
import React from 'react';
import { RentalContract, RentalEquipment, WorkOrder, RentalContractStatus } from '../types';
import Modal from './Modal';

interface RentalContractDetailProps {
    contract: RentalContract;
    equipment?: RentalEquipment;
    workOrder?: WorkOrder;
    onClose: () => void;
    onUpdate: (updatedContract: RentalContract) => void;
}

const RentalContractDetail: React.FC<RentalContractDetailProps> = ({ contract, equipment, workOrder, onClose, onUpdate }) => {
    
    const handleReturn = () => {
        if (!equipment) return;

        const rentedOut = new Date(contract.rentedOutDate);
        const returned = new Date();
        
        // Calculate rental duration in days, rounding up
        const durationMs = returned.getTime() - rentedOut.getTime();
        const durationDays = Math.ceil(durationMs / (1000 * 60 * 60 * 24));
        
        // Simple cost calculation
        const totalCost = durationDays * equipment.dailyRate;

        const updatedContract: RentalContract = {
            ...contract,
            status: RentalContractStatus.RETURNED,
            actualReturnDate: returned.toISOString(),
            totalCost: totalCost,
        };

        onUpdate(updatedContract);
    };

    const isOverdue = new Date(contract.expectedReturnDate) < new Date() && contract.status !== RentalContractStatus.RETURNED;

    return (
        <Modal isOpen={true} onClose={onClose} title={`Contract #${contract.id}`} size="lg">
            <div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                     <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Equipment</dt>
                            <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">{equipment?.name || 'N/A'}</dd>
                        </div>
                        <div className="sm:col-span-1">
                             <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Status</dt>
                            <dd className={`mt-1 text-sm font-bold ${isOverdue ? 'text-red-500' : ''}`}>
                                {contract.status} {isOverdue && '(Overdue)'}
                            </dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Rented Out Date</dt>
                            <dd className="mt-1 text-sm text-gray-900 dark:text-gray-100">{new Date(contract.rentedOutDate).toLocaleString()}</dd>
                        </div>
                         <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Expected Return Date</dt>
                            <dd className="mt-1 text-sm text-gray-900 dark:text-gray-100">{new Date(contract.expectedReturnDate).toLocaleString()}</dd>
                        </div>
                        {contract.actualReturnDate && (
                            <div className="sm:col-span-1">
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Actual Return Date</dt>
                                <dd className="mt-1 text-sm text-gray-900 dark:text-gray-100">{new Date(contract.actualReturnDate).toLocaleString()}</dd>
                            </div>
                        )}
                         {contract.totalCost !== undefined && (
                            <div className="sm:col-span-1">
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Billed Cost</dt>
                                <dd className="mt-1 text-lg font-bold text-green-600 dark:text-green-400">${contract.totalCost.toFixed(2)}</dd>
                            </div>
                        )}
                         <div className="sm:col-span-2">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Rented For</dt>
                            <dd className="mt-1 text-sm text-gray-900 dark:text-gray-100">{contract.customerName || 'N/A'}</dd>
                        </div>
                        {workOrder && (
                            <div className="sm:col-span-2">
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Linked Work Order</dt>
                                <dd className="mt-1 text-sm text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">
                                    #{workOrder.id} - {workOrder.title}
                                </dd>
                            </div>
                        )}
                    </dl>
                </div>
            </div>
            <div className="flex justify-between items-center pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                {contract.status !== RentalContractStatus.RETURNED ? (
                     <button
                        type="button"
                        onClick={handleReturn}
                        className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                    >
                        Mark as Returned
                    </button>
                ) : <div />}
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
            </div>
        </Modal>
    );
};

export default RentalContractDetail;
