
import React, { useState } from 'react';
import SettingsHeader from '../../../components/settings/SettingsHeader';
import { PlusIcon, TrashIcon } from '../../../components/icons';
import Modal from '../../../components/Modal';

interface AssetCategory {
    id: string;
    name: string;
    life: string;
    dep: string;
    attrs: string;
}

const AssetSetupPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('hierarchy');
    
    // --- CATEGORIES STATE ---
    const [categories, setCategories] = useState<AssetCategory[]>([
        { id: '1', name: 'HVAC Equipment', life: '10 Years', dep: 'Straight Line', attrs: 'Cooling Capacity, Refrigerant Type' },
        { id: '2', name: 'Production Machinery', life: '15 Years', dep: 'Declining Balance', attrs: 'RPM, Power Rating, Voltage' },
        { id: '3', name: 'Fleet / Vehicles', life: '5 Years', dep: 'Straight Line', attrs: 'License Plate, VIN, Fuel Type' },
        { id: '4', name: 'IT Infrastructure', life: '3 Years', dep: 'Straight Line', attrs: 'IP Address, OS, MAC Address' },
        { id: '5', name: 'Facilities', life: '25 Years', dep: 'Straight Line', attrs: 'Square Footage, Occupancy Limit' },
    ]);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [newCategory, setNewCategory] = useState<Partial<AssetCategory>>({ dep: 'Straight Line' });

    const handleAddCategory = () => {
        if(!newCategory.name) return;
        setCategories([...categories, { ...newCategory, id: Date.now().toString() } as AssetCategory]);
        setIsCategoryModalOpen(false);
        setNewCategory({ dep: 'Straight Line' });
    }

    const handleDeleteCategory = (id: string) => {
        if(confirm("Delete this asset category?")) {
            setCategories(categories.filter(c => c.id !== id));
        }
    }

    // --- METERS STATE ---
    const [meters, setMeters] = useState(['Running Hours', 'Odometer (KM)', 'Temperature (C)', 'Pressure (PSI)', 'Vibration (mm/s)', 'Cycles (Count)', 'Fuel Level (L)']);
    const [isMeterInputVisible, setIsMeterInputVisible] = useState(false);
    const [newMeter, setNewMeter] = useState('');

    const handleAddMeter = () => {
        if(newMeter.trim()) {
            setMeters([...meters, newMeter.trim()]);
            setNewMeter('');
            setIsMeterInputVisible(false);
        }
    }

    const handleDeleteMeter = (index: number) => {
        setMeters(meters.filter((_, i) => i !== index));
    }

    const tabs = [
        { id: 'hierarchy', label: 'Tree & Hierarchy' },
        { id: 'categories', label: 'Asset Categories' },
        { id: 'criticality', label: 'Criticality Matrix' },
        { id: 'meters', label: 'Meters & Sensors' },
        { id: 'depreciation', label: 'Depreciation' },
        { id: 'tags', label: 'QR & Tags' }
    ];

    return (
        <div>
            <SettingsHeader title="Asset Management Configuration" onSave={() => alert('Asset Settings Saved')} saveMessage="" />
            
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
                    {activeTab === 'hierarchy' && (
                        <div className="space-y-6">
                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                <h4 className="font-bold text-blue-800 dark:text-blue-200">Structure Rules</h4>
                                <p className="text-xs text-blue-600 dark:text-blue-300 mb-4">Define the depth and logic of your Functional Location / Asset tree.</p>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">Max Tree Depth</label>
                                        <select className="w-full mt-1 p-2 rounded border dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                            <option>3 Levels (Loc > Asset > Part)</option>
                                            <option>5 Levels (Site > Building > Loc > Asset > Part)</option>
                                            <option selected>Unlimited</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">Strict Hierarchy?</label>
                                        <div className="mt-2">
                                            <label className="inline-flex items-center">
                                                <input type="checkbox" defaultChecked className="form-checkbox rounded text-indigo-600" />
                                                <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Assets must belong to a Location</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <h4 className="font-bold mb-2 text-gray-800 dark:text-gray-200">Functional Location Types</h4>
                                <div className="space-y-2">
                                    {['Site / Plant', 'Building / Facility', 'Floor / Zone', 'Room / Area', 'Production Line'].map(loc => (
                                        <div key={loc} className="flex items-center justify-between p-2 border rounded dark:border-gray-700">
                                            <span className="text-sm text-gray-700 dark:text-gray-300">{loc}</span>
                                            <div className="flex gap-2">
                                                <span className="px-2 py-0.5 bg-gray-200 text-xs rounded cursor-pointer hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Edit</span>
                                                <input type="checkbox" defaultChecked className="rounded text-indigo-600" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'categories' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">Asset Categories</h3>
                                <button onClick={() => setIsCategoryModalOpen(true)} className="flex items-center px-3 py-1 bg-indigo-600 text-white rounded text-xs hover:bg-indigo-700">
                                    <PlusIcon className="w-4 h-4 mr-1"/> New Category
                                </button>
                            </div>
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-100 dark:bg-gray-700 text-xs uppercase text-gray-700 dark:text-gray-300">
                                    <tr>
                                        <th className="p-3">Category Name</th>
                                        <th className="p-3">Default Useful Life</th>
                                        <th className="p-3">Depreciation</th>
                                        <th className="p-3">Attributes</th>
                                        <th className="p-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y dark:divide-gray-700 text-gray-700 dark:text-gray-300">
                                    {categories.map((c) => (
                                        <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="p-3 font-medium">{c.name}</td>
                                            <td className="p-3">{c.life}</td>
                                            <td className="p-3">{c.dep}</td>
                                            <td className="p-3 text-xs text-gray-500 dark:text-gray-400">{c.attrs}</td>
                                            <td className="p-3 text-right">
                                                <button onClick={() => handleDeleteCategory(c.id)} className="text-red-500 hover:text-red-700"><TrashIcon className="w-4 h-4"/></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'criticality' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div>
                                    <h4 className="font-bold mb-4 text-gray-800 dark:text-gray-200">Criticality Scoring Factors</h4>
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-left border-b dark:border-gray-700"><th className="text-gray-700 dark:text-gray-300">Factor</th><th className="text-gray-700 dark:text-gray-300">Weight (1-10)</th></tr>
                                        </thead>
                                        <tbody className="divide-y dark:divide-gray-700 text-gray-700 dark:text-gray-300">
                                            <tr><td className="py-2">Safety Impact</td><td><input type="number" className="w-16 border rounded p-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white" defaultValue={10} /></td></tr>
                                            <tr><td className="py-2">Production Impact</td><td><input type="number" className="w-16 border rounded p-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white" defaultValue={8} /></td></tr>
                                            <tr><td className="py-2">Quality Impact</td><td><input type="number" className="w-16 border rounded p-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white" defaultValue={6} /></td></tr>
                                            <tr><td className="py-2">Maintenance Cost</td><td><input type="number" className="w-16 border rounded p-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white" defaultValue={4} /></td></tr>
                                            <tr><td className="py-2">Frequency of Failure</td><td><input type="number" className="w-16 border rounded p-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white" defaultValue={5} /></td></tr>
                                        </tbody>
                                    </table>
                                </div>
                                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded">
                                    <h4 className="font-bold mb-4 text-gray-800 dark:text-gray-200">Score Thresholds (ABC)</h4>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="flex justify-between text-sm text-gray-700 dark:text-gray-300"><span className="font-bold text-red-600">Class A (Critical)</span> <span>Score &gt; 80</span></label>
                                            <input type="range" className="w-full accent-red-600" min="0" max="100" defaultValue="80" />
                                        </div>
                                        <div>
                                            <label className="flex justify-between text-sm text-gray-700 dark:text-gray-300"><span className="font-bold text-yellow-600">Class B (Important)</span> <span>Score 50 - 79</span></label>
                                            <input type="range" className="w-full accent-yellow-600" min="0" max="100" defaultValue="50" />
                                        </div>
                                        <div>
                                            <label className="flex justify-between text-sm text-gray-700 dark:text-gray-300"><span className="font-bold text-green-600">Class C (Standard)</span> <span>Score &lt; 50</span></label>
                                            <div className="h-2 bg-green-200 rounded w-full mt-2"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'meters' && (
                        <div className="space-y-4">
                            <h4 className="font-bold text-gray-800 dark:text-gray-200">Meter Reading Types</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {meters.map((m, i) => (
                                    <div key={i} className="border rounded p-3 dark:border-gray-700 hover:shadow-md transition-shadow bg-white dark:bg-gray-800 relative group">
                                        <button onClick={() => handleDeleteMeter(i)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <TrashIcon className="w-4 h-4"/>
                                        </button>
                                        <div className="flex justify-between mb-2 pr-6">
                                            <span className="font-semibold text-sm text-gray-800 dark:text-gray-200">{m}</span>
                                            <input type="checkbox" defaultChecked className="rounded text-indigo-600" />
                                        </div>
                                        <div className="text-xs space-y-1 text-gray-500 dark:text-gray-400">
                                            <div className="flex justify-between"><span>Continuous:</span> <span>Yes</span></div>
                                            <div className="flex justify-between"><span>Rollover:</span> <span>999999</span></div>
                                            <div className="flex justify-between"><span>Avg Daily:</span> <span>Auto</span></div>
                                        </div>
                                    </div>
                                ))}
                                {isMeterInputVisible ? (
                                    <div className="border border-dashed rounded p-3 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800/50">
                                        <input 
                                            autoFocus
                                            type="text" 
                                            className="w-full p-1 text-xs border rounded mb-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                            placeholder="Name (Unit)"
                                            value={newMeter}
                                            onChange={e => setNewMeter(e.target.value)}
                                            onKeyDown={e => { if(e.key === 'Enter') handleAddMeter(); }}
                                        />
                                        <div className="flex gap-2">
                                            <button onClick={() => setIsMeterInputVisible(false)} className="text-xs text-gray-500">Cancel</button>
                                            <button onClick={handleAddMeter} className="text-xs bg-indigo-600 text-white px-2 py-1 rounded">Add</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div onClick={() => setIsMeterInputVisible(true)} className="border border-dashed rounded p-3 flex items-center justify-center text-gray-400 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 min-h-[100px]">
                                        <span className="flex items-center"><PlusIcon className="w-4 h-4 mr-1"/> Add Meter Type</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'depreciation' && (
                        <div className="max-w-3xl space-y-6">
                            <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">Global Depreciation Settings</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Fiscal Year Start</label>
                                    <select className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                        <option>January 1st</option>
                                        <option>April 1st</option>
                                        <option>July 1st</option>
                                        <option>October 1st</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Default Salvage Value (%)</label>
                                    <input type="number" defaultValue={10} className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Calculation Frequency</label>
                                    <select className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                        <option>Monthly</option>
                                        <option>Quarterly</option>
                                        <option>Annually</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Depreciation Threshold ($)</label>
                                    <p className="text-xs text-gray-500 mb-1">Assets below this value are expensed immediately.</p>
                                    <input type="number" defaultValue={500} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'tags' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200 mb-4">Tag Generation Configuration</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tag Format</label>
                                        <select className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                            <option>QR Code (URL)</option>
                                            <option>QR Code (Asset ID only)</option>
                                            <option>Barcode (Code 128)</option>
                                            <option>Data Matrix</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Fields to Include on Label</label>
                                        <div className="mt-2 space-y-2">
                                            <label className="flex items-center"><input type="checkbox" defaultChecked className="mr-2 rounded text-indigo-600" /> <span className="text-gray-700 dark:text-gray-300">Asset Name</span></label>
                                            <label className="flex items-center"><input type="checkbox" defaultChecked className="mr-2 rounded text-indigo-600" /> <span className="text-gray-700 dark:text-gray-300">Asset ID / Serial</span></label>
                                            <label className="flex items-center"><input type="checkbox" defaultChecked className="mr-2 rounded text-indigo-600" /> <span className="text-gray-700 dark:text-gray-300">Location</span></label>
                                            <label className="flex items-center"><input type="checkbox" className="mr-2 rounded text-indigo-600" /> <span className="text-gray-700 dark:text-gray-300">Company Logo</span></label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="p-6 bg-gray-100 dark:bg-gray-700 rounded-lg flex flex-col items-center justify-center">
                                <h4 className="text-sm font-bold text-gray-500 dark:text-gray-300 mb-4 uppercase tracking-wider">Preview</h4>
                                <div className="w-64 h-40 bg-white p-4 rounded shadow-md border border-gray-300 flex flex-col items-center justify-center text-center">
                                    <img 
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=MaintPro-Sample`}
                                        alt="QR Preview"
                                        className="w-20 h-20 mb-2"
                                    />
                                    <p className="font-bold text-sm">CNC Lathe TX-500</p>
                                    <p className="text-xs text-gray-500">ID: A00001</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Category Modal */}
            {isCategoryModalOpen && (
                <Modal isOpen={true} onClose={() => setIsCategoryModalOpen(false)} title="New Asset Category">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Category Name</label>
                            <input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newCategory.name || ''} onChange={e => setNewCategory({...newCategory, name: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Default Useful Life</label>
                            <input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" placeholder="e.g. 5 Years" value={newCategory.life || ''} onChange={e => setNewCategory({...newCategory, life: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Depreciation Method</label>
                            <select className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newCategory.dep} onChange={e => setNewCategory({...newCategory, dep: e.target.value})}>
                                <option>Straight Line</option>
                                <option>Declining Balance</option>
                                <option>None</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Custom Attributes (comma sep)</label>
                            <input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" placeholder="Color, Voltage, etc." value={newCategory.attrs || ''} onChange={e => setNewCategory({...newCategory, attrs: e.target.value})} />
                        </div>
                        <div className="flex justify-end pt-4 border-t dark:border-gray-700 space-x-2">
                            <button onClick={() => setIsCategoryModalOpen(false)} className="px-4 py-2 text-sm bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-white">Cancel</button>
                            <button onClick={handleAddCategory} className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Add Category</button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default AssetSetupPage;
