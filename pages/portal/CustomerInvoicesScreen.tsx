
import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchInvoices, updateInvoice } from '../../services/mockApiService';
import { Invoice, InvoiceStatus } from '../../types';
import { BanknotesIcon } from '../../components/icons';
import Modal from '../../components/Modal';
import { useLocation } from 'react-router-dom';

const InvoiceDetailModal: React.FC<{ invoice: Invoice, onClose: () => void, onPay: (invoice: Invoice) => void }> = ({ invoice, onClose, onPay }) => {
    return (
        <Modal isOpen={true} onClose={onClose} title={`Invoice #${invoice.id}`}>
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><p className="text-gray-500">Issue Date:</p><p>{new Date(invoice.issueDate).toLocaleDateString()}</p></div>
                    <div><p className="text-gray-500">Due Date:</p><p className="font-semibold">{new Date(invoice.dueDate).toLocaleDateString()}</p></div>
                </div>
                <table className="w-full text-sm">
                    <thead><tr className="bg-gray-100 dark:bg-gray-700"><th className="p-2 text-left">Description</th><th className="p-2 text-right">Amount</th></tr></thead>
                    <tbody>{invoice.lineItems.map((item, i) => <tr key={i}><td className="p-2">{item.description}</td><td className="p-2 text-right">${item.amount.toFixed(2)}</td></tr>)}</tbody>
                    <tfoot><tr className="font-bold border-t dark:border-gray-700"><td className="p-2 text-right">Total:</td><td className="p-2 text-right">${invoice.amount.toFixed(2)}</td></tr></tfoot>
                </table>
                <div className="flex justify-end pt-4 border-t dark:border-gray-700 gap-2">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded text-sm hover:bg-gray-300 dark:bg-gray-600">Close</button>
                    {invoice.status !== InvoiceStatus.PAID && (
                        <button onClick={() => onPay(invoice)} className="px-4 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700">Pay Now</button>
                    )}
                </div>
            </div>
        </Modal>
    );
};

const CustomerInvoicesScreen: React.FC = () => {
    const { user } = useAuth();
    const location = useLocation();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>(location.state?.filters?.status || 'all');

    const loadInvoices = async () => {
        if (!user?.customerId) return;
        setLoading(true);
        try {
            const data = await fetchInvoices(user.customerId);
            setInvoices(data.sort((a,b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInvoices();
    }, [user]);
    
    const filteredInvoices = useMemo(() => {
        if (statusFilter === 'all') return invoices;
        return invoices.filter(i => i.status === statusFilter);
    }, [invoices, statusFilter]);

    const handlePayInvoice = async (invoice: Invoice) => {
        const updatedInvoice = { ...invoice, status: InvoiceStatus.PAID };
        await updateInvoice(updatedInvoice);
        setInvoices(prev => prev.map(i => i.id === invoice.id ? updatedInvoice : i));
        setSelectedInvoice(null);
    };

    const statusColors: { [key in InvoiceStatus]: string } = {
        [InvoiceStatus.DRAFT]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        [InvoiceStatus.DUE]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        [InvoiceStatus.PAID]: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        [InvoiceStatus.OVERDUE]: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };
    
    const filterButtonClasses = (filter: 'all' | InvoiceStatus) => 
        `px-3 py-1 text-sm rounded-full ${statusFilter === filter ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`;

    if (loading) return <div>Loading invoices...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <BanknotesIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                    My Invoices
                </h1>
                <div className="flex items-center gap-2">
                    <button onClick={() => setStatusFilter('all')} className={filterButtonClasses('all')}>All</button>
                    <button onClick={() => setStatusFilter(InvoiceStatus.DUE)} className={filterButtonClasses(InvoiceStatus.DUE)}>Due</button>
                    <button onClick={() => setStatusFilter(InvoiceStatus.OVERDUE)} className={filterButtonClasses(InvoiceStatus.OVERDUE)}>Overdue</button>
                    <button onClick={() => setStatusFilter(InvoiceStatus.PAID)} className={filterButtonClasses(InvoiceStatus.PAID)}>Paid</button>
                </div>
            </div>
             <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                 <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Invoice ID</th>
                            <th scope="col" className="px-6 py-3">Issue Date</th>
                            <th scope="col" className="px-6 py-3">Due Date</th>
                            <th scope="col" className="px-6 py-3 text-right">Amount</th>
                            <th scope="col" className="px-6 py-3 text-center">Status</th>
                            <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredInvoices.map(invoice => (
                            <tr key={invoice.id} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">#{invoice.id}</td>
                                <td className="px-6 py-4">{new Date(invoice.issueDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4">{new Date(invoice.dueDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4 text-right font-semibold text-gray-800 dark:text-gray-200">${invoice.amount.toFixed(2)}</td>
                                <td className="px-6 py-4 text-center">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[invoice.status]}`}>{invoice.status}</span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => setSelectedInvoice(invoice)} className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline text-xs">View/Pay</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredInvoices.length === 0 && <p className="text-center text-gray-500 py-16">No invoices found for this filter.</p>}
            </div>
            {selectedInvoice && <InvoiceDetailModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} onPay={handlePayInvoice} />}
        </div>
    );
};

export default CustomerInvoicesScreen;
