import React, { useState, useEffect } from 'react';
import { fetchApiGatewaySettings, updateApiGatewaySettings, fetchFileStorageSettings, updateFileStorageSettings, fetchAuditLogSettings, updateAuditLogSettings } from '../../services/mockApiService';
import { ApiGatewaySettings, FileStorageSettings, AuditLogSettings } from '../../types';
import { ServerStackIcon } from '../../components/icons';
import SettingsHeader from '../../components/settings/SettingsHeader';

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


const SharedServicesScreen: React.FC = () => {
    const [apiSettings, setApiSettings] = useState<ApiGatewaySettings | null>(null);
    const [storageSettings, setStorageSettings] = useState<FileStorageSettings | null>(null);
    const [logSettings, setLogSettings] = useState<AuditLogSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [saveMessage, setSaveMessage] = useState('');

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const [api, storage, logs] = await Promise.all([
                fetchApiGatewaySettings(),
                fetchFileStorageSettings(),
                fetchAuditLogSettings()
            ]);
            setApiSettings(api);
            setStorageSettings(storage);
            setLogSettings(logs);
            setLoading(false);
        };
        loadData();
    }, []);

    const handleSave = async () => {
        if (!apiSettings || !storageSettings || !logSettings) return;
        await Promise.all([
            updateApiGatewaySettings(apiSettings),
            updateFileStorageSettings(storageSettings),
            updateAuditLogSettings(logSettings)
        ]);
        setSaveMessage('Settings saved successfully!');
        setTimeout(() => setSaveMessage(''), 3000);
    };
    
    if (loading) return <p>Loading settings...</p>;

    return (
        <div>
            <SettingsHeader title="Shared Services Configuration" onSave={handleSave} saveMessage={saveMessage} />

            <div className="space-y-8 max-w-4xl mx-auto">
                <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">API Gateway</h2>
                    <div className="mt-4 space-y-4">
                         <div className="flex justify-between items-center">
                            <div>
                                <label className="font-medium">Enable Rate Limiting</label>
                                <p className="text-xs text-gray-500">Prevent abuse by limiting requests per minute.</p>
                            </div>
                            <Toggle checked={apiSettings?.throttlingEnabled || false} onChange={() => setApiSettings(s => s ? {...s, throttlingEnabled: !s.throttlingEnabled} : s)} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Rate Limit (requests/min)</label>
                            <input
                                type="number"
                                value={apiSettings?.rateLimit || 0}
                                onChange={e => setApiSettings(s => s ? {...s, rateLimit: parseInt(e.target.value)} : s)}
                                className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600"
                            />
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">File Storage</h2>
                     <div className="mt-4 space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Global Storage Quota (GB)</label>
                            <input type="number" value={storageSettings?.storageQuotaGlobal || 0} onChange={e => setStorageSettings(s => s ? {...s, storageQuotaGlobal: parseInt(e.target.value)} : s)} className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600"/>
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Default Per-Tenant Quota (MB)</label>
                            <input type="number" value={storageSettings?.perTenantQuotaMB || 0} onChange={e => setStorageSettings(s => s ? {...s, perTenantQuotaMB: parseInt(e.target.value)} : s)} className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600"/>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">Audit Logs & Activity Tracking</h2>
                    <div className="mt-4 space-y-4">
                        <div className="flex justify-between items-center">
                            <div>
                                <label className="font-medium">Log Configurator Actions</label>
                                <p className="text-xs text-gray-500">Track actions made within this configuration portal.</p>
                            </div>
                            <Toggle checked={logSettings?.logAdminActions || false} onChange={() => setLogSettings(s => s ? {...s, logAdminActions: !s.logAdminActions} : s)} />
                        </div>
                         <div>
                            <label className="block text-sm font-medium">Log Retention Period (Days)</label>
                            <input type="number" value={logSettings?.retentionDays || 0} onChange={e => setLogSettings(s => s ? {...s, retentionDays: parseInt(e.target.value)} : s)} className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600"/>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SharedServicesScreen;