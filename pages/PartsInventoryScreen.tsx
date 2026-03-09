import React, { useEffect, useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { fetchParts, fetchMachines } from '../services/mockApiService';
import { Part, Machine } from '../types';
import PartDetail from '../components/PartDetail';
import { PlusIcon } from '../components/icons';

const PartsInventoryScreen: React.FC = () => {
    const [parts, setParts] = useState<Part[]>([]);
    const [machines, setMachines] = useState<Machine[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedPart, setSelectedPart] = useState<Part | null>(null);
    const [filter, setFilter] = useState('');
    
    const location = useLocation();
    const initialFilters = location.state?.filters;

    useEffect(() => {
        const loadData = async () => {
            try {
                const [partsData, machinesData] = await Promise.all([
                    fetchParts(),
                    fetchMachines()
                ]);
                setParts(partsData);
                setMachines(machinesData);
            } catch (error) {
                console.error("Failed to fetch parts data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const filteredParts = useMemo(() => {
        let filtered = parts.filter(part =>
            part.name.toLowerCase().includes(filter.toLowerCase()) ||
            part.itemCode.toLowerCase().includes(filter.toLowerCase())
        );

        if (initialFilters?.lowStock) {
            filtered = filtered.filter(part => part.quantityInStock <= part.reorderPoint);
        }
        
        return filtered;
    }, [parts, filter, initialFilters]);

    const getStockLevelColor = (part: Part) => {
        if (part.quantityInStock <= 0) return 'text-red-500 font-bold';
        if (part.quantityInStock <= part.reorderPoint) return 'text-yellow-500 font-bold';
        return 'text-green-500';
    };

    if (loading) return <div className="dark:text-gray-300">Loading parts inventory...</div>;

    return (
        <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                <h1 className="text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">Parts Inventory</h1>
                 <div className="flex items-center mt-4 sm:mt-0">
                    <input
                        type="text"
                        placeholder="Search parts..."
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 text-sm border rounded-md bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                    <button className="flex items-center ml-4 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                        <PlusIcon className="mr-2" />
                        New Part
                    </button>
                 </div>
            </div>
            
            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Item Code</th>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">In Stock</th>
                            <th scope="col" className="px-6 py-3">Reorder Point</th>
                            <th scope="col" className="px-6 py-3">Location</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredParts.map(part => (
                            <tr key={part.id} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer" onClick={() => setSelectedPart(part)}>
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{part.itemCode}</td>
                                <td className="px-6 py-4">{part.name}</td>
                                <td className={`px-6 py-4 ${getStockLevelColor(part)}`}>{part.quantityInStock}</td>
                                <td className="px-6 py-4">{part.reorderPoint}</td>
                                <td className="px-6 py-4">{part.location}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {selectedPart && (
                <PartDetail 
                    part={selectedPart}
                    machines={machines}
                    onClose={() => setSelectedPart(null)}
                />
            )}
        </div>
    );
};

export default PartsInventoryScreen;