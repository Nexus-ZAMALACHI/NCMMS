
import React, { useEffect, useState, useMemo } from 'react';
import { fetchMachines, fetchWorkOrders } from '../../services/mockApiService';
import { Machine, WorkOrder, ChartDataPoint, MachineStatus } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import DashboardCard from '../../components/DashboardCard';
import { useNavigate } from 'react-router-dom';
// FIX: Add icon imports
import { ShieldCheckIcon, CubeIcon, CheckCircleIcon, ClockIcon, ExclamationTriangleIcon } from '../../components/icons';

const AssetDashboard: React.FC = () => {
    const [machines, setMachines] = useState<Machine[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();
    const navigate = useNavigate();

    useEffect(() => {
        const loadData = async () => {
            try {
                const [machinesData, workOrdersData] = await Promise.all([
                    fetchMachines(),
                    fetchWorkOrders(),
                ]);
                setMachines(machinesData);
                setWorkOrders(workOrdersData);
            } catch (error) {
                console.error("Failed to fetch asset dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const assetMetrics = useMemo(() => {
        const totalAssets = machines.length;
        const operationalAssets = machines.filter(m => m.status === MachineStatus.OPERATIONAL).length;
        const operationalPercentage = totalAssets > 0 ? (operationalAssets / totalAssets * 100).toFixed(1) : '0.0';
        
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        let totalDowntimeHours = 0;
        const correctiveWOsInLast30d = workOrders.filter(wo => 
            wo.type === 'Corrective' && 
            wo.startTime && 
            wo.endTime &&
            new Date(wo.creationDate) >= thirtyDaysAgo
        );
        correctiveWOsInLast30d.forEach(wo => {
            totalDowntimeHours += (new Date(wo.endTime!).getTime() - new Date(wo.startTime!).getTime()) / (1000 * 60 * 60);
        });
        
        const totalPossibleHours = totalAssets * 24 * 30;
        const uptimePercentage = totalPossibleHours > 0 ? Math.max(0, ((totalPossibleHours - totalDowntimeHours) / totalPossibleHours) * 100) : 100;

        const averageHealthScore = machines.length > 0 
            ? (machines.reduce((acc, m) => acc + (m.healthScore || 0), 0) / machines.length).toFixed(0) 
            : 'N/A';

        return {
            totalAssets,
            operationalAssets,
            operationalPercentage,
            totalDowntimeHours: totalDowntimeHours.toFixed(1),
            uptimePercentage: uptimePercentage.toFixed(2),
            averageHealthScore,
        };
    }, [machines, workOrders]);

    const downtimeByAssetData: ChartDataPoint[] = useMemo(() => {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const downtime: { [key: string]: number } = {};
        workOrders.filter(wo => 
            wo.type === 'Corrective' && 
            wo.startTime && 
            wo.endTime &&
            new Date(wo.creationDate) >= thirtyDaysAgo
        ).forEach(wo => {
            const hours = (new Date(wo.endTime!).getTime() - new Date(wo.startTime!).getTime()) / (1000 * 60 * 60);
            downtime[wo.machineId] = (downtime[wo.machineId] || 0) + hours;
        });

        return Object.entries(downtime)
            .map(([machineId, hours]) => ({
                label: machines.find(m => m.id === machineId)?.name || 'Unknown',
                value: parseFloat(hours.toFixed(1)),
            }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 10);
    }, [machines, workOrders]);

    const assetsByStatusData: ChartDataPoint[] = useMemo(() => {
        const counts = machines.reduce((acc, machine) => {
            acc[machine.status] = (acc[machine.status] || 0) + 1;
            return acc;
        }, {} as Record<MachineStatus, number>);
        
        const colors = {
            [MachineStatus.OPERATIONAL]: '#10b981',
            [MachineStatus.UNDER_MAINTENANCE]: '#f59e0b',
            [MachineStatus.OUT_OF_SERVICE]: '#ef4444',
        };

        return Object.entries(counts).map(([status, value]) => ({
            label: status,
            value,
            color: colors[status as MachineStatus],
        }));
    }, [machines]);

    const lowestHealthAssets = useMemo(() => {
        return [...machines]
            .sort((a, b) => (a.healthScore ?? 100) - (b.healthScore ?? 100))
            .slice(0, 5);
    }, [machines]);

    const getHealthColor = (score: number) => {
        if (score > 70) return 'text-green-500';
        if (score > 40) return 'text-yellow-500';
        return 'text-red-500';
    };

    const handleViewAsset = (machineId: string) => {
        navigate('/assets', { state: { filters: { machineId } } });
    };

    if (loading) return <div className="dark:text-gray-300">Loading asset dashboard...</div>;

    return (
        <div>
            <h1 className="mb-6 text-xl font-bold text-gray-800 lg:text-2xl dark:text-gray-200">{t('assetDashboard')}</h1>

            <div className="grid grid-cols-1 gap-6 mb-6 sm:grid-cols-2 lg:grid-cols-5">
                {/* FIX: Add missing icon props */}
                <DashboardCard title={t('averageAssetHealth')} value={`${assetMetrics.averageHealthScore} / 100`} icon={<ShieldCheckIcon className="w-8 h-8" />} color={parseInt(assetMetrics.averageHealthScore) > 70 ? 'green' : parseInt(assetMetrics.averageHealthScore) > 40 ? 'yellow' : 'red'} />
                <DashboardCard title="Total Assets" value={assetMetrics.totalAssets} icon={<CubeIcon className="w-8 h-8" />} />
                <DashboardCard title="Operational Assets" value={`${assetMetrics.operationalAssets} / ${assetMetrics.totalAssets} (${assetMetrics.operationalPercentage}%)`} icon={<CheckCircleIcon className="w-8 h-8" />} color="green" />
                <DashboardCard title="Overall Uptime (30d)" value={`${assetMetrics.uptimePercentage}%`} icon={<ClockIcon className="w-8 h-8" />} color={parseFloat(assetMetrics.uptimePercentage) > 95 ? 'green' : 'yellow'} />
                <DashboardCard title="Total Downtime (30d)" value={`${assetMetrics.totalDowntimeHours} hrs`} icon={<ExclamationTriangleIcon className="w-8 h-8" />} color="red" />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Downtime by Asset (Last 30 Days)</h2>
                    <BarChart data={downtimeByAssetData} />
                </div>
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Assets by Status</h2>
                    <PieChart data={assetsByStatusData} />
                </div>
            </div>

            <div className="mt-6 p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">{t('lowestHealthAssets')}</h2>
                <div className="overflow-x-auto mt-4">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Asset Name</th>
                                <th scope="col" className="px-6 py-3">Location</th>
                                <th scope="col" className="px-6 py-3 text-right">Health Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {lowestHealthAssets.map(asset => (
                                <tr key={asset.id} onClick={() => handleViewAsset(asset.id)} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{asset.name}</td>
                                    <td className="px-6 py-4">{asset.location}</td>
                                    <td className={`px-6 py-4 text-right font-bold text-lg ${getHealthColor(asset.healthScore ?? 0)}`}>
                                        {asset.healthScore ?? 'N/A'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AssetDashboard;
