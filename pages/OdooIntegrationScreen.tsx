
import React, { useEffect, useState } from 'react';
import { addSyncLog } from '../services/mockApiService';
import { syncPartnersFromOdoo, syncProductsFromOdoo } from '../services/odooService';
import { OdooIntegrationSettings } from '../types';
import * as db from '../services/dbService';
import { OdooIcon } from '../components/icons';

const OdooIntegrationScreen: React.FC = () => {
    const [settings, setSettings] = useState<OdooIntegrationSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [apiKey, setApiKey] = useState('');
    const [message, setMessage] = useState('');
    const [isSyncingPartners, setIsSyncingPartners] = useState(false);
    const [isSyncingProducts, setIsSyncingProducts] = useState(false);
    const [syncMessage, setSyncMessage] = useState('');
    
    const inputBaseClasses = "w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm";

    useEffect(() => {
        const loadSettings = async () => {
            try {
                const settingsData = await db.getAll<OdooIntegrationSettings>('odooIntegrationSettings');
                if (settingsData.length > 0) {
                    setSettings(settingsData[0]);
                } else {
                    // Set default mock settings if none exist
                    const defaultSettings = { url: 'https://odoo.example.com', db: 'odoo_db', username: 'admin', isConnected: false, lastSync: null };
                    setSettings(defaultSettings);
                    await db.add('odooIntegrationSettings', defaultSettings);
                }
            } catch (error) {
                console.error("Failed to fetch Odoo settings", error);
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
        // Mock connection check
        const isConnected = settings.username === 'admin' && apiKey === 'odoo_api_key';
        const updatedSettings = { ...settings, isConnected, apiKey, lastSync: isConnected ? new Date().toISOString() : settings.lastSync };
        
        await db.update('odooIntegrationSettings', updatedSettings);
        setSettings(updatedSettings);

        if (isConnected) {
            setMessage('Odoo connection successful!');
            await addSyncLog({ status: 'Success', direction: 'Odoo -> AI MaintPro', summary: 'Manual connection test successful.' });
        } else {
            setMessage('Connection failed. Check credentials/API key.');
            await addSyncLog({ status: 'Failure', direction: 'Odoo -> AI MaintPro', summary: 'Manual connection test failed.' });
        }
        setLoading(false);
    };

    const handleSyncPartners = async () => {
        setIsSyncingPartners(true);
        setSyncMessage('');
        try {
            const result = await syncPartnersFromOdoo();
            setSyncMessage(result);
            await addSyncLog({ status: 'Success', direction: 'Odoo -> AI MaintPro', summary: result });
        } catch (error) {
            console.error('Partner sync failed:', error);
            setSyncMessage('Partner sync failed.');
            await addSyncLog({ status: 'Failure', direction: 'Odoo -> AI MaintPro', summary: 'Partner sync failed.' });
        } finally {
            setIsSyncingPartners(false);
        }
    };

    const handleSyncProducts = async () => {
        setIsSyncingProducts(true);
        setSyncMessage('');
        try {
            const result = await syncProductsFromOdoo();
            setSyncMessage(result);
            await addSyncLog({ status: 'Success', direction: 'Odoo -> AI MaintPro', summary: result });
        } catch (error) {
            console.error('Product sync failed:', error);
            setSyncMessage('Product sync failed.');
            await addSyncLog({ status: 'Failure', direction: 'Odoo -> AI MaintPro', summary: 'Product sync failed.' });
        } finally {
            setIsSyncingProducts(false);
        }
    };
    
    if (loading && !settings) return <div className="dark:text-gray-300">Loading Odoo Integration Settings...</div>;
    if (!settings) return <div className="dark:text-gray-300">Could not load settings.</div>;

    return (
        <div>
            <h1 className="mb-2 text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">Odoo Integration</h1>
            <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">Configure and manage the connection to your Odoo instance.</p>
            
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800 md:col-span-2">
                    <form onSubmit={handleUpdate} className="space-y-4">
                         <div>
                            <label htmlFor="odooUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Odoo URL</label>
                            <input type="text" id="odooUrl" value={settings.url} onChange={e => setSettings({...settings, url: e.target.value})} required className={inputBaseClasses} />
                        </div>
                        <div>
                            <label htmlFor="odooDb" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Database Name</label>
                            <input type="text" id="odooDb" value={settings.db} onChange={e => setSettings({...settings, db: e.target.value})} required className={inputBaseClasses} />
                        </div>
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Odoo Username</label>
                            <input type="text" id="username" value={settings.username} onChange={e => setSettings({...settings, username: e.target.value})} required className={inputBaseClasses} />
                        </div>
                        <div>
                            <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 dark:text-gray-300">API Key (Password)</label>
                            <input type="password" id="apiKey" value={apiKey} onChange={e => setApiKey(e.target.value)} required className={inputBaseClasses} placeholder="Enter API Key to connect/update" />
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
                        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2"><OdooIcon className="w-6 h-6"/> Connection Status</h2>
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
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Pull the latest master data from the simulated Odoo connection.</p>
                        <div className="mt-4 space-y-3">
                            <button onClick={handleSyncPartners} disabled={isSyncingPartners || isSyncingProducts} className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                                {isSyncingPartners ? 'Syncing...' : 'Sync Partners from Odoo'}
                            </button>
                             <button onClick={handleSyncProducts} disabled={isSyncingPartners || isSyncingProducts} className="w-full px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                                {isSyncingProducts ? 'Syncing...' : 'Sync Products from Odoo'}
                            </button>
                        </div>
                        {syncMessage && <p className="mt-4 text-sm text-green-600 dark:text-green-400">{syncMessage}</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OdooIntegrationScreen;
