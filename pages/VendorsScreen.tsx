import React, { useState } from 'react';
import VendorDetail from '../components/VendorDetail';
import { Vendor } from '../types';

const mockVendors: Vendor[] = [
    { id: 'v1', name: 'Global Parts Inc.', contactPerson: 'John Smith', email: 'sales@globalparts.com', phone: '123-456-7890', address: '123 Industrial Way' },
    { id: 'v2', name: 'Hydraulic Supply Co.', contactPerson: 'Jane Doe', email: 'contact@hydrosupply.com', phone: '987-654-3210', address: '456 Fluid Power Dr' },
];

const VendorsScreen: React.FC = () => {
    const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

    return (
        <div>
             <h1 className="mb-6 text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">Vendors</h1>
            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                 <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Contact Person</th>
                            <th scope="col" className="px-6 py-3">Email</th>
                            <th scope="col" className="px-6 py-3">Phone</th>
                        </tr>
                    </thead>
                    <tbody>
                        {mockVendors.map(vendor => (
                            <tr key={vendor.id} onClick={() => setSelectedVendor(vendor)} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                <td className="px-6 py-4 font-medium">{vendor.name}</td>
                                <td className="px-6 py-4">{vendor.contactPerson}</td>
                                <td className="px-6 py-4">{vendor.email}</td>
                                <td className="px-6 py-4">{vendor.phone}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {selectedVendor && <VendorDetail vendor={selectedVendor} onClose={() => setSelectedVendor(null)} />}
        </div>
    );
};

export default VendorsScreen;