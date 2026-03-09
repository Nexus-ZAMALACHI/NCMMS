
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CustomerTicket, WorkOrder, Unit, ActivityLog, CustomerTicketStatus } from '../../types';
import { fetchWorkOrders, fetchUnits, fetchCustomerTickets } from '../../services/mockApiService';
import { useAuth } from '../../context/AuthContext';

const CustomerTicketDetailPage: React.FC = () => {
    const { ticketId } = useParams<{ ticketId: string }>();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [ticket, setTicket] = useState<CustomerTicket | null>(null);
    const [workOrder, setWorkOrder] = useState<WorkOrder | null>(null);
    const [unit, setUnit] = useState<Unit | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!ticketId || !user?.customerId) return;
        setLoading(true);

        const loadData = async () => {
            try {
                const allTickets = await fetchCustomerTickets(user.customerId!);
                const currentTicket = allTickets.find(t => t.id === ticketId);
                
                if (currentTicket) {
                    setTicket(currentTicket);
                    const [allWorkOrders, allUnits] = await Promise.all([
                        fetchWorkOrders(),
                        fetchUnits(user.customerId!)
                    ]);
                    const linkedWO = allWorkOrders.find(wo => wo.id === currentTicket.workOrderId);
                    const linkedUnit = allUnits.find(u => u.id === currentTicket.unitId);
                    setWorkOrder(linkedWO || null);
                    setUnit(linkedUnit || null);
                }
            } catch (err) {
                console.error("Failed to load ticket details", err);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [ticketId, user]);

    const simplifiedActivity = useMemo(() => {
        if (!workOrder) return [];
        // Filter and map the work order activity log for the customer
        return workOrder.activityLog.map(log => {
            if (log.statusChange) {
                return { timestamp: log.timestamp, note: `Status changed to ${log.statusChange}` };
            }
            if (log.notes.toLowerCase().includes('started')) {
                 return { timestamp: log.timestamp, note: `Work has started on your unit.` };
            }
            if (log.notes.toLowerCase().includes('completed')) {
                 return { timestamp: log.timestamp, note: `The required work has been completed.` };
            }
            return null;
        }).filter(Boolean).reverse();
    }, [workOrder]);

    if (loading) return <div>Loading ticket details...</div>;
    if (!ticket) return <div>Ticket not found.</div>;

    return (
        <div>
            <button onClick={() => navigate('/portal/tickets')} className="mb-4 text-sm text-indigo-600 hover:underline dark:text-indigo-400">← Back to Tickets</button>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <div className="p-6 border-b dark:border-gray-700">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">{ticket.subject}</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Ticket #{ticket.id} for {unit?.name || 'N/A'}</p>
                        </div>
                        <span className="px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">{ticket.status}</span>
                    </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-6">
                        <div>
                            <h3 className="font-semibold text-gray-700 dark:text-gray-300">Description</h3>
                            <p className="mt-1 text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{ticket.description}</p>
                        </div>
                         <div>
                            <h3 className="font-semibold text-gray-700 dark:text-gray-300">Activity Log</h3>
                            <div className="mt-2 space-y-3">
                                <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(ticket.creationDate).toLocaleString()}</p>
                                    <p className="text-gray-800 dark:text-gray-200">Ticket submitted.</p>
                                </div>
                                {simplifiedActivity.map((log, i) => (
                                     <div key={i} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded">
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(log!.timestamp).toLocaleString()}</p>
                                        <p className="text-gray-800 dark:text-gray-200">{log!.note}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="md:col-span-1 space-y-4">
                        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                            <h4 className="font-semibold text-gray-700 dark:text-gray-300">Details</h4>
                            <dl className="mt-2 text-sm">
                                <div className="flex justify-between py-1"><dt className="text-gray-500">Unit:</dt><dd className="text-gray-800 dark:text-gray-200">{unit?.name}</dd></div>
                                <div className="flex justify-between py-1"><dt className="text-gray-500">Unit Type:</dt><dd className="text-gray-800 dark:text-gray-200">{unit?.type}</dd></div>
                                <div className="flex justify-between py-1"><dt className="text-gray-500">Address:</dt><dd className="text-gray-800 dark:text-gray-200">{unit?.address}</dd></div>
                            </dl>
                        </div>
                    </div>
                </div>

                {ticket.status === CustomerTicketStatus.RESOLVED && (
                     <div className="p-6 border-t dark:border-gray-700 bg-green-50 dark:bg-green-900/20 text-center">
                        <p className="text-green-800 dark:text-green-200 font-semibold">This issue has been resolved.</p>
                        <button className="mt-2 px-4 py-2 text-sm text-white bg-green-600 rounded hover:bg-green-700">Mark as Closed</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CustomerTicketDetailPage;
