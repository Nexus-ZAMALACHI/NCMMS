import React, { useState, useEffect, useMemo } from 'react';
import { fetchSafetyProcedures, fetchMachines } from '../services/mockApiService';
import { SafetyProcedure, Machine } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { BookOpenIcon, ShieldCheckIcon } from '../components/icons';
import SafetyProcedureDetail from '../components/SafetyProcedureDetail';

const SafetyProceduresScreen: React.FC = () => {
    const { t } = useLanguage();
    const [procedures, setProcedures] = useState<SafetyProcedure[]>([]);
    const [machines, setMachines] = useState<Machine[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [selectedProcedure, setSelectedProcedure] = useState<SafetyProcedure | null>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [procData, machinesData] = await Promise.all([
                    fetchSafetyProcedures(),
                    fetchMachines(),
                ]);
                setProcedures(procData);
                setMachines(machinesData);
            } catch (error) {
                console.error("Failed to load safety procedures", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const filteredProcedures = useMemo(() => {
        if (!filter) return procedures;
        const lowercasedFilter = filter.toLowerCase();
        return procedures.filter(p => 
            p.title.toLowerCase().includes(lowercasedFilter) ||
            p.associatedMachineIds.some(id => machines.find(m => m.id === id)?.name.toLowerCase().includes(lowercasedFilter))
        );
    }, [procedures, machines, filter]);

    if (loading) return <p className="dark:text-gray-200">Loading safety procedures...</p>;

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                 <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <BookOpenIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400"/>
                    {t('safetyProcedures')}
                </h1>
                 <div className="flex items-center mt-4 sm:mt-0">
                    <input
                        type="text"
                        placeholder="Search procedures or machines..."
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 text-sm border rounded-md bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                 </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProcedures.map(proc => (
                    <div key={proc.id} onClick={() => setSelectedProcedure(proc)} className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow cursor-pointer hover:shadow-lg transition-shadow">
                        <div className="flex items-start">
                            <ShieldCheckIcon className={`w-6 h-6 mr-4 flex-shrink-0 ${proc.lockoutTagoutRequired ? 'text-red-500' : 'text-green-500'}`} />
                            <div>
                                <h2 className="font-bold text-gray-800 dark:text-gray-200">{proc.title}</h2>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{proc.description}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {selectedProcedure && (
                <SafetyProcedureDetail procedure={selectedProcedure} onClose={() => setSelectedProcedure(null)} />
            )}
        </div>
    );
};

export default SafetyProceduresScreen;