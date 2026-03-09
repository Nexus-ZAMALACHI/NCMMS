
import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
    fetchCustomerTickets, 
    fetchCustomerContracts, 
    fetchInvoices, 
    fetchUnits,
    fetchWorkOrders
} from '../../services/mockApiService';
import { CustomerTicket, CustomerContract, Invoice, Unit, CustomerTicketStatus, InvoiceStatus, WorkOrder, WorkOrderStatus } from '../../types';
import DashboardCard from '../../components/DashboardCard';
import { ClipboardListIcon, DocumentTextIcon, BanknotesIcon, CalendarIcon, PlusIcon } from '../../components/icons';
import { useNavigate, Link } from 'react-router-dom';

const CustomerDashboard: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [tickets, setTickets] = useState<CustomerTicket[]>([]);
    const [contracts, setContracts] = useState<CustomerContract[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user?.customerId) return;

        const loadData = async () => {
            setLoading(true);
            try {
                const [ticketsData, contractsData, invoicesData, unitsData, workOrdersData] = await Promise.all([
                    fetchCustomerTickets(user.customerId!),
                    fetchCustomerContracts(user.customerId!),
                    fetchInvoices(user.customerId!),
                    fetchUnits(user.customerId!),
                    fetchWorkOrders(), // Fetch all to find linked ones
                ]);
                setTickets(ticketsData);
                setContracts(contractsData);
                setInvoices(invoicesData);
                setUnits(unitsData);
                setWorkOrders(workOrdersData);
            } catch (error) {
                console.error("Failed to load customer dashboard", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [user]);

    const stats = useMemo(() => ({
        openTickets: tickets.filter(t => t.status !== CustomerTicketStatus.CLOSED && t.status !== CustomerTicketStatus.RESOLVED).length,
        activeContracts: contracts.filter(c => new Date(c.endDate) >= new Date()).length,
        overdueInvoices: invoices.filter(i => i.status === InvoiceStatus.OVERDUE).length,
    }), [tickets, contracts, invoices]);
    
    const recentTickets = useMemo(() => {
        return [...tickets]
            .sort((a,b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime())
            .slice(0, 3);
    }, [tickets]);
    
    const upcomingServices = useMemo(() => {
        const customerUnitIds = new Set(units.map(u => u.id));
        return workOrders
            .filter(wo => 
                wo.unitId && customerUnitIds.has(wo.unitId) &&
                wo.type === 'Preventive' &&
                wo.status === WorkOrderStatus.OPEN &&
                wo.dueDate && new Date(wo.dueDate) > new Date()
            )
            .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
            .slice(0, 3);
    }, [workOrders, units]);

    const getUnitName = (unitId: string) => units.find(u => u.id === unitId)?.name || 'N/A';
    
    if (loading) return <div>Loading your dashboard...</div>;

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Welcome, {user?.name}</h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">Here's a summary of your maintenance activity.</p>
            
            <div className="grid grid-cols-1 gap-6 mt-8 sm:grid-cols-2 lg:grid-cols-3">
                <Link to="/portal/tickets" state={{ filters: { status: 'open' } }}>
                    <DashboardCard title="Open Tickets" value={stats.openTickets} icon={<ClipboardListIcon className="w-8 h-8" />} color="blue" />
                </Link>
                <Link to="/portal/contracts">
                    <DashboardCard title="Active Contracts" value={stats.activeContracts} icon={<DocumentTextIcon className="w-8 h-8" />} color="green" />
                </Link>
                 <Link to="/portal/invoices" state={{ filters: { status: InvoiceStatus.OVERDUE } }}>
                    <DashboardCard title="Overdue Invoices" value={stats.overdueInvoices} icon={<BanknotesIcon className="w-8 h-8" />} color={stats.overdueInvoices > 0 ? 'red' : 'green'} />
                </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Recent Tickets */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">Recent Tickets</h2>
                            <button onClick={() => navigate('/portal/tickets/new')} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                                <PlusIcon className="mr-2 h-4 w-4" /> New Ticket
                            </button>
                        </div>
                        <div className="space-y-4">
                            {recentTickets.map(ticket => (
                                <div key={ticket.id} onClick={() => navigate(`/portal/tickets/${ticket.id}`)} className="p-4 border rounded-lg cursor-pointer dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-bold text-gray-800 dark:text-gray-100">{ticket.subject}</p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Unit: {getUnitName(ticket.unitId)}</p>
                                        </div>
                                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">{ticket.status}</span>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-2">Opened on {new Date(ticket.creationDate).toLocaleDateString()}</p>
                                </div>
                            ))}
                            {recentTickets.length === 0 && <p className="text-center text-gray-500 py-8">You haven't submitted any tickets yet.</p>}
                        </div>
                    </div>
                </div>

                {/* Side Panel */}
                <div className="space-y-8">
                     <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Upcoming Service</h2>
                         <div className="space-y-4">
                            {upcomingServices.map(wo => (
                                <div key={wo.id} className="p-3 border-l-4 border-yellow-400 bg-yellow-50 rounded-r-lg dark:bg-yellow-900/20 dark:border-yellow-500">
                                    <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">{wo.title}</p>
                                    <p className="text-xs text-gray-600 dark:text-gray-400">{getUnitName(wo.unitId!)}</p>
                                    <p className="text-xs font-bold text-yellow-700 dark:text-yellow-300">Scheduled for: {new Date(wo.dueDate!).toLocaleDateString()}</p>
                                </div>
                            ))}
                            {upcomingServices.length === 0 && <p className="text-sm text-center text-gray-500 py-4">No upcoming preventive maintenance scheduled.</p>}
                         </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerDashboard;
