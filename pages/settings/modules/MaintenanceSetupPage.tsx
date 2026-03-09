
import React, { useState } from 'react';
import SettingsHeader from '../../../components/settings/SettingsHeader';
import { WrenchScrewdriverIcon, TrashIcon, PlusIcon } from '../../../components/icons';
import Modal from '../../../components/Modal';

interface Strategy {
    id: string;
    name: string;
    category: string;
    priority: string;
    permit: string;
    color: string;
    active: boolean;
}

const MaintenanceSetupPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('general');
    
    // --- STRATEGIES STATE ---
    const [strategies, setStrategies] = useState<Strategy[]>([
        { id: '1', name: 'Corrective Maintenance', category: 'Reactive', priority: 'High', permit: 'No', color: '#ef4444', active: true },
        { id: '2', name: 'Preventive Maintenance', category: 'Proactive', priority: 'Medium', permit: 'No', color: '#3b82f6', active: true },
        { id: '3', name: 'Predictive (PdM)', category: 'Proactive', priority: 'High', permit: 'No', color: '#8b5cf6', active: true },
    ]);
    const [isStrategyModalOpen, setIsStrategyModalOpen] = useState(false);
    const [newStrategy, setNewStrategy] = useState<Partial<Strategy>>({ color: '#3b82f6', active: true, permit: 'No', priority: 'Medium' });

    const handleAddStrategy = () => {
        if(!newStrategy.name || !newStrategy.category) return;
        setStrategies([...strategies, { ...newStrategy, id: Date.now().toString() } as Strategy]);
        setIsStrategyModalOpen(false);
        setNewStrategy({ color: '#3b82f6', active: true, permit: 'No', priority: 'Medium' });
    };

    const handleDeleteStrategy = (id: string) => {
        if(confirm('Are you sure you want to delete this strategy?')) {
            setStrategies(strategies.filter(s => s.id !== id));
        }
    };

    // --- FAILURE CODES STATE ---
    const [problemCodes, setProblemCodes] = useState(['Overheating', 'Vibration Excessive', 'Leakage', 'Noise Abnormal', 'No Power']);
    const [newProblem, setNewProblem] = useState('');
    
    const [causeCodes, setCauseCodes] = useState(['Wear and Tear', 'Lack of Lubrication', 'Misalignment', 'Operator Error', 'External Damage']);
    const [newCause, setNewCause] = useState('');

    const [remedyCodes, setRemedyCodes] = useState(['Replaced Component', 'Cleaned & Adjusted', 'Lubricated', 'Calibrated', 'Software Reset']);
    const [newRemedy, setNewRemedy] = useState('');

    const addCode = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, newItem: string, setNewItem: React.Dispatch<React.SetStateAction<string>>) => {
        if (newItem.trim()) {
            setList([...list, newItem.trim()]);
            setNewItem('');
        }
    };

    const deleteCode = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, index: number) => {
        setList(list.filter((_, i) => i !== index));
    };

    const tabs = [
        { id: 'general', label: 'General' },
        { id: 'woTypes', label: 'WO Types & Strategies' },
        { id: 'priorities', label: 'Priorities & SLA' },
        { id: 'failureCodes', label: 'Failure Codes (RCA)' },
        { id: 'automation', label: 'Automation Rules' },
        { id: 'financials', label: 'Financials' }
    ];

    return (
        <div>
            <SettingsHeader title="Maintenance Module Configuration" onSave={() => alert('Maintenance Settings Saved')} saveMessage="" />
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                {/* Tabs */}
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
                    {/* GENERAL TAB */}
                    {activeTab === 'general' && (
                        <div className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Workflow Preferences</h3>
                                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded">
                                        <span className="text-sm text-gray-700 dark:text-gray-300">Allow creation of WOs without Asset assignment</span>
                                        <input type="checkbox" className="toggle" />
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded">
                                        <span className="text-sm text-gray-700 dark:text-gray-300">Enforce "Safety Checklist" before "In Progress"</span>
                                        <input type="checkbox" defaultChecked className="toggle" />
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded">
                                        <span className="text-sm text-gray-700 dark:text-gray-300">Require "Root Cause" for Corrective WOs</span>
                                        <input type="checkbox" defaultChecked className="toggle" />
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded">
                                        <span className="text-sm text-gray-700 dark:text-gray-300">Enable "Technician Self-Assignment"</span>
                                        <input type="checkbox" defaultChecked className="toggle" />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Numbering Series</h3>
                                    <div>
                                        <label className="block text-xs text-gray-500 uppercase">WO Prefix</label>
                                        <input type="text" defaultValue="WO-" className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 uppercase">Next Number</label>
                                        <input type="number" defaultValue="10045" className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 uppercase">PM Prefix</label>
                                        <input type="text" defaultValue="PM-" className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* WO TYPES TAB */}
                    {activeTab === 'woTypes' && (
                        <div>
                            <div className="flex justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Maintenance Strategies</h3>
                                <button onClick={() => setIsStrategyModalOpen(true)} className="flex items-center px-3 py-1 text-xs bg-indigo-600 text-white rounded hover:bg-indigo-700">
                                    <PlusIcon className="w-4 h-4 mr-1" /> Add Strategy
                                </button>
                            </div>
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-100 dark:bg-gray-700 text-xs uppercase text-gray-700 dark:text-gray-300">
                                    <tr>
                                        <th className="p-3">Type Name</th>
                                        <th className="p-3">Category</th>
                                        <th className="p-3">Default Priority</th>
                                        <th className="p-3">Requires Permit?</th>
                                        <th className="p-3">Color Code</th>
                                        <th className="p-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y dark:divide-gray-700 text-gray-700 dark:text-gray-300">
                                    {strategies.map((t) => (
                                        <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="p-3 font-medium">{t.name}</td>
                                            <td className="p-3">{t.category}</td>
                                            <td className="p-3">{t.priority}</td>
                                            <td className="p-3">{t.permit}</td>
                                            <td className="p-3"><div className="w-4 h-4 rounded-full" style={{backgroundColor: t.color}}></div></td>
                                            <td className="p-3 text-right">
                                                <button onClick={() => handleDeleteStrategy(t.id)} className="text-red-500 hover:text-red-700">
                                                    <TrashIcon className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* PRIORITIES & SLA TAB */}
                    {activeTab === 'priorities' && (
                        <div className="space-y-6">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Define response and resolution times based on criticality.</p>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {['Urgent', 'High', 'Medium', 'Low'].map(p => (
                                    <div key={p} className="border rounded-lg p-4 dark:border-gray-700">
                                        <h4 className="font-bold text-indigo-600 dark:text-indigo-400 mb-2">{p} Priority SLA</h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs text-gray-600 dark:text-gray-400">Response Time (Hrs)</label>
                                                <input type="number" className="w-full border rounded p-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white" defaultValue={p === 'Urgent' ? 1 : p === 'High' ? 4 : 24} />
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-600 dark:text-gray-400">Resolution Time (Hrs)</label>
                                                <input type="number" className="w-full border rounded p-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white" defaultValue={p === 'Urgent' ? 4 : p === 'High' ? 24 : 72} />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-xs text-gray-600 dark:text-gray-400">Escalation Email To</label>
                                                <input type="text" className="w-full border rounded p-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="manager@example.com" />
                                            </div>
                                            <div className="col-span-2 flex items-center mt-2">
                                                <input type="checkbox" className="mr-2 rounded text-indigo-600" defaultChecked={p === 'Urgent'} />
                                                <span className="text-xs text-gray-700 dark:text-gray-300">Auto-notify Plant Manager on breach</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* FAILURE CODES TAB */}
                    {activeTab === 'failureCodes' && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Problem Codes */}
                            <div className="border rounded-lg p-4 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <h4 className="font-bold mb-2 text-gray-800 dark:text-gray-200">Problem Codes</h4>
                                <ul className="text-sm space-y-1 mb-2">
                                    {problemCodes.map((code, i) => (
                                        <li key={i} className="p-2 bg-white dark:bg-gray-700 rounded flex justify-between items-center shadow-sm">
                                            <span className="text-gray-700 dark:text-gray-300">{code}</span>
                                            <button onClick={() => deleteCode(problemCodes, setProblemCodes, i)} className="text-red-400 hover:text-red-600"><TrashIcon className="w-3 h-3"/></button>
                                        </li>
                                    ))}
                                </ul>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={newProblem} 
                                        onChange={(e) => setNewProblem(e.target.value)} 
                                        className="flex-1 p-1 text-sm border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
                                        placeholder="New Problem" 
                                    />
                                    <button onClick={() => addCode(problemCodes, setProblemCodes, newProblem, setNewProblem)} className="px-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"><PlusIcon className="w-4 h-4"/></button>
                                </div>
                            </div>

                            {/* Cause Codes */}
                            <div className="border rounded-lg p-4 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <h4 className="font-bold mb-2 text-gray-800 dark:text-gray-200">Cause Codes</h4>
                                <ul className="text-sm space-y-1 mb-2">
                                    {causeCodes.map((code, i) => (
                                        <li key={i} className="p-2 bg-white dark:bg-gray-700 rounded flex justify-between items-center shadow-sm">
                                            <span className="text-gray-700 dark:text-gray-300">{code}</span>
                                            <button onClick={() => deleteCode(causeCodes, setCauseCodes, i)} className="text-red-400 hover:text-red-600"><TrashIcon className="w-3 h-3"/></button>
                                        </li>
                                    ))}
                                </ul>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={newCause} 
                                        onChange={(e) => setNewCause(e.target.value)} 
                                        className="flex-1 p-1 text-sm border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
                                        placeholder="New Cause" 
                                    />
                                    <button onClick={() => addCode(causeCodes, setCauseCodes, newCause, setNewCause)} className="px-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"><PlusIcon className="w-4 h-4"/></button>
                                </div>
                            </div>

                            {/* Remedy Codes */}
                            <div className="border rounded-lg p-4 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <h4 className="font-bold mb-2 text-gray-800 dark:text-gray-200">Remedy Codes</h4>
                                <ul className="text-sm space-y-1 mb-2">
                                    {remedyCodes.map((code, i) => (
                                        <li key={i} className="p-2 bg-white dark:bg-gray-700 rounded flex justify-between items-center shadow-sm">
                                            <span className="text-gray-700 dark:text-gray-300">{code}</span>
                                            <button onClick={() => deleteCode(remedyCodes, setRemedyCodes, i)} className="text-red-400 hover:text-red-600"><TrashIcon className="w-3 h-3"/></button>
                                        </li>
                                    ))}
                                </ul>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={newRemedy} 
                                        onChange={(e) => setNewRemedy(e.target.value)} 
                                        className="flex-1 p-1 text-sm border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
                                        placeholder="New Remedy" 
                                    />
                                    <button onClick={() => addCode(remedyCodes, setRemedyCodes, newRemedy, setNewRemedy)} className="px-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"><PlusIcon className="w-4 h-4"/></button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* AUTOMATION TAB */}
                    {activeTab === 'automation' && (
                        <div className="space-y-4">
                            <div className="border p-4 rounded-lg flex justify-between items-center dark:border-gray-700 bg-white dark:bg-gray-800">
                                <div>
                                    <h4 className="font-bold text-gray-800 dark:text-gray-200">Auto-Assign High Priority</h4>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">If Priority = Urgent, Assign to 'Senior Technician Group'.</p>
                                </div>
                                <input type="checkbox" className="toggle" defaultChecked />
                            </div>
                            <div className="border p-4 rounded-lg flex justify-between items-center dark:border-gray-700 bg-white dark:bg-gray-800">
                                <div>
                                    <h4 className="font-bold text-gray-800 dark:text-gray-200">PM Auto-Generation</h4>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Generate PM WOs 7 days before due date.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input type="number" className="w-16 border p-1 rounded text-xs dark:bg-gray-700 dark:border-gray-600 dark:text-white" defaultValue={7} />
                                    <span className="text-xs text-gray-600 dark:text-gray-300">Days</span>
                                </div>
                            </div>
                            <div className="border p-4 rounded-lg flex justify-between items-center dark:border-gray-700 bg-white dark:bg-gray-800">
                                <div>
                                    <h4 className="font-bold text-gray-800 dark:text-gray-200">Predictive Trigger</h4>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Create WO when Asset Health Score drops below X.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-gray-600 dark:text-gray-300">Score &lt;</span>
                                    <input type="number" className="w-16 border p-1 rounded text-xs dark:bg-gray-700 dark:border-gray-600 dark:text-white" defaultValue={40} />
                                </div>
                            </div>
                             <div className="border p-4 rounded-lg flex justify-between items-center dark:border-gray-700 bg-white dark:bg-gray-800">
                                <div>
                                    <h4 className="font-bold text-gray-800 dark:text-gray-200">Downtime Alert</h4>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Notify Ops Manager if Asset Down > 4 hours.</p>
                                </div>
                                <input type="checkbox" className="toggle" defaultChecked />
                            </div>
                        </div>
                    )}

                    {/* FINANCIALS TAB */}
                    {activeTab === 'financials' && (
                        <div className="max-w-3xl space-y-6">
                            <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                                <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200">Cost Calculations</h3>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Default Labor Rate ($/hr)</label>
                                        <input type="number" defaultValue={60} className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Overtime Multiplier</label>
                                        <input type="number" defaultValue={1.5} step="0.1" className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Currency Symbol</label>
                                        <select className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                            <option value="$">USD ($)</option>
                                            <option value="€">EUR (€)</option>
                                            <option value="£">GBP (£)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tax Rate (%)</label>
                                        <input type="number" defaultValue={0} className="w-full mt-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                                <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-gray-200">Budgets & Cost Centers</h3>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <label className="font-medium text-gray-800 dark:text-gray-200">Enforce Cost Center Selection</label>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Require users to select a cost center for every work order.</p>
                                        </div>
                                        <input type="checkbox" defaultChecked className="toggle" />
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <label className="font-medium text-gray-800 dark:text-gray-200">Budget Overrun Alert</label>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Notify admins when spending exceeds this percentage of the budget.</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input type="number" className="w-16 border p-1 rounded text-xs dark:bg-gray-700 dark:border-gray-600 dark:text-white" defaultValue={90} />
                                            <span className="text-xs text-gray-600 dark:text-gray-300">%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Strategy Modal */}
            {isStrategyModalOpen && (
                <Modal isOpen={true} onClose={() => setIsStrategyModalOpen(false)} title="New Maintenance Strategy">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Strategy Name</label>
                            <input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newStrategy.name || ''} onChange={e => setNewStrategy({...newStrategy, name: e.target.value})} placeholder="e.g., Run-to-Failure" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Category</label>
                            <select className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newStrategy.category} onChange={e => setNewStrategy({...newStrategy, category: e.target.value})}>
                                <option>Reactive</option>
                                <option>Proactive</option>
                                <option>Compliance</option>
                                <option>Project</option>
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium">Priority</label>
                                <select className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newStrategy.priority} onChange={e => setNewStrategy({...newStrategy, priority: e.target.value})}>
                                    <option>Low</option>
                                    <option>Medium</option>
                                    <option>High</option>
                                    <option>Urgent</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Requires Permit?</label>
                                <select className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newStrategy.permit} onChange={e => setNewStrategy({...newStrategy, permit: e.target.value})}>
                                    <option>No</option>
                                    <option>Yes</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Color Code</label>
                            <input type="color" className="w-full h-10 p-1 border rounded dark:bg-gray-700 dark:border-gray-600" value={newStrategy.color} onChange={e => setNewStrategy({...newStrategy, color: e.target.value})} />
                        </div>
                        <div className="flex justify-end pt-4 border-t dark:border-gray-700 space-x-2">
                            <button onClick={() => setIsStrategyModalOpen(false)} className="px-4 py-2 text-sm bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-white">Cancel</button>
                            <button onClick={handleAddStrategy} className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Add Strategy</button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default MaintenanceSetupPage;
