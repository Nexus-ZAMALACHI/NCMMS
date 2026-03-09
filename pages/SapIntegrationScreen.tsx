import React, { useEffect, useState } from 'react';
import { fetchIntegrationSettings, updateIntegrationSettings, addSyncLog } from '../services/mockApiService';
import { syncAssetsFromSAP, syncResourcesFromSAP } from '../services/sapB1Service';
import { IntegrationSettings } from '../types';

const SapIntegrationScreen: React.FC = () => {
    const [settings, setSettings] = useState<IntegrationSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [isSyncingAssets, setIsSyncingAssets] = useState(false);
    const [isSyncingResources, setIsSyncingResources] = useState(false);
    const [syncMessage, setSyncMessage] = useState('');
    
    const inputBaseClasses = "w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm";


    useEffect(() => {
        const loadSettings = async () => {
            try {
                const settingsData = await fetchIntegrationSettings();
                setSettings(settingsData);
            } catch (error) {
                console.error("Failed to fetch settings", error);
            } finally {
                setLoading(false);
            }
        };
        loadSettings();
    }, []);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!settings) return;
        
        setLoading(true);
        setMessage('');
        const updated = await updateIntegrationSettings({ ...settings, password });
        setSettings(updated);

        if (updated.isConnected) {
            setMessage('Connection successful!');
            await addSyncLog({
                status: 'Success',
                direction: 'SAP B1 -> AI MaintPro',
                summary: 'Manual connection test successful.'
            });
        } else {
            setMessage('Connection failed. Please check credentials.');
             await addSyncLog({
                status: 'Failure',
                direction: 'SAP B1 -> AI MaintPro',
                summary: 'Manual connection test failed.',
                details: `Failed to connect to ${settings.apiEndpoint} with user ${settings.username}.`
            });
        }
        setLoading(false);
    };

    const handleSyncAssets = async () => {
        setIsSyncingAssets(true);
        setSyncMessage('');
        try {
            const result = await syncAssetsFromSAP();
            setSyncMessage(result);
            await addSyncLog({ status: 'Success', direction: 'SAP B1 -> AI MaintPro', summary: result });
        } catch (error) {
            console.error('Asset sync failed:', error);
            setSyncMessage('Asset sync failed.');
            await addSyncLog({ status: 'Failure', direction: 'SAP B1 -> AI MaintPro', summary: 'Asset sync failed.' });
        } finally {
            setIsSyncingAssets(false);
        }
    };

    const handleSyncResources = async () => {
        setIsSyncingResources(true);
        setSyncMessage('');
        try {
            const result = await syncResourcesFromSAP();
            setSyncMessage(result);
            await addSyncLog({ status: 'Success', direction: 'SAP B1 -> AI MaintPro', summary: result });
        } catch (error) {
            console.error('Resource sync failed:', error);
            setSyncMessage('Resource sync failed.');
            await addSyncLog({ status: 'Failure', direction: 'SAP B1 -> AI MaintPro', summary: 'Resource sync failed.' });
        } finally {
            setIsSyncingResources(false);
        }
    };
    
    if (loading && !settings) return <div className="dark:text-gray-300">Loading Integration Settings...</div>;
    if (!settings) return <div className="dark:text-gray-300">Could not load settings.</div>;

    return (
        <div>
            <h1 className="mb-2 text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">SAP Business One Integration</h1>
            <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">Configure and manage the connection to your SAP B1 instance.</p>
            
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800 md:col-span-2">
                    <form onSubmit={handleUpdate} className="space-y-4">
                         <div>
                            <label htmlFor="apiEndpoint" className="block text-sm font-medium text-gray-700 dark:text-gray-300">API Endpoint (Service Layer)</label>
                            <input type="text" id="apiEndpoint" value={settings.apiEndpoint} onChange={e => setSettings({...settings, apiEndpoint: e.target.value})} required className={inputBaseClasses} />
                        </div>
                        <div>
                            <label htmlFor="dbName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Company DB</label>
                            <input type="text" id="dbName" value={settings.dbName} onChange={e => setSettings({...settings, dbName: e.target.value})} required className={inputBaseClasses} />
                        </div>
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300">SAP Username</label>
                            <input type="text" id="username" value={settings.username} onChange={e => setSettings({...settings, username: e.target.value})} required className={inputBaseClasses} />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">SAP Password</label>
                            <input type="password" id="password" value={password} onChange={e => setPassword(e.target.value)} required className={inputBaseClasses} placeholder="Enter password to connect/update" />
                        </div>
                         <div className="flex justify-end pt-4 space-x-2">
                            <button type="submit" disabled={loading} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-400">
                                {loading ? 'Testing...' : 'Test & Save Connection'}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="space-y-6">
                    <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Connection Status</h2>
                        <div className="mt-4">
                            {settings.isConnected ? (
                                <div className="flex items-center p-4 text-green-800 bg-green-100 rounded-md dark:bg-green-900/50 dark:text-green-300">
                                    <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    <span>Connected</span>
                                </div>
                            ) : (
                                <div className="flex items-center p-4 text-red-800 bg-red-100 rounded-md dark:bg-red-900/50 dark:text-red-300">
                                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    <span>Disconnected</span>
                                </div>
                            )}
                            {settings.lastSync && (
                                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">Last successful sync: {new Date(settings.lastSync).toLocaleString()}</p>
                            )}
                            {message && <p className={`mt-4 text-sm ${settings.isConnected ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{message}</p>}
                        </div>
                    </div>

                    <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Manual Synchronization</h2>
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Pull the latest master data from the simulated SAP B1 connection.</p>
                        <div className="mt-4 space-y-3">
                            <button onClick={handleSyncAssets} disabled={isSyncingAssets || isSyncingResources} className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                                {isSyncingAssets ? 'Syncing...' : 'Sync Assets from SAP'}
                            </button>
                             <button onClick={handleSyncResources} disabled={isSyncingAssets || isSyncingResources} className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                                {isSyncingResources ? 'Syncing...' : 'Sync Resources from SAP'}
                            </button>
                        </div>
                        {syncMessage && <p className="mt-4 text-sm text-green-600 dark:text-green-400">{syncMessage}</p>}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default SapIntegrationScreen;