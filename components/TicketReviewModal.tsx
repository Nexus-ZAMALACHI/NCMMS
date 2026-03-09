
import React from 'react';
import Modal from './Modal';
import { CustomerTicket, Unit, Machine } from '../types';
import { CheckCircleIcon, WrenchScrewdriverIcon, NoSymbolIcon } from './icons';

interface TicketReviewModalProps {
    ticket: CustomerTicket;
    unit?: Unit;
    machine?: Machine;
    onClose: () => void;
    onAcknowledge: (ticket: CustomerTicket) => void;
    onCreateWorkOrder: (ticket: CustomerTicket) => void;
    onDismiss: (ticket: CustomerTicket) => void;
}

const TicketReviewModal: React.FC<TicketReviewModalProps> = ({ ticket, unit, machine, onClose, onAcknowledge, onCreateWorkOrder, onDismiss }) => {
    return (
        <Modal isOpen={true} onClose={onClose} title={`Review Ticket #${ticket.id}`} size="lg">
            <div className="space-y-4 text-sm">
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">{ticket.subject}</h3>
                
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                        <div>
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Unit / Property</dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-100">{unit?.name || 'N/A'}</dd>
                        </div>
                         <div>
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Asset</dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-100">{machine?.name || 'General Request'}</dd>
                        </div>
                        <div className="sm:col-span-2">
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Submitted</dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-100">{new Date(ticket.creationDate).toLocaleString()}</dd>
                        </div>
                        <div className="sm:col-span-2">
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Customer Description</dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-100 whitespace-pre-wrap bg-white dark:bg-gray-800 p-2 rounded border dark:border-gray-600">{ticket.description}</dd>
                        </div>
                    </dl>
                </div>

                <div className="flex flex-col sm:flex-row justify-end pt-6 mt-6 border-t dark:border-gray-700 gap-3">
                    <button 
                        onClick={() => onDismiss(ticket)}
                        className="flex items-center justify-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
                    >
                        <NoSymbolIcon className="w-5 h-5 mr-2" />
                        Dismiss
                    </button>
                    <button
                        onClick={() => onAcknowledge(ticket)}
                        className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-yellow-500 rounded-md hover:bg-yellow-600"
                    >
                        <CheckCircleIcon className="w-5 h-5 mr-2" />
                        Acknowledge
                    </button>
                     <button
                        onClick={() => onCreateWorkOrder(ticket)}
                        className="flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
                    >
                        <WrenchScrewdriverIcon className="w-5 h-5 mr-2" />
                        Create Work Order
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default TicketReviewModal;
