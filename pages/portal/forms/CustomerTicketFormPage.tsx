
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { fetchUnits, createCustomerTicket, fetchMachinesByUnit } from '../../../services/mockApiService';
import { Unit, CustomerTicket, Machine } from '../../../types';
import { ClipboardListIcon } from '../../../components/icons';

const CustomerTicketFormPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const preselectedUnitId = location.state?.preselectedUnitId;

    const [units, setUnits] = useState<Unit[]>([]);
    const [machines, setMachines] = useState<Machine[]>([]);
    const [loading, setLoading] = useState(true);

    const [unitId, setUnitId] = useState(preselectedUnitId || '');
    const [machineId, setMachineId] = useState('');
    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');
    
    useEffect(() => {
        if (!user?.customerId) return;
        fetchUnits(user.customerId).then(unitsData => {
            setUnits(unitsData);
            setLoading(false);
        });
    }, [user]);

    useEffect(() => {
        if (unitId) {
            setLoading(true);
            fetchMachinesByUnit(unitId).then(machinesData => {
                setMachines(machinesData);
                setLoading(false);
            });
        } else {
            setMachines([]);
        }
    }, [unitId]);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!unitId || !subject || !description || !user?.customerId) {
            alert("Please fill out all required fields.");
            return;
        }

        const newTicketData: Omit<CustomerTicket, 'id' | 'creationDate' | 'status'> = {
            subject,
            description,
            unitId,
            machineId: machineId || undefined,
            customerId: user.customerId,
        };

        await createCustomerTicket(newTicketData);
        navigate('/portal/tickets');
    };
    
    const inputClasses = "w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm";

    if (loading && units.length === 0) return <div>Loading form...</div>;

    return (
        <div>
            <button onClick={() => navigate(-1)} className="mb-4 text-sm text-indigo-600 hover:underline dark:text-indigo-400">← Back to Tickets</button>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 max-w-2xl mx-auto">
                <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-gray-200 flex items-center">
                    <ClipboardListIcon className="w-6 h-6 mr-3"/>
                    Submit New Maintenance Ticket
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="unitId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Select Unit/Property *</label>
                        <select id="unitId" value={unitId} onChange={e => { setUnitId(e.target.value); setMachineId(''); }} required className={inputClasses}>
                            <option value="">-- Choose a Unit --</option>
                            {units.map(unit => <option key={unit.id} value={unit.id}>{unit.name} ({unit.address})</option>)}
                        </select>
                    </div>

                    {unitId && machines.length > 0 && (
                        <div>
                            <label htmlFor="machineId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Select Specific Asset (Optional)</label>
                            <select id="machineId" value={machineId} onChange={e => setMachineId(e.target.value)} className={inputClasses}>
                                <option value="">-- General Request for Unit --</option>
                                {machines.map(machine => <option key={machine.id} value={machine.id}>{machine.name}</option>)}
                            </select>
                        </div>
                    )}

                    <div>
                        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Subject *</label>
                        <input type="text" id="subject" value={subject} onChange={e => setSubject(e.target.value)} required className={inputClasses} placeholder="e.g., Leaking faucet in master bathroom" />
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Describe the Issue *</label>
                        <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} required rows={6} className={inputClasses} placeholder="Please provide as much detail as possible."></textarea>
                    </div>
                    <div>
                         <label htmlFor="photos" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Upload Photos (Optional)</label>
                         <input
                            type="file"
                            id="photos"
                            multiple
                            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-900/50 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-900"
                        />
                    </div>
                     <div className="flex justify-end pt-4 space-x-2 border-t dark:border-gray-700 mt-6">
                        <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Submit Ticket</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CustomerTicketFormPage;
