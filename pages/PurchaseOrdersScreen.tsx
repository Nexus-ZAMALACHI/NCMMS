import React, { useState, useEffect } from 'react';
import PurchaseOrderDetail from '../components/PurchaseOrderDetail';
import { PurchaseOrder, Vendor, Part } from '../types';
import { fetchPurchaseOrders, fetchVendors, fetchParts } from '../services/mockApiService';


const PurchaseOrdersScreen: React.FC = () => {
    const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [parts, setParts] = useState<Part[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const [poData, vendorData, partsData] = await Promise.all([
                    fetchPurchaseOrders(),
                    fetchVendors(),
                    fetchParts()
                ]);
                setPurchaseOrders(poData);
                setVendors(vendorData);
                setParts(partsData);
            } catch (error) {
                console.error("Failed to load data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const getVendorName = (id: string) => vendors.find(v => v.id === id)?.name || 'Unknown';

    if (loading) return <p className="dark:text-gray-200">Loading purchase orders...</p>;

    return (
        <div>
            <h1 className="mb-6 text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">Purchase Orders</h1>
            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                 <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Order ID</th>
                            <th scope="col" className="px-6 py-3">Vendor</th>
                            <th scope="col" className="px-6 py-3">Date</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {purchaseOrders.map(po => (
                            <tr key={po.id} onClick={() => setSelectedOrder(po)} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                <td className="px-6 py-4 font-medium">{po.id}</td>
                                <td className="px-6 py-4">{getVendorName(po.vendorId)}</td>
                                <td className="px-6 py-4">{new Date(po.orderDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4">{po.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {selectedOrder && <PurchaseOrderDetail order={selectedOrder} vendors={vendors} parts={parts} onClose={() => setSelectedOrder(null)} />}
        </div>
    );
};

export default PurchaseOrdersScreen;