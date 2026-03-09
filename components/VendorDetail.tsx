import React from 'react';
import Modal from './Modal';
import { Vendor } from '../types';

interface VendorDetailProps {
    vendor: Vendor;
    onClose: () => void;
}

const VendorDetail: React.FC<VendorDetailProps> = ({ vendor, onClose }) => {
    return (
        <Modal isOpen={true} onClose={onClose} title={`Vendor: ${vendor.name}`} size="md">
             <div className="space-y-4 text-sm">
                <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Company Name</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{vendor.name}</dd>
                    </div>
                    <div className="sm:col-span-1">
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Contact Person</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{vendor.contactPerson}</dd>
                    </div>
                    <div className="sm:col-span-1">
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Phone</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{vendor.phone}</dd>
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Email</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{vendor.email}</dd>
                    </div>
                    <div className="sm:col-span-2">
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Address</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{vendor.address}</dd>
                    </div>
                </dl>
            </div>
             <div className="flex justify-end pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
            </div>
        </Modal>
    );
};

export default VendorDetail;