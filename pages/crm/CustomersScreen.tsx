
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchCustomers, fetchCustomerTickets } from '../../services/mockApiService';
import { Customer, CustomerTicket } from '../../types';
import { PlusIcon, UserGroupIcon } from '../../components/icons';

const CustomersScreen: React.FC = () => {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [tickets, setTickets] = useState<CustomerTicket[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const loadData = async () => {
            try {
                const customersData = await fetchCustomers();
                // In a real app, you might not fetch all tickets here, but for demo it's fine
                const allTickets: CustomerTicket[] = [];
                for (const customer of customersData) {
                    const customerTickets = await fetchCustomerTickets(customer.id);
                    allTickets.push(...customerTickets);
                }
                setCustomers(customersData);
                setTickets(allTickets);
            } catch (error) {
                console.error("Failed to fetch customer data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const getOpenTicketsCount = (customerId: string) => {
        return tickets.filter(t => t.customerId === customerId && t.status !== 'Closed' && t.status !== 'Resolved').length;
    };
    
    const filteredCustomers = useMemo(() => {
        return customers.filter(c => 
            c.name.toLowerCase().includes(filter.toLowerCase()) ||
            c.contactName.toLowerCase().includes(filter.toLowerCase())
        );
    }, [customers, filter]);

    if (loading) return <div className="dark:text-gray-300">Loading customers...</div>;

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <UserGroupIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                    Customers (CRM)
                </h1>
                <div className="flex items-center mt-4 sm:mt-0">
                    <input
                        type="text"
                        placeholder="Search customers..."
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 text-sm border rounded-md bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                    <button className="flex items-center ml-4 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                        <PlusIcon className="mr-2" />
                        New Customer
                    </button>
                 </div>
            </div>

            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Customer Name</th>
                            <th scope="col" className="px-6 py-3">Contact Person</th>
                            <th scope="col" className="px-6 py-3">Email</th>
                            <th scope="col" className="px-6 py-3">Open Tickets</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredCustomers.map(customer => (
                            <tr key={customer.id} onClick={() => navigate(`/crm/customers/${customer.id}`)} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{customer.name}</td>
                                <td className="px-6 py-4">{customer.contactName}</td>
                                <td className="px-6 py-4">{customer.contactEmail}</td>
                                <td className="px-6 py-4 font-bold text-center">
                                    <span className={getOpenTicketsCount(customer.id) > 0 ? 'text-red-500' : 'text-green-500'}>
                                        {getOpenTicketsCount(customer.id)}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CustomersScreen;
