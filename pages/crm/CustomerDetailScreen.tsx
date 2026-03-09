
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Customer, Project, Building, Unit, CustomerContract, CustomerTicket, Invoice } from '../../types';
import * as api from '../../services/mockApiService';
import { UserCircleIcon, ClipboardListIcon, DocumentTextIcon, BanknotesIcon, BuildingStorefrontIcon } from '../../components/icons';

type Tab = 'projects' | 'contracts' | 'tickets' | 'invoices';

const CustomerDetailScreen: React.FC = () => {
    const { customerId } = useParams<{ customerId: string }>();
    const [customer, setCustomer] = useState<Customer | null>(null);
    const [projects, setProjects] = useState<Project[]>([]);
    const [buildings, setBuildings] = useState<Building[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [contracts, setContracts] = useState<CustomerContract[]>([]);
    const [tickets, setTickets] = useState<CustomerTicket[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('projects');

    useEffect(() => {
        if (!customerId) return;
        const loadData = async () => {
            setLoading(true);
            try {
                const [custData, projData, buildData, unitData, contractData, ticketData, invoiceData] = await Promise.all([
                    api.getCustomerById(customerId),
                    api.fetchProjectsByCustomer(customerId),
                    api.fetchAllBuildings(), // Fetch all and filter later
                    api.fetchUnits(customerId),
                    api.fetchCustomerContracts(customerId),
                    api.fetchCustomerTickets(customerId),
                    api.fetchInvoices(customerId),
                ]);
                
                const projectIds = new Set(projData.map(p => p.id));
                const filteredBuildings = buildData.filter(b => projectIds.has(b.projectId));

                setCustomer(custData || null);
                setProjects(projData);
                setBuildings(filteredBuildings);
                setUnits(unitData);
                setContracts(contractData);
                setTickets(ticketData);
                setInvoices(invoiceData);

            } catch (error) {
                console.error("Failed to load customer details", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [customerId]);

    const tabClasses = (tab: Tab) => `flex items-center px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${activeTab === tab ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'}`;

    if (loading) return <div>Loading customer details...</div>;
    if (!customer) return <div>Customer not found.</div>;

    return (
        <div>
            <Link to="/crm/customers" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">← Back to Customers</Link>
            <div className="mt-2 flex items-start gap-4">
                <UserCircleIcon className="w-16 h-16 text-gray-400" />
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">{customer.name}</h1>
                    <p className="text-gray-600 dark:text-gray-400">{customer.contactName} - {customer.contactEmail}</p>
                    <p className="text-sm text-gray-500">{customer.address}</p>
                </div>
            </div>

            <div className="mt-6">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                        <button className={tabClasses('projects')} onClick={() => setActiveTab('projects')}><BuildingStorefrontIcon className="w-5 h-5 mr-2" /> Projects & Buildings</button>
                        <button className={tabClasses('tickets')} onClick={() => setActiveTab('tickets')}><ClipboardListIcon className="w-5 h-5 mr-2" /> Tickets</button>
                        <button className={tabClasses('contracts')} onClick={() => setActiveTab('contracts')}><DocumentTextIcon className="w-5 h-5 mr-2" /> Contracts</button>
                        <button className={tabClasses('invoices')} onClick={() => setActiveTab('invoices')}><BanknotesIcon className="w-5 h-5 mr-2" /> Invoices</button>
                    </nav>
                </div>
                <div className="py-6">
                    {activeTab === 'projects' && (
                        <div className="space-y-6">
                            {projects.map(project => (
                                <div key={project.id} className="p-4 border rounded-lg dark:border-gray-700">
                                    <h3 className="font-bold text-lg text-indigo-600 dark:text-indigo-400">{project.name}</h3>
                                    <p className="text-sm text-gray-500">{project.address}</p>
                                    <div className="mt-4 pl-4 border-l-2 dark:border-gray-600 space-y-3">
                                        {buildings.filter(b => b.projectId === project.id).map(building => (
                                            <div key={building.id}>
                                                <h4 className="font-semibold text-gray-800 dark:text-gray-200">{building.name}</h4>
                                                <ul className="list-disc pl-6 text-sm text-gray-600 dark:text-gray-400">
                                                    {units.filter(u => u.buildingId === building.id).map(unit => (
                                                        <li key={unit.id}>{unit.name} ({unit.type})</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {activeTab === 'tickets' && (
                        <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50"><tr><th className="px-4 py-2">Subject</th><th className="px-4 py-2">Unit</th><th className="px-4 py-2">Date</th><th className="px-4 py-2">Status</th></tr></thead>
                                <tbody>{tickets.map(t => <tr key={t.id} className="border-b dark:border-gray-700">
                                    <td className="px-4 py-2 font-medium">{t.subject}</td>
                                    <td className="px-4 py-2">{units.find(u=>u.id === t.unitId)?.name}</td>
                                    <td className="px-4 py-2">{new Date(t.creationDate).toLocaleDateString()}</td>
                                    <td className="px-4 py-2">{t.status}</td>
                                </tr>)}</tbody>
                            </table>
                        </div>
                    )}
                     {activeTab === 'contracts' && (
                        <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50"><tr><th className="px-4 py-2">Title</th><th className="px-4 py-2">Term</th><th className="px-4 py-2">Fee</th></tr></thead>
                                <tbody>{contracts.map(c => <tr key={c.id} className="border-b dark:border-gray-700">
                                    <td className="px-4 py-2 font-medium">{c.title}</td>
                                    <td className="px-4 py-2">{new Date(c.startDate).toLocaleDateString()} - {new Date(c.endDate).toLocaleDateString()}</td>
                                    <td className="px-4 py-2">${c.monthlyFee}/mo</td>
                                </tr>)}</tbody>
                            </table>
                        </div>
                    )}
                     {activeTab === 'invoices' && (
                        <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                            <table className="w-full text-sm text-left">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50"><tr><th className="px-4 py-2">Invoice #</th><th className="px-4 py-2">Due Date</th><th className="px-4 py-2">Amount</th><th className="px-4 py-2">Status</th></tr></thead>
                                <tbody>{invoices.map(i => <tr key={i.id} className="border-b dark:border-gray-700">
                                    <td className="px-4 py-2 font-medium">{i.id}</td>
                                    <td className="px-4 py-2">{new Date(i.dueDate).toLocaleDateString()}</td>
                                    <td className="px-4 py-2">${i.amount.toFixed(2)}</td>
                                    <td className="px-4 py-2">{i.status}</td>
                                </tr>)}</tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CustomerDetailScreen;
