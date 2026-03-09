
import React, { useState } from 'react';
import SettingsHeader from '../../../components/settings/SettingsHeader';
import { PlusIcon, TrashIcon } from '../../../components/icons';
import Modal from '../../../components/Modal';

interface PermitType {
    id: string;
    title: string;
    req: string;
    approvers: string;
    validity: string;
}

interface PPEItem {
    id: string;
    name: string;
    cat: string;
    std: string;
    stock: boolean;
}

interface AuditTemplate {
    id: string;
    name: string;
    freq: string;
    role: string;
    items: number;
}

const SafetySetupPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState('permits');
    
    // --- PERMITS STATE ---
    const [permits, setPermits] = useState<PermitType[]>([
        { id: '1', title: 'Hot Work Permit', req: 'Welding, Grinding, Cutting', approvers: 'Safety Officer', validity: 'Shift only' },
        { id: '2', title: 'Confined Space Entry', req: 'Tanks, Pits, Silos', approvers: 'Plant Mgr + Safety Officer', validity: '8 Hours' },
        { id: '3', title: 'Electrical High Voltage', req: '> 400V Work', approvers: 'Chief Electrician', validity: 'Task duration' },
        { id: '4', title: 'Working at Height', req: '> 2 meters', approvers: 'Supervisor', validity: 'Shift only' },
        { id: '5', title: 'Excavation', req: 'Digging > 1m', approvers: 'Civil Eng', validity: '7 Days' },
    ]);
    const [isPermitModalOpen, setIsPermitModalOpen] = useState(false);
    const [newPermit, setNewPermit] = useState<Partial<PermitType>>({});

    const handleAddPermit = () => {
        if(!newPermit.title) return;
        setPermits([...permits, { ...newPermit, id: Date.now().toString() } as PermitType]);
        setIsPermitModalOpen(false);
        setNewPermit({});
    };
    const handleDeletePermit = (id: string) => setPermits(permits.filter(p => p.id !== id));

    // --- PPE STATE ---
    const [ppeItems, setPpeItems] = useState<PPEItem[]>([
        { id: '1', name: 'Safety Helmet', cat: 'Head', std: 'ANSI Z89.1', stock: true },
        { id: '2', name: 'Safety Glasses (Clear)', cat: 'Eye', std: 'ANSI Z87.1', stock: true },
        { id: '3', name: 'Ear Plugs (Disposable)', cat: 'Hearing', std: 'NRR 33dB', stock: true },
        { id: '4', name: 'High-Vis Vest', cat: 'Body', std: 'ANSI Class 2', stock: true },
        { id: '5', name: 'Steel Toe Boots', cat: 'Foot', std: 'ASTM F2413', stock: false },
        { id: '6', name: 'Cut-Resistant Gloves', cat: 'Hand', std: 'ANSI A4', stock: true },
        { id: '7', name: 'Respirator (N95)', cat: 'Respiratory', std: 'NIOSH', stock: true },
    ]);
    const [isPpeModalOpen, setIsPpeModalOpen] = useState(false);
    const [newPpe, setNewPpe] = useState<Partial<PPEItem>>({ stock: true });

    const handleAddPpe = () => {
        if(!newPpe.name) return;
        setPpeItems([...ppeItems, { ...newPpe, id: Date.now().toString() } as PPEItem]);
        setIsPpeModalOpen(false);
        setNewPpe({ stock: true });
    };
    const handleDeletePpe = (id: string) => setPpeItems(ppeItems.filter(p => p.id !== id));

    // --- AUDIT STATE ---
    const [audits, setAudits] = useState<AuditTemplate[]>([
        { id: '1', name: 'Monthly Shop Floor Walk', freq: 'Monthly', role: 'Plant Manager', items: 25 },
        { id: '2', name: 'Fire Extinguisher Inspection', freq: 'Monthly', role: 'Safety Officer', items: 12 },
        { id: '3', name: 'Electrical Panel Audit', freq: 'Quarterly', role: 'Chief Electrician', items: 40 },
        { id: '4', name: 'PPE Compliance Check', freq: 'Weekly', role: 'Supervisor', items: 10 },
        { id: '5', name: 'Annual ISO 45001 Review', freq: 'Annually', role: 'External Auditor', items: 150 },
    ]);
    const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
    const [newAudit, setNewAudit] = useState<Partial<AuditTemplate>>({});

    const handleAddAudit = () => {
        if(!newAudit.name) return;
        setAudits([...audits, { ...newAudit, id: Date.now().toString(), items: 0 } as AuditTemplate]);
        setIsAuditModalOpen(false);
        setNewAudit({});
    };
    const handleDeleteAudit = (id: string) => setAudits(audits.filter(a => a.id !== id));

    // --- INCIDENT CATS ---
    const [incidents, setIncidents] = useState(['Injury / Illness', 'Near Miss', 'Environmental Spill', 'Property Damage', 'Fire / Explosion', 'Security Breach', 'Vehicle Accident']);
    const [newIncident, setNewIncident] = useState('');
    
    const addIncident = () => { if(newIncident.trim()){ setIncidents([...incidents, newIncident.trim()]); setNewIncident(''); }};
    const deleteIncident = (i: number) => setIncidents(incidents.filter((_, idx) => idx !== i));

    const tabs = [
        { id: 'permits', label: 'Permit to Work (PTW)' },
        { id: 'incidents', label: 'Incident Configuration' },
        { id: 'risk', label: 'Risk Matrix' },
        { id: 'ppe', label: 'PPE Standards' },
        { id: 'audit', label: 'Audits & Compliance' }
    ];

    return (
        <div>
            <SettingsHeader title="Safety & Compliance Configuration" onSave={() => alert('Safety Settings Saved')} saveMessage="" />
            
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
                    {activeTab === 'permits' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">Work Permit Types</h3>
                                <button onClick={() => setIsPermitModalOpen(true)} className="flex items-center px-3 py-1 bg-indigo-600 text-white rounded text-xs hover:bg-indigo-700">
                                    <PlusIcon className="w-4 h-4 mr-1" /> Create Permit Type
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {permits.map((p, i) => (
                                    <div key={p.id} className="border p-4 rounded-lg dark:border-gray-700 relative hover:shadow-sm transition-shadow bg-white dark:bg-gray-800 group">
                                        <div className="absolute top-4 right-4 flex items-center gap-2">
                                            <input type="checkbox" className="toggle" defaultChecked />
                                            <button onClick={() => handleDeletePermit(p.id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><TrashIcon className="w-4 h-4"/></button>
                                        </div>
                                        <h4 className="font-bold text-indigo-600 dark:text-indigo-400 text-lg mb-2">{p.title}</h4>
                                        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                                            <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Trigger:</span> <span>{p.req}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Approvers:</span> <span>{p.approvers}</span></div>
                                            <div className="flex justify-between"><span className="text-gray-500 dark:text-gray-400">Max Validity:</span> <span>{p.validity}</span></div>
                                        </div>
                                        <div className="mt-4 pt-3 border-t dark:border-gray-600 flex gap-3 text-xs font-semibold text-indigo-500 dark:text-indigo-400">
                                            <button className="hover:underline">Edit Checklist</button>
                                            <button className="hover:underline">Workflow</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'risk' && (
                        <div>
                            <h3 className="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200">Risk Assessment Matrix (RAM)</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Configure the calculation logic for Risk Priority Numbers (RPN).</p>
                            
                            <div className="overflow-x-auto">
                                <table className="w-full text-center text-sm border-collapse border dark:border-gray-700">
                                    <thead>
                                        <tr>
                                            <th className="border p-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200">Severity \ Likelihood</th>
                                            <th className="border p-2 bg-gray-50 dark:bg-gray-800/50 dark:text-gray-300">1. Rare</th>
                                            <th className="border p-2 bg-gray-50 dark:bg-gray-800/50 dark:text-gray-300">2. Unlikely</th>
                                            <th className="border p-2 bg-gray-50 dark:bg-gray-800/50 dark:text-gray-300">3. Possible</th>
                                            <th className="border p-2 bg-gray-50 dark:bg-gray-800/50 dark:text-gray-300">4. Likely</th>
                                            <th className="border p-2 bg-gray-50 dark:bg-gray-800/50 dark:text-gray-300">5. Almost Certain</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td className="border p-2 font-bold bg-gray-50 dark:bg-gray-800/50 dark:text-gray-300">5. Catastrophic</td>
                                            <td className="border p-2 bg-yellow-200 text-yellow-900 dark:bg-yellow-900 dark:text-yellow-200">Medium (5)</td>
                                            <td className="border p-2 bg-orange-200 text-orange-900 dark:bg-orange-900 dark:text-orange-200">High (10)</td>
                                            <td className="border p-2 bg-red-300 text-red-900 dark:bg-red-800 dark:text-red-200">Extreme (15)</td>
                                            <td className="border p-2 bg-red-400 text-white dark:bg-red-700">Extreme (20)</td>
                                            <td className="border p-2 bg-red-600 text-white dark:bg-red-600">Critical (25)</td>
                                        </tr>
                                        <tr>
                                            <td className="border p-2 font-bold bg-gray-50 dark:bg-gray-800/50 dark:text-gray-300">4. Major</td>
                                            <td className="border p-2 bg-yellow-200 text-yellow-900 dark:bg-yellow-900 dark:text-yellow-200">Medium (4)</td>
                                            <td className="border p-2 bg-orange-200 text-orange-900 dark:bg-orange-900 dark:text-orange-200">High (8)</td>
                                            <td className="border p-2 bg-orange-200 text-orange-900 dark:bg-orange-900 dark:text-orange-200">High (12)</td>
                                            <td className="border p-2 bg-red-300 text-red-900 dark:bg-red-800 dark:text-red-200">Extreme (16)</td>
                                            <td className="border p-2 bg-red-400 text-white dark:bg-red-700">Extreme (20)</td>
                                        </tr>
                                        <tr>
                                            <td className="border p-2 font-bold bg-gray-50 dark:bg-gray-800/50 dark:text-gray-300">3. Moderate</td>
                                            <td className="border p-2 bg-green-200 text-green-900 dark:bg-green-900 dark:text-green-200">Low (3)</td>
                                            <td className="border p-2 bg-yellow-200 text-yellow-900 dark:bg-yellow-900 dark:text-yellow-200">Medium (6)</td>
                                            <td className="border p-2 bg-orange-200 text-orange-900 dark:bg-orange-900 dark:text-orange-200">High (9)</td>
                                            <td className="border p-2 bg-orange-200 text-orange-900 dark:bg-orange-900 dark:text-orange-200">High (12)</td>
                                            <td className="border p-2 bg-red-300 text-red-900 dark:bg-red-800 dark:text-red-200">Extreme (15)</td>
                                        </tr>
                                        <tr>
                                            <td className="border p-2 font-bold bg-gray-50 dark:bg-gray-800/50 dark:text-gray-300">2. Minor</td>
                                            <td className="border p-2 bg-green-200 text-green-900 dark:bg-green-900 dark:text-green-200">Low (2)</td>
                                            <td className="border p-2 bg-green-200 text-green-900 dark:bg-green-900 dark:text-green-200">Low (4)</td>
                                            <td className="border p-2 bg-yellow-200 text-yellow-900 dark:bg-yellow-900 dark:text-yellow-200">Medium (6)</td>
                                            <td className="border p-2 bg-orange-200 text-orange-900 dark:bg-orange-900 dark:text-orange-200">High (8)</td>
                                            <td className="border p-2 bg-orange-200 text-orange-900 dark:bg-orange-900 dark:text-orange-200">High (10)</td>
                                        </tr>
                                        <tr>
                                            <td className="border p-2 font-bold bg-gray-50 dark:bg-gray-800/50 dark:text-gray-300">1. Negligible</td>
                                            <td className="border p-2 bg-green-200 text-green-900 dark:bg-green-900 dark:text-green-200">Low (1)</td>
                                            <td className="border p-2 bg-green-200 text-green-900 dark:bg-green-900 dark:text-green-200">Low (2)</td>
                                            <td className="border p-2 bg-green-200 text-green-900 dark:bg-green-900 dark:text-green-200">Low (3)</td>
                                            <td className="border p-2 bg-yellow-200 text-yellow-900 dark:bg-yellow-900 dark:text-yellow-200">Medium (4)</td>
                                            <td className="border p-2 bg-yellow-200 text-yellow-900 dark:bg-yellow-900 dark:text-yellow-200">Medium (5)</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <div className="mt-6 flex justify-end">
                                <button className="px-4 py-2 border rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:border-gray-600 dark:text-gray-300">Edit Matrix Definitions</button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'incidents' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <h4 className="font-bold mb-2 text-gray-800 dark:text-gray-200">Incident Categories</h4>
                                    <ul className="border rounded divide-y dark:border-gray-700 dark:divide-gray-700 text-sm">
                                        {incidents.map((cat, i) => (
                                            <li key={i} className="p-3 flex justify-between items-center dark:bg-gray-800/50">
                                                <span className="text-gray-700 dark:text-gray-300">{cat}</span>
                                                <div className="flex items-center gap-2">
                                                    <input type="checkbox" defaultChecked className="h-4 w-4 text-indigo-600 rounded" />
                                                    <button onClick={() => deleteIncident(i)} className="text-red-400 hover:text-red-600"><TrashIcon className="w-4 h-4"/></button>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="mt-2 flex gap-2">
                                        <input 
                                            type="text" 
                                            className="flex-1 p-1 text-sm border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
                                            placeholder="New Category"
                                            value={newIncident}
                                            onChange={e => setNewIncident(e.target.value)}
                                        />
                                        <button onClick={addIncident} className="px-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"><PlusIcon className="w-4 h-4"/></button>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-bold mb-2 text-gray-800 dark:text-gray-200">Reporting Workflows</h4>
                                    <div className="space-y-4">
                                        <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded border dark:border-gray-600">
                                            <label className="flex items-center mb-2 font-semibold text-gray-800 dark:text-gray-200 text-sm">
                                                <input type="checkbox" defaultChecked className="mr-2 h-4 w-4 text-indigo-600 rounded" />
                                                Auto-Alert Safety Officer
                                            </label>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Sends immediate email/push notification for High Severity incidents to the designated safety lead.</p>
                                        </div>
                                        <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded border dark:border-gray-600">
                                            <label className="flex items-center mb-2 font-semibold text-gray-800 dark:text-gray-200 text-sm">
                                                <input type="checkbox" defaultChecked className="mr-2 h-4 w-4 text-indigo-600 rounded" />
                                                Require Root Cause (5 Whys)
                                            </label>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Forces an investigation step with 5-Whys methodology before an incident can be closed.</p>
                                        </div>
                                        <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded border dark:border-gray-600">
                                            <label className="flex items-center mb-2 font-semibold text-gray-800 dark:text-gray-200 text-sm">
                                                <input type="checkbox" className="mr-2 h-4 w-4 text-indigo-600 rounded" />
                                                Anonymous Reporting
                                            </label>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Allow users to submit incidents without logging their user ID to encourage reporting.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'ppe' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">PPE Standards</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Manage standard Personal Protective Equipment items available for job plans.</p>
                                </div>
                                <button onClick={() => setIsPpeModalOpen(true)} className="flex items-center px-3 py-1 bg-indigo-600 text-white rounded text-xs hover:bg-indigo-700">
                                    <PlusIcon className="w-4 h-4 mr-1" /> Add Item
                                </button>
                            </div>
                            <table className="w-full text-sm text-left border rounded overflow-hidden dark:border-gray-700">
                                <thead className="bg-gray-100 dark:bg-gray-700 text-xs uppercase text-gray-700 dark:text-gray-300">
                                    <tr>
                                        <th className="p-3">Item Name</th>
                                        <th className="p-3">Category</th>
                                        <th className="p-3">Standard / Cert</th>
                                        <th className="p-3 text-center">Inventory Tracked</th>
                                        <th className="p-3 text-center">Active</th>
                                        <th className="p-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y dark:divide-gray-700 bg-white dark:bg-gray-800">
                                    {ppeItems.map((item, i) => (
                                        <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="p-3 font-medium text-gray-900 dark:text-white">{item.name}</td>
                                            <td className="p-3 text-gray-600 dark:text-gray-300">{item.cat}</td>
                                            <td className="p-3 text-gray-600 dark:text-gray-300 font-mono text-xs">{item.std}</td>
                                            <td className="p-3 text-center"><input type="checkbox" checked={item.stock} readOnly className="rounded text-indigo-600" /></td>
                                            <td className="p-3 text-center"><input type="checkbox" defaultChecked className="rounded text-indigo-600" /></td>
                                            <td className="p-3 text-right">
                                                <button onClick={() => handleDeletePpe(item.id)} className="text-red-500 hover:text-red-700"><TrashIcon className="w-4 h-4"/></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'audit' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">Audit & Inspection Templates</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Configure recurring safety compliance checks.</p>
                                </div>
                                <button onClick={() => setIsAuditModalOpen(true)} className="flex items-center px-3 py-1 bg-indigo-600 text-white rounded text-xs hover:bg-indigo-700">
                                    <PlusIcon className="w-4 h-4 mr-1" /> New Audit
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {audits.map((audit, i) => (
                                    <div key={audit.id} className="p-4 border rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow relative group">
                                        <button onClick={() => handleDeleteAudit(audit.id)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <TrashIcon className="w-4 h-4"/>
                                        </button>
                                        <div className="flex justify-between items-start mb-2 pr-6">
                                            <h4 className="font-bold text-gray-800 dark:text-gray-200">{audit.name}</h4>
                                            <span className="px-2 py-0.5 bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 text-xs rounded-full">{audit.freq}</span>
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                                            <p><strong>Assignee:</strong> {audit.role}</p>
                                            <p><strong>Checklist Items:</strong> {audit.items}</p>
                                        </div>
                                        <div className="mt-4 flex justify-end gap-2">
                                            <button className="text-xs text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">History</button>
                                            <button className="text-xs text-indigo-600 font-semibold hover:underline dark:text-indigo-400">Edit Template</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODALS */}
            {isPermitModalOpen && (
                <Modal isOpen={true} onClose={() => setIsPermitModalOpen(false)} title="Create Permit Type">
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium">Permit Name</label><input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newPermit.title || ''} onChange={e => setNewPermit({...newPermit, title: e.target.value})} /></div>
                        <div><label className="block text-sm font-medium">Trigger Conditions</label><input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newPermit.req || ''} onChange={e => setNewPermit({...newPermit, req: e.target.value})} placeholder="e.g. Welding, Confined Space" /></div>
                        <div><label className="block text-sm font-medium">Required Approvers</label><input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newPermit.approvers || ''} onChange={e => setNewPermit({...newPermit, approvers: e.target.value})} placeholder="e.g. Safety Officer" /></div>
                        <div><label className="block text-sm font-medium">Validity Duration</label><input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newPermit.validity || ''} onChange={e => setNewPermit({...newPermit, validity: e.target.value})} placeholder="e.g. 8 Hours" /></div>
                        <div className="flex justify-end pt-4 space-x-2"><button onClick={() => setIsPermitModalOpen(false)} className="px-4 py-2 text-sm bg-gray-200 rounded-md">Cancel</button><button onClick={handleAddPermit} className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md">Create</button></div>
                    </div>
                </Modal>
            )}

            {isPpeModalOpen && (
                <Modal isOpen={true} onClose={() => setIsPpeModalOpen(false)} title="Add PPE Item">
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium">Item Name</label><input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newPpe.name || ''} onChange={e => setNewPpe({...newPpe, name: e.target.value})} /></div>
                        <div><label className="block text-sm font-medium">Category</label><select className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newPpe.cat} onChange={e => setNewPpe({...newPpe, cat: e.target.value})}><option>Head</option><option>Eye</option><option>Ear</option><option>Body</option><option>Hand</option><option>Foot</option><option>Respiratory</option></select></div>
                        <div><label className="block text-sm font-medium">Standard/Cert</label><input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newPpe.std || ''} onChange={e => setNewPpe({...newPpe, std: e.target.value})} /></div>
                        <label className="flex items-center gap-2"><input type="checkbox" checked={newPpe.stock} onChange={e => setNewPpe({...newPpe, stock: e.target.checked})} /> Track Inventory?</label>
                        <div className="flex justify-end pt-4 space-x-2"><button onClick={() => setIsPpeModalOpen(false)} className="px-4 py-2 text-sm bg-gray-200 rounded-md">Cancel</button><button onClick={handleAddPpe} className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md">Add</button></div>
                    </div>
                </Modal>
            )}

            {isAuditModalOpen && (
                <Modal isOpen={true} onClose={() => setIsAuditModalOpen(false)} title="Create Audit Template">
                    <div className="space-y-4">
                        <div><label className="block text-sm font-medium">Audit Name</label><input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newAudit.name || ''} onChange={e => setNewAudit({...newAudit, name: e.target.value})} /></div>
                        <div><label className="block text-sm font-medium">Frequency</label><select className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newAudit.freq} onChange={e => setNewAudit({...newAudit, freq: e.target.value})}><option>Weekly</option><option>Monthly</option><option>Quarterly</option><option>Annually</option></select></div>
                        <div><label className="block text-sm font-medium">Assigned Role</label><input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newAudit.role || ''} onChange={e => setNewAudit({...newAudit, role: e.target.value})} placeholder="e.g. Safety Officer" /></div>
                        <div className="flex justify-end pt-4 space-x-2"><button onClick={() => setIsAuditModalOpen(false)} className="px-4 py-2 text-sm bg-gray-200 rounded-md">Cancel</button><button onClick={handleAddAudit} className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md">Create</button></div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default SafetySetupPage;
