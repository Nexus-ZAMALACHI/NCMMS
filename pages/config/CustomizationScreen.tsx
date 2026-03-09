
import React, { useState, useEffect } from 'react';
import { fetchFeatureToggles, updateFeatureToggles, fetchSubscriptionPlans, createCustomField, deleteCustomField, fetchCustomFields } from '../../services/mockApiService';
import { FeatureToggles, SubscriptionPlan, SubscriptionPlanId, CustomFieldDefinition } from '../../types';
import SettingsHeader from '../../components/settings/SettingsHeader';
import { AdjustmentsHorizontalIcon, TrashIcon, PlusIcon } from '../../components/icons';
import Modal from '../../components/Modal';

const Toggle: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
    <button
        type="button"
        className={`${
            checked ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-600'
        } relative inline-flex items-center h-6 rounded-full w-11 transition-colors`}
        role="switch"
        aria-checked={checked}
        onClick={onChange}
    >
        <span className={`${checked ? 'translate-x-6' : 'translate-x-1'} inline-block w-4 h-4 transform bg-white rounded-full transition-transform`} />
    </button>
);

const CustomizationScreen: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'features' | 'fields'>('features');
    
    // Feature Toggles State
    const [toggles, setToggles] = useState<FeatureToggles | null>(null);
    const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
    
    // Custom Fields State
    const [targetEntity, setTargetEntity] = useState<'asset' | 'workOrder'>('asset');
    const [customFields, setCustomFields] = useState<CustomFieldDefinition[]>([]);
    const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
    const [newField, setNewField] = useState<Partial<CustomFieldDefinition>>({ type: 'text', required: false });

    const [loading, setLoading] = useState(true);
    const [saveMessage, setSaveMessage] = useState('');

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const [togglesData, plansData] = await Promise.all([
                fetchFeatureToggles(),
                fetchSubscriptionPlans()
            ]);
            setToggles(togglesData);
            setPlans(plansData);
            setLoading(false);
        };
        loadData();
    }, []);

    useEffect(() => {
        if (activeTab === 'fields') {
            loadCustomFields();
        }
    }, [activeTab, targetEntity]);

    const loadCustomFields = async () => {
        const fields = await fetchCustomFields(targetEntity);
        setCustomFields(fields);
    };

    const handleSaveFeatures = async () => {
        if (!toggles) return;
        await updateFeatureToggles(toggles);
        setSaveMessage('Feature toggles saved!');
        setTimeout(() => setSaveMessage(''), 3000);
    };

    const handleToggleFeature = (key: string) => {
        setToggles(prev => prev ? { ...prev, [key]: { ...prev[key], enabled: !prev[key].enabled } } : null);
    };

    const handlePlanChange = (key: string, planId: SubscriptionPlanId) => {
        setToggles(prev => {
            if (!prev) return null;
            const currentPlans = prev[key].plans;
            const newPlans = currentPlans.includes(planId)
                ? currentPlans.filter(p => p !== planId)
                : [...currentPlans, planId];
            return { ...prev, [key]: { ...prev[key], plans: newPlans } };
        });
    };

    const handleAddField = async () => {
        if (!newField.label || !newField.key) {
            alert("Label and Key are required");
            return;
        }
        
        await createCustomField({
            targetType: targetEntity,
            label: newField.label,
            key: newField.key,
            type: newField.type as any,
            required: newField.required || false,
            options: newField.options ? (newField.options as unknown as string).split(',').map(s => s.trim()) : undefined
        });
        
        setIsFieldModalOpen(false);
        setNewField({ type: 'text', required: false });
        loadCustomFields();
    };

    const handleDeleteField = async (id: string) => {
        if (confirm("Are you sure? Data stored in this field will be hidden.")) {
            await deleteCustomField(id);
            loadCustomFields();
        }
    };

    if (loading && !toggles) return <p>Loading configuration...</p>;

    return (
        <div>
            <SettingsHeader title="Customization & Data Model" onSave={handleSaveFeatures} saveMessage={saveMessage} />

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex">
                        <button onClick={() => setActiveTab('features')} className={`px-6 py-4 text-sm font-medium border-b-2 ${activeTab === 'features' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Feature Toggles</button>
                        <button onClick={() => setActiveTab('fields')} className={`px-6 py-4 text-sm font-medium border-b-2 ${activeTab === 'fields' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Custom Fields</button>
                    </nav>
                </div>

                <div className="p-6">
                    {activeTab === 'features' && toggles && (
                        <table className="w-full text-sm">
                            <thead className="text-left">
                                <tr className="border-b dark:border-gray-700">
                                    <th className="py-2">Feature</th>
                                    <th className="py-2 text-center">Enabled</th>
                                    <th className="py-2">Available on Plans</th>
                                </tr>
                            </thead>
                            <tbody>
                                {Object.entries(toggles).map(([key, toggle]: [string, { enabled: boolean, description: string, plans: SubscriptionPlanId[] }]) => (
                                    <tr key={key} className="border-b dark:border-gray-700">
                                        <td className="py-4">
                                            <p className="font-medium text-gray-800 dark:text-gray-200">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</p>
                                            <p className="text-xs text-gray-500">{toggle.description}</p>
                                        </td>
                                        <td className="py-4 text-center">
                                            <Toggle checked={toggle.enabled} onChange={() => handleToggleFeature(key)} />
                                        </td>
                                        <td className="py-4">
                                            <div className="flex flex-wrap gap-2">
                                                {plans.map(plan => (
                                                    <label key={plan.id} className="flex items-center space-x-2 text-xs cursor-pointer text-gray-700 dark:text-gray-300">
                                                        <input
                                                            type="checkbox"
                                                            checked={toggle.plans.includes(plan.id)}
                                                            onChange={() => handlePlanChange(key, plan.id)}
                                                            className="rounded"
                                                        />
                                                        <span>{plan.name}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'fields' && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center gap-4">
                                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Entity:</label>
                                    <select 
                                        value={targetEntity} 
                                        onChange={(e) => setTargetEntity(e.target.value as any)}
                                        className="p-2 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    >
                                        <option value="asset">Assets (Machines)</option>
                                        <option value="workOrder">Work Orders</option>
                                    </select>
                                </div>
                                <button onClick={() => setIsFieldModalOpen(true)} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                                    <PlusIcon className="mr-2" /> Add Field
                                </button>
                            </div>

                            {customFields.length === 0 ? (
                                <p className="text-center text-gray-500 py-8">No custom fields defined for {targetEntity}.</p>
                            ) : (
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                        <tr>
                                            <th className="p-3">Label</th>
                                            <th className="p-3">Key</th>
                                            <th className="p-3">Type</th>
                                            <th className="p-3">Required</th>
                                            <th className="p-3 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y dark:divide-gray-700">
                                        {customFields.map(field => (
                                            <tr key={field.id}>
                                                <td className="p-3 font-medium text-gray-900 dark:text-white">{field.label}</td>
                                                <td className="p-3 font-mono text-xs text-gray-500">{field.key}</td>
                                                <td className="p-3 capitalize">{field.type}</td>
                                                <td className="p-3">{field.required ? 'Yes' : 'No'}</td>
                                                <td className="p-3 text-right">
                                                    <button onClick={() => handleDeleteField(field.id)} className="text-red-500 hover:text-red-700">
                                                        <TrashIcon className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {isFieldModalOpen && (
                <Modal isOpen={true} onClose={() => setIsFieldModalOpen(false)} title={`Add Custom Field to ${targetEntity === 'asset' ? 'Assets' : 'Work Orders'}`}>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Field Label</label>
                            <input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newField.label || ''} onChange={e => setNewField({...newField, label: e.target.value, key: e.target.value.toLowerCase().replace(/\s+/g, '_')})} placeholder="e.g. Warranty Expiry" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Field Key (Internal)</label>
                            <input type="text" className="w-full p-2 border rounded bg-gray-100 dark:bg-gray-600 dark:border-gray-500 cursor-not-allowed" value={newField.key || ''} readOnly />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Data Type</label>
                            <select className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newField.type} onChange={e => setNewField({...newField, type: e.target.value as any})}>
                                <option value="text">Text</option>
                                <option value="number">Number</option>
                                <option value="date">Date</option>
                                <option value="boolean">Checkbox (Yes/No)</option>
                                <option value="select">Dropdown List</option>
                            </select>
                        </div>
                        {newField.type === 'select' && (
                            <div>
                                <label className="block text-sm font-medium">Options (comma separated)</label>
                                <input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" placeholder="Option 1, Option 2, Option 3" onChange={e => setNewField({...newField, options: e.target.value as any})} />
                            </div>
                        )}
                        <div className="flex items-center">
                            <input type="checkbox" id="req" checked={newField.required} onChange={e => setNewField({...newField, required: e.target.checked})} className="mr-2" />
                            <label htmlFor="req" className="text-sm">Required Field</label>
                        </div>
                        <div className="flex justify-end pt-4 space-x-2">
                            <button onClick={() => setIsFieldModalOpen(false)} className="px-4 py-2 text-sm bg-gray-200 rounded-md dark:bg-gray-600">Cancel</button>
                            <button onClick={handleAddField} className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md">Save Field</button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default CustomizationScreen;
