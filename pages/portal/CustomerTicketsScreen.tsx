
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchCustomerTickets, fetchUnits } from '../../services/mockApiService';
import { CustomerTicket, Unit, CustomerTicketStatus } from '../../types';
import { PlusIcon, ClipboardListIcon } from '../../components/icons';

const CustomerTicketsScreen: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [tickets, setTickets] = useState<CustomerTicket[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>(location.state?.filters?.status || 'all');

    useEffect(() => {
        if (!user?.customerId) return;
        setLoading(true);
        Promise.all([
            fetchCustomerTickets(user.customerId),
            fetchUnits(user.customerId)
        ]).then(([ticketsData, unitsData]) => {
            setTickets(ticketsData.sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime()));
            setUnits(unitsData);
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, [user]);
    
    const filteredTickets = useMemo(() => {
        if (statusFilter === 'all') return tickets;
        if (statusFilter === 'open') {
            return tickets.filter(t => t.status !== CustomerTicketStatus.CLOSED && t.status !== CustomerTicketStatus.RESOLVED);
        }
        if (statusFilter === 'closed') {
             return tickets.filter(t => t.status === CustomerTicketStatus.CLOSED || t.status === CustomerTicketStatus.RESOLVED);
        }
        return tickets;
    }, [tickets, statusFilter]);

    const getUnitName = (unitId: string) => units.find(u => u.id === unitId)?.name || 'N/A';

    const statusColors: { [key in CustomerTicketStatus]: string } = {
        [CustomerTicketStatus.SUBMITTED]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        [CustomerTicketStatus.IN_PROGRESS]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        [CustomerTicketStatus.ON_HOLD]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        [CustomerTicketStatus.RESOLVED]: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        [CustomerTicketStatus.CLOSED]: 'bg-gray-100 text-gray-500 dark:bg-gray-600 dark:text-gray-400',
    };
    
    const filterButtonClasses = (filter: 'all' | 'open' | 'closed') => 
        `px-3 py-1 text-sm rounded-full ${statusFilter === filter ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`;

    if (loading) return <div>Loading tickets...</div>;

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                 <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <ClipboardListIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                    My Maintenance Tickets
                </h1>
                <div className="flex items-center mt-4 sm:mt-0 gap-4">
                    <div className="flex items-center gap-2">
                        <button onClick={() => setStatusFilter('all')} className={filterButtonClasses('all')}>All</button>
                        <button onClick={() => setStatusFilter('open')} className={filterButtonClasses('open')}>Open</button>
                        <button onClick={() => setStatusFilter('closed')} className={filterButtonClasses('closed')}>Closed</button>
                    </div>
                    <button onClick={() => navigate('/portal/tickets/new')} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                        <PlusIcon className="mr-2" /> New Ticket
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                 <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Ticket ID</th>
                            <th scope="col" className="px-6 py-3">Subject</th>
                            <th scope="col" className="px-6 py-3">Unit</th>
                            <th scope="col" className="px-6 py-3">Date Submitted</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTickets.map(ticket => (
                            <tr key={ticket.id} onClick={() => navigate(`/portal/tickets/${ticket.id}`)} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">#{ticket.id}</td>
                                <td className="px-6 py-4">{ticket.subject}</td>
                                <td className="px-6 py-4">{getUnitName(ticket.unitId)}</td>
                                <td className="px-6 py-4">{new Date(ticket.creationDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[ticket.status]}`}>{ticket.status}</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredTickets.length === 0 && <p className="text-center text-gray-500 py-16">No tickets found for this filter.</p>}
            </div>
        </div>
    );
};

export default CustomerTicketsScreen;
