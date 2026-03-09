import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchAllTenants, createTenant } from '../../services/mockApiService';
import { Tenant } from '../../types';
import { PlusIcon } from '../../components/icons';
import Modal from '../../components/Modal';
import { useLanguage } from '../../context/LanguageContext';

const TenantManagementScreen: React.FC = () => {
    const { t } = useLanguage();
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newTenantName, setNewTenantName] = useState('');
    const [newTenantPort, setNewTenantPort] = useState('');

    const loadTenants = async () => {
        setLoading(true);
        const data = await fetchAllTenants();
        setTenants(data);
        setLoading(false);
    };

    useEffect(() => {
        loadTenants();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTenantName || !newTenantPort) return;
        
        const portNumber = parseInt(newTenantPort, 10);
        if (isNaN(portNumber)) {
            alert("Port must be a valid number.");
            return;
        }

        const result = await createTenant(newTenantName, portNumber);
        if (result) {
            setNewTenantName('');
            setNewTenantPort('');
            setIsModalOpen(false);
            loadTenants(); // Refresh the list
        }
    };

    if (loading) return <p>Loading tenants...</p>;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">{t('tenantManagement')}</h1>
                <button onClick={() => setIsModalOpen(true)} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                    <PlusIcon className="mr-2" /> {t('newTenant')}
                </button>
            </div>
            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">{t('tenantName')}</th>
                            <th scope="col" className="px-6 py-3">{t('port')}</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3">Subscription Plan</th>
                            <th scope="col" className="px-6 py-3">{t('dataSize')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tenants.map(tenant => (
                            <tr key={tenant.id} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                                <td className="px-6 py-4 font-medium">
                                    <Link to={`/config/tenants/${tenant.id}`} className="text-indigo-600 hover:underline dark:text-indigo-400">{tenant.name}</Link>
                                </td>
                                <td className="px-6 py-4">{tenant.port}</td>
                                <td className="px-6 py-4">{tenant.status}</td>
                                <td className="px-6 py-4 font-mono text-xs">{tenant.subscriptionId ? 'Assigned' : 'None'}</td>
                                <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">{tenant.size}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <Modal isOpen={true} onClose={() => setIsModalOpen(false)} title="Create New Tenant">
                    <form onSubmit={handleCreate} className="space-y-4">
                        <div>
                            <label htmlFor="tenant-name" className="block text-sm font-medium">Tenant Name</label>
                            <input
                                id="tenant-name"
                                type="text"
                                value={newTenantName}
                                onChange={(e) => setNewTenantName(e.target.value)}
                                required
                                className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                        </div>
                         <div>
                            <label htmlFor="tenant-port" className="block text-sm font-medium">Port</label>
                            <input
                                id="tenant-port"
                                type="number"
                                placeholder="e.g., 8001"
                                value={newTenantPort}
                                onChange={(e) => setNewTenantPort(e.target.value)}
                                required
                                className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                        </div>
                        <div className="flex justify-end pt-4 mt-4 border-t dark:border-gray-700">
                            <button type="submit" className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Create</button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default TenantManagementScreen;