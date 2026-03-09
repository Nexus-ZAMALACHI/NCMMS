import React, { useState, useEffect } from 'react';
import { SyncLog } from '../types';
import { fetchSyncHistory } from '../services/mockApiService';
import { ArrowPathIcon } from '../components/icons';

const SyncHistoryScreen: React.FC = () => {
    const [logs, setLogs] = useState<SyncLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadHistory = async () => {
            try {
                const historyData = await fetchSyncHistory();
                setLogs(historyData);
            } catch (error) {
                console.error("Failed to fetch sync history", error);
            } finally {
                setLoading(false);
            }
        };
        loadHistory();
    }, []);
    
    const getStatusChip = (status: 'Success' | 'Failure') => {
        const baseClasses = 'px-2 py-1 text-xs font-medium rounded-full inline-block';
        if (status === 'Success') {
            return `${baseClasses} bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300`;
        }
        return `${baseClasses} bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300`;
    };

    if (loading) return <div className="dark:text-gray-300">Loading Sync History...</div>;

    return (
        <div>
            <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">
                <ArrowPathIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                SAP B1 Sync History
            </h1>

            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Timestamp</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3">Direction</th>
                            <th scope="col" className="px-6 py-3">Summary</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map(log => (
                            <tr key={log.id} className="border-b dark:bg-gray-800 dark:border-gray-700">
                                <td className="px-6 py-4 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                                <td className="px-6 py-4">
                                    <span className={getStatusChip(log.status)}>{log.status}</span>
                                </td>
                                <td className="px-6 py-4">{log.direction}</td>
                                <td className="px-6 py-4">{log.summary}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SyncHistoryScreen;