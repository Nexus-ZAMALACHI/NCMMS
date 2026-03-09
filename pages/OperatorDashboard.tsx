
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchWorkOrders, fetchMachines, fetchCustomerTickets, fetchUnits, updateCustomerTicket } from '../services/mockApiService';
import { WorkOrder, Machine, CustomerTicket, WorkOrderStatus, WorkOrderPriority, CustomerTicketStatus, Unit } from '../types';
import { WrenchScrewdriverIcon, CubeIcon, ClipboardListIcon, EyeIcon, PlusIcon } from '../components/icons';
import TicketReviewModal from '../components/TicketReviewModal';

const OperatorDashboard: React.FC = () => {
    const navigate = useNavigate();
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [machines, setMachines] = useState<Machine[]>([]);
    const [tickets, setTickets] = useState<CustomerTicket[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTicket, setSelectedTicket] = useState<CustomerTicket | null>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [woData, machineData, ticketData, unitData] = await Promise.all([
                    fetchWorkOrders(),
                    fetchMachines(),
                    fetchCustomerTickets('cust-1'), // Assuming one customer for simplicity
                    fetchUnits('cust-1'),
                ]);
                setWorkOrders(woData);
                setMachines(machineData);
                setTickets(ticketData);
                setUnits(unitData);
            } catch (error) {
                console.error("Failed to load operator dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const unassignedWOs = useMemo(() => workOrders.filter(wo => !wo.assignedTechnicianId && wo.status === WorkOrderStatus.OPEN), [workOrders]);
    const highPriorityWOs = useMemo(() => workOrders.filter(wo => (wo.priority === WorkOrderPriority.HIGH || wo.priority === WorkOrderPriority.URGENT) && wo.status !== WorkOrderStatus.COMPLETED), [workOrders]);
    const newCustomerTickets = useMemo(() => tickets.filter(t => t.status === CustomerTicketStatus.SUBMITTED), [tickets]);

    const handleAcknowledgeTicket = async (ticket: CustomerTicket) => {
        const updatedTicket = { ...ticket, status: CustomerTicketStatus.IN_PROGRESS };
        await updateCustomerTicket(updatedTicket);
        setTickets(prev => prev.map(t => t.id === ticket.id ? updatedTicket : t));
        setSelectedTicket(null);
    };
    
    const handleDismissTicket = async (ticket: CustomerTicket) => {
        const updatedTicket = { ...ticket, status: CustomerTicketStatus.CLOSED };
        await updateCustomerTicket(updatedTicket);
        setTickets(prev => prev.map(t => t.id === ticket.id ? updatedTicket : t));
        setSelectedTicket(null);
    };

    const handleCreateWorkOrder = async (ticket: CustomerTicket) => {
        const updatedTicket = { ...ticket, status: CustomerTicketStatus.IN_PROGRESS };
        await updateCustomerTicket(updatedTicket);
        setTickets(prev => prev.map(t => t.id === ticket.id ? updatedTicket : t));
        setSelectedTicket(null);
        
        navigate('/work-orders/create', { 
            state: { 
                initialData: {
                    title: ticket.subject,
                    description: `From Customer Ticket #${ticket.id}: ${ticket.description}`,
                    machineId: ticket.machineId,
                    unitId: ticket.unitId,
                    customerId: ticket.customerId,
                    ticketId: ticket.id,
                    type: 'Customer Request',
                    priority: WorkOrderPriority.HIGH
                } 
            } 
        });
    };


    if (loading) return <div>Loading Operator Control Center...</div>;
    
    const ActionButton: React.FC<{ icon: React.ReactNode; title: string; subtitle: string; onClick: () => void; }> = ({ icon, title, subtitle, onClick }) => (
        <button onClick={onClick} className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all text-left flex items-start gap-4">
            <div className="flex-shrink-0 text-indigo-500">{icon}</div>
            <div>
                <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
            </div>
        </button>
    );
    
    const NeedsAttentionItem: React.FC<{ title: string; subtitle: string; onClick: () => void; }> = ({ title, subtitle, onClick }) => (
         <div onClick={onClick} className="p-3 border-l-4 border-yellow-400 bg-yellow-50 rounded-r-lg cursor-pointer dark:bg-yellow-900/20 dark:border-yellow-500 hover:bg-yellow-100 dark:hover:bg-yellow-900/40">
            <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">{title}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">{subtitle}</p>
        </div>
    );

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Operator Control Center</h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">Your central hub for dispatching and managing maintenance operations.</p>
            
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <ActionButton 
                    icon={<PlusIcon className="w-8 h-8"/>}
                    title="Dispatch New Work Order"
                    subtitle="Create and assign a new task."
                    onClick={() => navigate('/work-orders/create')}
                />
                <ActionButton 
                    icon={<WrenchScrewdriverIcon className="w-8 h-8"/>}
                    title="Review Open Work Orders"
                    subtitle="View all ongoing maintenance tasks."
                    onClick={() => navigate('/maintenance')}
                />
                 <ActionButton 
                    icon={<CubeIcon className="w-8 h-8"/>}
                    title="Manage Asset Fleet"
                    subtitle="View status and history of all machines."
                    onClick={() => navigate('/assets')}
                />
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Needs Attention</h2>
                         <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400">Unassigned Work Orders ({unassignedWOs.length})</h3>
                            {unassignedWOs.slice(0, 3).map(wo => (
                                <NeedsAttentionItem 
                                    key={wo.id}
                                    title={`#${wo.id} - ${wo.title}`}
                                    subtitle={machines.find(m => m.id === wo.machineId)?.name || ''}
                                    onClick={() => navigate(`/work-orders/${wo.id}`)}
                                />
                            ))}
                            {unassignedWOs.length === 0 && <p className="text-sm text-gray-500">No unassigned work orders.</p>}
                            
                            <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-400 pt-4">High Priority / Urgent Tasks ({highPriorityWOs.length})</h3>
                             {highPriorityWOs.slice(0, 3).map(wo => (
                                <NeedsAttentionItem 
                                    key={wo.id}
                                    title={`#${wo.id} - ${wo.title}`}
                                    subtitle={machines.find(m => m.id === wo.machineId)?.name || ''}
                                    onClick={() => navigate(`/work-orders/${wo.id}`)}
                                />
                            ))}
                             {highPriorityWOs.length === 0 && <p className="text-sm text-gray-500">No high priority tasks.</p>}
                         </div>
                    </div>
                </div>
                 <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Incoming Customer Tickets</h2>
                     <div className="space-y-3">
                         {newCustomerTickets.map(ticket => (
                            <button key={ticket.id} onClick={() => setSelectedTicket(ticket)} className="w-full text-left p-3 border-l-4 border-blue-400 bg-blue-50 rounded-r-lg dark:bg-blue-900/20 dark:border-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors">
                                <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">{ticket.subject}</p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                    Submitted: {new Date(ticket.creationDate).toLocaleDateString()}
                                </p>
                            </button>
                        ))}
                        {newCustomerTickets.length === 0 && <p className="text-sm text-center text-gray-500 py-8">No new customer tickets.</p>}
                    </div>
                </div>
            </div>
            
            {selectedTicket && (
                <TicketReviewModal
                    ticket={selectedTicket}
                    unit={units.find(u => u.id === selectedTicket.unitId)}
                    machine={machines.find(m => m.id === selectedTicket.machineId)}
                    onClose={() => setSelectedTicket(null)}
                    onAcknowledge={handleAcknowledgeTicket}
                    onCreateWorkOrder={handleCreateWorkOrder}
                    onDismiss={handleDismissTicket}
                />
            )}
        </div>
    );
};

export default OperatorDashboard;
