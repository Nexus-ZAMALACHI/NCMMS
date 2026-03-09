
import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchUnits, fetchCustomerTickets } from '../../services/mockApiService';
import { Unit, CustomerTicket, CustomerTicketStatus } from '../../types';
import { BuildingStorefrontIcon } from '../../components/icons';
import Modal from '../../components/Modal';
import { useNavigate } from 'react-router-dom';

const UnitDetailModal: React.FC<{ unit: Unit; tickets: CustomerTicket[]; onClose: () => void; onRequestService: (unitId: string) => void }> = ({ unit, tickets, onClose, onRequestService }) => {
    return (
        <Modal isOpen={true} onClose={onClose} title={`Unit: ${unit.name}`} size="lg">
            <div className="space-y-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <dl className="grid grid-cols-2 gap-4 text-sm">
                        <div><p className="text-gray-500">Unit Type:</p><p className="font-semibold">{unit.type}</p></div>
                        <div><p className="text-gray-500">Address:</p><p>{unit.address}</p></div>
                    </dl>
                </div>
                <div>
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200">Maintenance History</h4>
                    <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                        {tickets.length > 0 ? tickets.map(t => (
                             <div key={t.id} className="p-3 border-l-4 rounded-r-lg border-blue-500 bg-blue-50 dark:bg-blue-900/20">
                                <p className="font-semibold text-sm">{t.subject}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {new Date(t.creationDate).toLocaleDateString()} - Status: {t.status}
                                </p>
                            </div>
                        )) : <p className="text-sm text-gray-500">No history for this unit.</p>}
                    </div>
                </div>
                 <div className="flex justify-between pt-6 mt-6 border-t dark:border-gray-700">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded text-sm hover:bg-gray-300 dark:bg-gray-600">Close</button>
                    <button onClick={() => onRequestService(unit.id)} className="px-4 py-2 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700">Request Service for this Unit</button>
                </div>
            </div>
        </Modal>
    );
};

const CustomerUnitsScreen: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [units, setUnits] = useState<Unit[]>([]);
    const [tickets, setTickets] = useState<CustomerTicket[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
    
    useEffect(() => {
        if (!user?.customerId) return;
        setLoading(true);
        Promise.all([
            fetchUnits(user.customerId),
            fetchCustomerTickets(user.customerId)
        ]).then(([unitsData, ticketsData]) => {
            setUnits(unitsData);
            setTickets(ticketsData);
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, [user]);

    const ticketsForSelectedUnit = useMemo(() => {
        if (!selectedUnit) return [];
        return tickets.filter(t => t.unitId === selectedUnit.id)
                      .sort((a,b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime());
    }, [selectedUnit, tickets]);

    const handleRequestService = (unitId: string) => {
        setSelectedUnit(null);
        navigate('/portal/tickets/new', { state: { preselectedUnitId: unitId } });
    };

    if (loading) return <div>Loading your units...</div>;

    return (
        <div>
            <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">
                <BuildingStorefrontIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                My Units / Properties
            </h1>
            
            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                 <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Unit Name</th>
                            <th scope="col" className="px-6 py-3">Type</th>
                            <th scope="col" className="px-6 py-3">Address</th>
                        </tr>
                    </thead>
                    <tbody>
                        {units.map(unit => (
                            <tr key={unit.id} onClick={() => setSelectedUnit(unit)} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{unit.name}</td>
                                <td className="px-6 py-4">{unit.type}</td>
                                <td className="px-6 py-4">{unit.address}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {units.length === 0 && <p className="text-center text-gray-500 py-16">No units registered to your account.</p>}
            </div>
            {selectedUnit && (
                <UnitDetailModal 
                    unit={selectedUnit}
                    tickets={ticketsForSelectedUnit}
                    onClose={() => setSelectedUnit(null)}
                    onRequestService={handleRequestService}
                />
            )}
        </div>
    );
};

export default CustomerUnitsScreen;
