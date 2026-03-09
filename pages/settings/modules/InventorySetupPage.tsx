
import React, { useState } from 'react';
import SettingsHeader from '../../../components/settings/SettingsHeader';
import { PlusIcon, TrashIcon } from '../../../components/icons';
import Modal from '../../../components/Modal';

interface Warehouse {
    id: string;
    name: string;
    code: string;
    bins: number;
    type: string;
}

const InventorySetupPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('general');
    
    // --- WAREHOUSES STATE ---
    const [warehouses, setWarehouses] = useState<Warehouse[]>([
        { id: '1', name: 'Main Warehouse', code: 'WH-01', bins: 1450, type: 'Physical' },
        { id: '2', name: 'Production Floor A', code: 'WH-02', bins: 200, type: 'WIP' },
        { id: '3', name: 'Spares Depot', code: 'WH-03', bins: 500, type: 'Physical' },
        { id: '4', name: 'Scrap Yard', code: 'WH-09', bins: 1, type: 'Scrap' },
        { id: '5', name: 'Service Van 1', code: 'VAN-01', bins: 1, type: 'Mobile' },
    ]);
    const [isWhModalOpen, setIsWhModalOpen] = useState(false);
    const [newWh, setNewWh] = useState<Partial<Warehouse>>({ type: 'Physical', bins: 0 });

    const handleAddWarehouse = () => {
        if(!newWh.name || !newWh.code) return;
        setWarehouses([...warehouses, { ...newWh, id: Date.now().toString() } as Warehouse]);
        setIsWhModalOpen(false);
        setNewWh({ type: 'Physical', bins: 0 });
    }

    const handleDeleteWarehouse = (id: string) => {
        if(confirm("Delete this warehouse?")) {
            setWarehouses(warehouses.filter(w => w.id !== id));
        }
    }

    const tabs = [
        { id: 'general', label: 'General & Units' },
        { id: 'warehouses', label: 'Warehouses & Bins' },
        { id: 'valuation', label: 'Valuation & Costing' },
        { id: 'stockRules', label: 'Stock & Reordering' },
        { id: 'cycleCount', label: 'Cycle Counting' }
    ];

    return (
        <div>
            <SettingsHeader title="Inventory Configuration" onSave={() => alert('Inventory Settings Saved')} saveMessage="" />
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <div className="border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
                    <nav className="-mb-px flex">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm transition-colors ${
                                    activeTab === tab.id
                                        ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="p-6 max-w-7xl mx-auto">
                    {activeTab === 'general' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h3 className="font-bold mb-4 text-lg text-gray-800 dark:text-gray-200">Base Configuration</h3>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center border-b dark:border-gray-700 pb-2">
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Allow Negative Stock</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Permit issuing parts even if quantity is 0.</p>
                                        </div>
                                        <input type="checkbox" className="toggle" />
                                    </div>
                                    <div className="flex justify-between items-center border-b dark:border-gray-700 pb-2">
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Strict Serial Number Tracking</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Require S/N for all transactions on serialized items.</p>
                                        </div>
                                        <input type="checkbox" className="toggle" defaultChecked />
                                    </div>
                                    <div className="flex justify-between items-center border-b dark:border-gray-700 pb-2">
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Enforce Batch/Lot Management</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Track expiration dates and batches.</p>
                                        </div>
                                        <input type="checkbox" className="toggle" />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h3 className="font-bold mb-4 text-lg text-gray-800 dark:text-gray-200">Unit of Measure (UoM)</h3>
                                <div className="border rounded dark:border-gray-700 overflow-hidden">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                            <tr><th className="p-2">Code</th><th className="p-2">Name</th><th className="p-2">Base Unit?</th></tr>
                                        </thead>
                                        <tbody className="text-gray-700 dark:text-gray-300">
                                            <tr><td className="p-2">EA</td><td className="p-2">Each</td><td className="p-2">Yes</td></tr>
                                            <tr><td className="p-2">BOX</td><td className="p-2">Box (10)</td><td className="p-2">No</td></tr>
                                            <tr><td className="p-2">KG</td><td className="p-2">Kilogram</td><td className="p-2">Yes</td></tr>
                                            <tr><td className="p-2">L</td><td className="p-2">Liter</td><td className="p-2">Yes</td></tr>
                                            <tr><td className="p-2">M</td><td className="p-2">Meter</td><td className="p-2">Yes</td></tr>
                                        </tbody>
                                    </table>
                                    <div className="p-2 bg-gray-50 dark:bg-gray-700 text-center text-xs text-indigo-600 dark:text-indigo-400 cursor-pointer font-bold hover:underline">Manage UoM Groups</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'warehouses' && (
                        <div className="space-y-6">
                            <div className="flex justify-end">
                                <button onClick={() => setIsWhModalOpen(true)} className="flex items-center px-3 py-1 bg-indigo-600 text-white text-xs rounded hover:bg-indigo-700">
                                    <PlusIcon className="w-4 h-4 mr-1"/> Add Warehouse
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {warehouses.map((wh, i) => (
                                    <div key={wh.id} className="border rounded p-4 dark:border-gray-700 shadow-sm bg-white dark:bg-gray-800 relative group">
                                        <button onClick={() => handleDeleteWarehouse(wh.id)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <TrashIcon className="w-4 h-4"/>
                                        </button>
                                        <div className="flex justify-between items-start mb-2 pr-6">
                                            <h4 className="font-bold text-lg text-gray-800 dark:text-gray-200">{wh.name}</h4>
                                            <span className="px-2 py-0.5 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300 text-xs rounded-full">{wh.code}</span>
                                        </div>
                                        <div className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                                            <p>Type: {wh.type}</p>
                                            <p>Bin Locations: {wh.bins}</p>
                                            <p>Default Receiving: {i === 0 ? 'Yes' : 'No'}</p>
                                        </div>
                                        <div className="mt-4 pt-2 border-t dark:border-gray-600 flex gap-2">
                                            <button className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">Config Bins</button>
                                            <button className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">Restrictions</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'valuation' && (
                        <div className="max-w-3xl">
                            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded mb-6">
                                <h4 className="font-bold text-yellow-800 dark:text-yellow-200">Warning</h4>
                                <p className="text-sm text-yellow-700 dark:text-yellow-300">Changing the global valuation method may require a journal entry adjustment and stock revaluation run.</p>
                            </div>
                            
                            <h3 className="font-bold mb-4 text-gray-800 dark:text-gray-200">Default Costing Method</h3>
                            <div className="space-y-3 mb-8">
                                <label className="flex items-center p-3 border rounded cursor-pointer dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <input type="radio" name="valuation" className="h-4 w-4 text-indigo-600" defaultChecked />
                                    <div className="ml-3">
                                        <span className="block font-medium text-gray-800 dark:text-gray-200">Moving Average (MAP)</span>
                                        <span className="block text-xs text-gray-500 dark:text-gray-400">Updates unit cost dynamically upon receipt. Best for stable pricing.</span>
                                    </div>
                                </label>
                                <label className="flex items-center p-3 border rounded cursor-pointer dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <input type="radio" name="valuation" className="h-4 w-4 text-indigo-600" />
                                    <div className="ml-3">
                                        <span className="block font-medium text-gray-800 dark:text-gray-200">Standard Costing</span>
                                        <span className="block text-xs text-gray-500 dark:text-gray-400">Fixed cost per item. Variances posted to G/L. Best for manufacturing.</span>
                                    </div>
                                </label>
                                <label className="flex items-center p-3 border rounded cursor-pointer dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                                    <input type="radio" name="valuation" className="h-4 w-4 text-indigo-600" />
                                    <div className="ml-3">
                                        <span className="block font-medium text-gray-800 dark:text-gray-200">FIFO (First-In, First-Out)</span>
                                        <span className="block text-xs text-gray-500 dark:text-gray-400">Uses distinct cost layers. Best for perishable or tracking actual batch costs.</span>
                                    </div>
                                </label>
                            </div>
                        </div>
                    )}

                    {activeTab === 'stockRules' && (
                        <div className="max-w-3xl space-y-6">
                            <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                                <h3 className="font-bold mb-4 text-gray-800 dark:text-gray-200">Safety Stock Logic</h3>
                                <div className="space-y-3">
                                    <label className="flex items-center space-x-2">
                                        <input type="radio" name="safetyStock" defaultChecked className="text-indigo-600" />
                                        <span className="text-sm text-gray-700 dark:text-gray-300">Static Manual Value (User defined per item)</span>
                                    </label>
                                    <label className="flex items-center space-x-2">
                                        <input type="radio" name="safetyStock" className="text-indigo-600" />
                                        <span className="text-sm text-gray-700 dark:text-gray-300">Dynamic (Based on historical usage)</span>
                                    </label>
                                </div>
                                <div className="mt-4 pl-6 text-sm text-gray-600 dark:text-gray-400">
                                    <label className="block mb-1">Calculation Period (Months)</label>
                                    <input type="number" defaultValue={3} className="w-20 p-1 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                </div>
                            </div>

                            <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                                <h3 className="font-bold mb-4 text-gray-800 dark:text-gray-200">Reordering Defaults</h3>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Default Lead Time (Days)</label>
                                        <input type="number" defaultValue={7} className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Auto-Create Purchase Requests</label>
                                        <div className="mt-2">
                                            <input type="checkbox" className="toggle" defaultChecked />
                                            <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">When stock hits Reorder Point</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'cycleCount' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">ABC Analysis Configuration</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Define item classification for cycle counting frequency.</p>
                                </div>
                                <button className="px-3 py-1 bg-indigo-600 text-white rounded text-xs hover:bg-indigo-700">Run ABC Analysis Now</button>
                            </div>

                            <table className="w-full text-sm text-left border rounded overflow-hidden dark:border-gray-700">
                                <thead className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                    <tr>
                                        <th className="p-3">Class</th>
                                        <th className="p-3">Description</th>
                                        <th className="p-3">Value Contribution (%)</th>
                                        <th className="p-3">Count Frequency</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 divide-y dark:divide-gray-700">
                                    <tr>
                                        <td className="p-3 font-bold text-green-600">A</td>
                                        <td className="p-3">High Value / Critical</td>
                                        <td className="p-3">Top 20%</td>
                                        <td className="p-3">
                                            <select className="p-1 border rounded dark:bg-gray-700 dark:border-gray-600">
                                                <option>Monthly</option>
                                                <option>Weekly</option>
                                                <option>Quarterly</option>
                                            </select>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="p-3 font-bold text-yellow-600">B</td>
                                        <td className="p-3">Medium Value</td>
                                        <td className="p-3">Next 30%</td>
                                        <td className="p-3">
                                            <select className="p-1 border rounded dark:bg-gray-700 dark:border-gray-600">
                                                <option>Quarterly</option>
                                                <option>Bi-Annually</option>
                                                <option>Monthly</option>
                                            </select>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="p-3 font-bold text-gray-500">C</td>
                                        <td className="p-3">Low Value</td>
                                        <td className="p-3">Bottom 50%</td>
                                        <td className="p-3">
                                            <select className="p-1 border rounded dark:bg-gray-700 dark:border-gray-600">
                                                <option>Annually</option>
                                                <option>Bi-Annually</option>
                                                <option>Never</option>
                                            </select>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Warehouse Modal */}
            {isWhModalOpen && (
                <Modal isOpen={true} onClose={() => setIsWhModalOpen(false)} title="Create New Warehouse">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Warehouse Name</label>
                            <input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newWh.name || ''} onChange={e => setNewWh({...newWh, name: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Warehouse Code</label>
                            <input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newWh.code || ''} onChange={e => setNewWh({...newWh, code: e.target.value})} placeholder="e.g. WH-05" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Type</label>
                            <select className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newWh.type} onChange={e => setNewWh({...newWh, type: e.target.value})}>
                                <option>Physical</option>
                                <option>WIP</option>
                                <option>Scrap</option>
                                <option>Mobile</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Bin Location Capacity (Est)</label>
                            <input type="number" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newWh.bins} onChange={e => setNewWh({...newWh, bins: parseInt(e.target.value)})} />
                        </div>
                        <div className="flex justify-end pt-4 border-t dark:border-gray-700 space-x-2">
                            <button onClick={() => setIsWhModalOpen(false)} className="px-4 py-2 text-sm bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-white">Cancel</button>
                            <button onClick={handleAddWarehouse} className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Create</button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default InventorySetupPage;
