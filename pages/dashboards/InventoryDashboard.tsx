
import React, { useEffect, useState, useMemo } from 'react';
import { fetchParts, fetchWorkOrders } from '../../services/mockApiService';
import { Part, WorkOrder, ChartDataPoint } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import DashboardCard from '../../components/DashboardCard';
import { Link } from 'react-router-dom';
// FIX: Add icon imports
import { BanknotesIcon, ArchiveBoxIcon, ExclamationTriangleIcon } from '../../components/icons';

const InventoryDashboard: React.FC = () => {
    const [parts, setParts] = useState<Part[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    useEffect(() => {
        const loadData = async () => {
            try {
                const [partsData, workOrdersData] = await Promise.all([
                    fetchParts(),
                    fetchWorkOrders(),
                ]);
                setParts(partsData);
                setWorkOrders(workOrdersData);
            } catch (error) {
                console.error("Failed to fetch inventory dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const inventoryMetrics = useMemo(() => {
        const totalValue = parts.reduce((acc, part) => acc + (part.quantityInStock * part.unitCost), 0);
        const lowStockItems = parts.filter(p => p.quantityInStock <= p.reorderPoint).length;
        const totalItems = parts.length;
        return {
            totalValue: totalValue.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
            lowStockItems,
            totalItems,
        };
    }, [parts]);
    
    const consumptionByPartData: ChartDataPoint[] = useMemo(() => {
        const consumption: { [key: string]: number } = {};
        workOrders.forEach(wo => {
            (wo.activityLog || []).forEach(log => {
                (log.partsUsed || []).forEach(part => {
                    consumption[part.itemCode] = (consumption[part.itemCode] || 0) + part.quantity;
                });
            });
        });

        return Object.entries(consumption)
            .map(([itemCode, qty]) => ({
                label: parts.find(p => p.itemCode === itemCode)?.name || itemCode,
                value: qty,
            }))
            .sort((a,b) => b.value - a.value)
            .slice(0, 10);
    }, [workOrders, parts]);

    const valueByLocationData: ChartDataPoint[] = useMemo(() => {
        const locations: { [key: string]: number } = {};
        parts.forEach(part => {
            const locationKey = part.location.split(',')[0]; // Group by WH-A, WH-B etc.
            locations[locationKey] = (locations[locationKey] || 0) + (part.quantityInStock * part.unitCost);
        });
        
        const colors = ['#4f46e5', '#3b82f6', '#10b981', '#f59e0b'];
        return Object.entries(locations).map(([location, value], i) => ({
            label: location,
            value,
            color: colors[i % colors.length]
        }));
    }, [parts]);


    if (loading) return <div className="dark:text-gray-300">Loading inventory dashboard...</div>;

    return (
        <div>
             <div className="flex justify-between items-start">
                <h1 className="mb-6 text-xl font-bold text-gray-800 lg:text-2xl dark:text-gray-200">{t('inventoryDashboard')}</h1>
                 <Link to="/parts" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">View Full Inventory</Link>
            </div>
            
            <div className="grid grid-cols-1 gap-6 mb-6 sm:grid-cols-3">
                {/* FIX: Add missing icon props */}
                <DashboardCard title="Total Inventory Value" value={inventoryMetrics.totalValue} icon={<BanknotesIcon className="w-8 h-8" />} />
                <DashboardCard title="Total Unique Items" value={inventoryMetrics.totalItems} icon={<ArchiveBoxIcon className="w-8 h-8" />} color="blue" />
                <DashboardCard title="Low Stock Items" value={inventoryMetrics.lowStockItems} icon={<ExclamationTriangleIcon className="w-8 h-8" />} color={inventoryMetrics.lowStockItems > 0 ? 'red' : 'green'} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                 <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800 lg:col-span-2">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Top 10 Consumed Parts</h2>
                    <BarChart data={consumptionByPartData} />
                </div>
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Inventory Value by Location</h2>
                    <PieChart data={valueByLocationData} />
                </div>
            </div>
        </div>
    );
};

export default InventoryDashboard;
