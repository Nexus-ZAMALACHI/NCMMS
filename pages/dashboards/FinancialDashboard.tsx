
import React, { useEffect, useState, useMemo } from 'react';
import { fetchWorkOrders, fetchBudgets, fetchMachines } from '../../services/mockApiService';
import { WorkOrder, Budget, ChartDataPoint, Machine } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import LineChart from '../../components/charts/LineChart';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import DashboardCard from '../../components/DashboardCard';
import { Link } from 'react-router-dom';
// FIX: Add icon import
import { BanknotesIcon } from '../../components/icons';

const FinancialDashboard: React.FC = () => {
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [machines, setMachines] = useState<Machine[]>([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    useEffect(() => {
        const loadData = async () => {
            try {
                const [workOrdersData, budgetsData, machinesData] = await Promise.all([
                    fetchWorkOrders(),
                    fetchBudgets(),
                    fetchMachines(),
                ]);
                setWorkOrders(workOrdersData);
                setBudgets(budgetsData);
                setMachines(machinesData);
            } catch (error) {
                console.error("Failed to fetch financial dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const financialMetrics = useMemo(() => {
        const recentWorkOrders = workOrders.filter(wo => new Date(wo.creationDate) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
        const totalCost = recentWorkOrders.reduce((acc, wo) => acc + (wo.totalCost || 0), 0);
        
        const activeBudget = budgets.find(b => new Date() >= new Date(b.startDate) && new Date() <= new Date(b.endDate));
        const budgetSpent = activeBudget?.spentAmount || 0;
        const budgetTotal = activeBudget?.totalAmount || 0;
        const budgetVariance = budgetTotal - budgetSpent;

        return {
            totalCost30d: totalCost.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
            budgetSpent: budgetSpent.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
            budgetVariance: budgetVariance.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
            budgetVarianceNum: budgetVariance,
        };
    }, [workOrders, budgets]);

    const spendingByMonthData: ChartDataPoint[] = useMemo(() => {
        const months: { [key: string]: number } = {};
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            months[`${d.getFullYear()}-${d.getMonth()}`] = 0;
        }
        workOrders.filter(wo => wo.status === 'Completed').forEach(wo => {
            const d = new Date(wo.completionDate!);
            const key = `${d.getFullYear()}-${d.getMonth()}`;
            if (months.hasOwnProperty(key)) {
                months[key] += wo.totalCost || 0;
            }
        });
        return Object.keys(months).map(key => {
            const [year, month] = key.split('-');
            const label = new Date(parseInt(year), parseInt(month)).toLocaleString('default', { month: 'short' });
            return { label, value: months[key] };
        });
    }, [workOrders]);
    
    const costByTypeData: ChartDataPoint[] = useMemo(() => {
        let totalPartsCost = 0;
        let totalLaborCost = 0;
        workOrders.forEach(wo => {
            const partsCost = (wo.activityLog || []).flatMap(al => al.partsUsed || []).reduce((sum, part) => sum + (part.cost * part.quantity), 0);
            const laborCost = (wo.timeEntries || []).reduce((sum, entry) => sum + (entry.durationMinutes / 60 * 60), 0); // Assuming $60/hr
            totalPartsCost += partsCost;
            totalLaborCost += laborCost;
        });
        return [
            { label: 'Parts Cost', value: totalPartsCost, color: '#3b82f6' },
            { label: 'Labor Cost', value: totalLaborCost, color: '#10b981' },
        ];
    }, [workOrders]);

    const spendingByAssetData: ChartDataPoint[] = useMemo(() => {
        const costs: { [key: string]: number } = {};
        workOrders.forEach(wo => {
            costs[wo.machineId] = (costs[wo.machineId] || 0) + (wo.totalCost || 0);
        });
        return Object.entries(costs).map(([machineId, cost]) => ({
            label: machines.find(m => m.id === machineId)?.name || 'Unknown',
            value: cost,
        })).sort((a,b) => b.value - a.value).slice(0, 10);
    }, [workOrders, machines]);

    if (loading) return <div className="dark:text-gray-300">Loading financial dashboard...</div>;

    return (
        <div>
            <div className="flex justify-between items-start">
                <h1 className="mb-6 text-xl font-bold text-gray-800 lg:text-2xl dark:text-gray-200">{t('financialDashboard')}</h1>
                <Link to="/budgets" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">View All Budgets</Link>
            </div>


            <div className="grid grid-cols-1 gap-6 mb-6 sm:grid-cols-3">
                {/* FIX: Add missing icon props */}
                <DashboardCard title="Total Maintenance Cost (30d)" value={financialMetrics.totalCost30d} icon={<BanknotesIcon className="w-8 h-8" />} color="blue" />
                <DashboardCard title="Current Budget Spent" value={financialMetrics.budgetSpent} icon={<BanknotesIcon className="w-8 h-8" />} color="yellow" />
                <DashboardCard title="Budget Variance" value={financialMetrics.budgetVariance} icon={<BanknotesIcon className="w-8 h-8" />} color={financialMetrics.budgetVarianceNum >= 0 ? 'green' : 'red'} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Maintenance Spending Over Time</h2>
                    <LineChart data={spendingByMonthData} />
                </div>
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Cost by Type (All Time)</h2>
                    <PieChart data={costByTypeData} />
                </div>
                 <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800 lg:col-span-2">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Top 10 Spending by Asset</h2>
                    <BarChart data={spendingByAssetData} />
                </div>
            </div>
        </div>
    );
};

export default FinancialDashboard;
