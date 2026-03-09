import React from 'react';
import Modal from './Modal';
import { PurchaseOrder, Vendor, Part } from '../types';

interface PurchaseOrderDetailProps {
    order: PurchaseOrder;
    vendors: Pick<Vendor, 'id' | 'name'>[];
    parts: Pick<Part, 'id' | 'name' | 'itemCode'>[];
    onClose: () => void;
}

const PurchaseOrderDetail: React.FC<PurchaseOrderDetailProps> = ({ order, vendors, parts, onClose }) => {
    
    const getVendorName = (id: string) => vendors.find(v => v.id === id)?.name || 'Unknown';
    const getPartInfo = (id: string) => parts.find(p => p.id === id) || { name: 'Unknown', itemCode: 'N/A' };
    
    const total = order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

    return (
        <Modal isOpen={true} onClose={onClose} title={`Purchase Order #${order.id}`} size="lg">
            <div className="space-y-4 text-sm">
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Vendor</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{getVendorName(order.vendorId)}</dd>
                    </div>
                     <div>
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Order Date</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{new Date(order.orderDate).toLocaleDateString()}</dd>
                    </div>
                     <div>
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Status</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{order.status}</dd>
                    </div>
                </div>
                 <div className="mt-4">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200">Items</h4>
                    <table className="w-full mt-2 text-left">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                            <tr>
                                <th className="px-4 py-2">Item</th>
                                <th className="px-4 py-2">Qty</th>
                                <th className="px-4 py-2 text-right">Unit Price</th>
                                <th className="px-4 py-2 text-right">Total</th>
                            </tr>
                        </thead>
                         <tbody>
                            {order.items.map(item => {
                                const partInfo = getPartInfo(item.partId);
                                return (
                                <tr key={item.partId} className="border-b dark:border-gray-700">
                                    <td className="px-4 py-2">{partInfo.name} ({partInfo.itemCode})</td>
                                    <td className="px-4 py-2">{item.quantity}</td>
                                    <td className="px-4 py-2 text-right">${item.unitPrice.toFixed(2)}</td>
                                    <td className="px-4 py-2 text-right">${(item.quantity * item.unitPrice).toFixed(2)}</td>
                                </tr>
                            )})}
                        </tbody>
                        <tfoot>
                            <tr className="font-bold">
                                <td colSpan={3} className="px-4 py-2 text-right">Grand Total</td>
                                <td className="px-4 py-2 text-right">${total.toFixed(2)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
            <div className="flex justify-end pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
            </div>
        </Modal>
    );
};

export default PurchaseOrderDetail;