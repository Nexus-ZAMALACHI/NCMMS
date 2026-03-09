import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { SapMappingSettings } from '../../types';
import SettingsHeader from '../../components/settings/SettingsHeader';

type MappingTab = keyof SapMappingSettings;

const MappingField: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }> = ({ label, value, onChange }) => (
    <tr>
        <td className="px-4 py-3 font-medium text-gray-700 dark:text-gray-300">{label}</td>
        <td className="px-4 py-3">
            <input 
                type="text" 
                value={value} 
                onChange={onChange}
                className="w-full p-1 border rounded text-sm bg-white dark:bg-gray-700 dark:border-gray-600 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            />
        </td>
    </tr>
);

const SapMappingScreen: React.FC = () => {
    const { t } = useLanguage();
    const { settings, setSettings } = useSettings();
    const [localSettings, setLocalSettings] = useState<SapMappingSettings>(settings.sapMapping);
    const [saveMessage, setSaveMessage] = useState('');
    const [activeTab, setActiveTab] = useState<MappingTab>('assetMasterData');

    const handleSave = () => {
        setSettings({ ...settings, sapMapping: localSettings });
        setSaveMessage('SAP B1 mapping saved!');
        setTimeout(() => setSaveMessage(''), 3000);
    };

    const handleFieldChange = (tab: MappingTab, field: string, value: string) => {
        setLocalSettings(prev => ({
            ...prev,
            [tab]: {
                ...prev[tab],
                [field]: value
            }
        }));
    };
    
    const tabs: { key: MappingTab; label: string; fields: { key: string, label: string }[] }[] = [
        { key: 'assetMasterData', label: 'Assets', fields: [
            { key: 'sapAssetCode', label: 'Asset Code'},
            { key: 'name', label: 'Asset Name'},
            { key: 'serialNumber', label: 'Serial Number'},
            { key: 'manufacturer', label: 'Manufacturer'},
            { key: 'location', label: 'Location'},
        ]},
        { key: 'itemMasterData', label: 'Items (Parts)', fields: [
            { key: 'itemCode', label: 'Item Code'},
            { key: 'name', label: 'Item Name'},
            { key: 'quantityInStock', label: 'Quantity In Stock'},
            { key: 'reorderPoint', label: 'Reorder Point'},
            { key: 'location', label: 'Bin Location'},
            { key: 'unitCost', label: 'Unit Cost'},
        ]},
        { key: 'bpMasterData', label: 'Business Partners (Vendors)', fields: [
            { key: 'sapBpCode', label: 'BP Code'},
            { key: 'name', label: 'BP Name'},
            { key: 'contactPerson', label: 'Contact Person'},
            { key: 'email', label: 'Email'},
            { key: 'phone', label: 'Phone'},
        ]},
        { key: 'resourceMasterData', label: 'Resources (HR)', fields: [
            { key: 'sapResourceCode', label: 'Resource Code'},
            { key: 'name', label: 'Resource Name'},
            { key: 'role', label: 'Role / Position'},
        ]},
        { key: 'serviceCalls', label: 'Service Calls (WOs)', fields: [
            { key: 'workOrderId', label: 'Service Call ID'},
            { key: 'title', label: 'Subject'},
            { key: 'assetId', label: 'Asset Internal S/N'},
            { key: 'status', label: 'Status'},
            { key: 'priority', label: 'Priority'},
            { key: 'creationDate', label: 'Creation Date'},
            { key: 'technicianId', label: 'Technician Code'},
        ]},
        { key: 'warehouses', label: 'Warehouses', fields: [
            { key: 'sapWhsCode', label: 'Warehouse Code'},
            { key: 'name', label: 'Warehouse Name'},
        ]},
        { key: 'costCenters', label: 'Cost Centers', fields: [
            { key: 'sapPrcCode', label: 'Cost Center Code'},
            { key: 'name', label: 'Cost Center Name'},
        ]},
    ];
    
    const currentTab = tabs.find(t => t.key === activeTab);

    return (
        <div>
            <SettingsHeader title={t('sapMapping')} onSave={handleSave} saveMessage={saveMessage} />
            <div className="flex flex-col md:flex-row gap-6">
                <div className="md:w-1/4">
                    <nav className="flex flex-col space-y-1">
                        {tabs.map(tab => (
                             <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`w-full text-left px-3 py-2 text-sm font-medium rounded-md ${activeTab === tab.key ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50' : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>
                <div className="md:w-3/4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                         <div className="p-4 border-b dark:border-gray-700">
                             <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">{currentTab?.label} Mapping</h3>
                         </div>
                         <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 dark:bg-gray-700/50">
                                <tr>
                                    <th className="px-4 py-2 font-semibold text-gray-600 dark:text-gray-300">MaintPro Field</th>
                                    <th className="px-4 py-2 font-semibold text-gray-600 dark:text-gray-300">SAP B1 Field (e.g., Table.Field)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentTab?.fields.map(field => (
                                    <MappingField 
                                        key={field.key}
                                        label={field.label}
                                        value={localSettings[activeTab][field.key]}
                                        onChange={(e) => handleFieldChange(activeTab, field.key, e.target.value)}
                                    />
                                ))}
                            </tbody>
                         </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SapMappingScreen;
