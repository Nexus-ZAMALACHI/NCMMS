
import React, { useEffect, useState, useMemo } from 'react';
import { fetchIncidentReports } from '../../services/mockApiService';
import { IncidentReport, ChartDataPoint, IncidentStatus } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import BarChart from '../../components/charts/BarChart';
import LineChart from '../../components/charts/LineChart';
import PieChart from '../../components/charts/PieChart';
import DashboardCard from '../../components/DashboardCard';
import { Link } from 'react-router-dom';
// FIX: Add icon imports
import { CalendarIcon, ExclamationTriangleIcon } from '../../components/icons';

const SafetyDashboard: React.FC = () => {
    const [reports, setReports] = useState<IncidentReport[]>([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();

    useEffect(() => {
        const loadData = async () => {
            try {
                const reportsData = await fetchIncidentReports();
                setReports(reportsData);
            } catch (error) {
                console.error("Failed to fetch safety dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const safetyMetrics = useMemo(() => {
        const totalIncidents = reports.length;
        const openIncidents = reports.filter(r => r.status === IncidentStatus.OPEN || r.status === IncidentStatus.INVESTIGATING).length;
        const highSeverity = reports.filter(r => r.severity === 'High').length;
        
        const lastIncidentDate = reports.length > 0 ? new Date([...reports].sort((a,b) => new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime())[0].reportDate) : new Date();
        const daysSinceLastIncident = Math.floor((new Date().getTime() - lastIncidentDate.getTime()) / (1000 * 3600 * 24));

        return {
            totalIncidents,
            openIncidents,
            highSeverity,
            daysSinceLastIncident,
        };
    }, [reports]);
    
    const incidentsByMonthData: ChartDataPoint[] = useMemo(() => {
        const months: { [key: string]: number } = {};
        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            months[`${d.getFullYear()}-${d.getMonth()}`] = 0;
        }
        reports.forEach(r => {
            const d = new Date(r.reportDate);
            const key = `${d.getFullYear()}-${d.getMonth()}`;
            if (months.hasOwnProperty(key)) {
                months[key]++;
            }
        });
        return Object.keys(months).map(key => {
            const [year, month] = key.split('-');
            const label = new Date(parseInt(year), parseInt(month)).toLocaleString('default', { month: 'short' });
            return { label, value: months[key] };
        });
    }, [reports]);

    const incidentsBySeverityData: ChartDataPoint[] = useMemo(() => {
        const counts = reports.reduce((acc, r) => {
            acc[r.severity] = (acc[r.severity] || 0) + 1;
            return acc;
        }, {} as Record<'Low' | 'Medium' | 'High', number>);
        
        const colors = { Low: '#10b981', Medium: '#f59e0b', High: '#ef4444' };
        return Object.entries(counts).map(([severity, value]) => ({
            label: severity,
            value,
            color: colors[severity as keyof typeof colors],
        }));
    }, [reports]);

    const incidentsByLocationData: ChartDataPoint[] = useMemo(() => {
         const counts = reports.reduce((acc, r) => {
            acc[r.location] = (acc[r.location] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        
        // FIX: Explicitly type the mapped array to ensure correct type inference for the sort function.
        const dataPoints: ChartDataPoint[] = Object.entries(counts).map(([location, value]) => ({
            label: location,
            // FIX: Ensure value is a number, as Object.entries can lead to 'unknown' type inference.
            value: Number(value),
        }));

        return dataPoints.sort((a,b) => b.value - a.value);
    }, [reports]);

    if (loading) return <div className="dark:text-gray-300">Loading safety dashboard...</div>;

    return (
        <div>
             <div className="flex justify-between items-start">
                <h1 className="mb-6 text-xl font-bold text-gray-800 lg:text-2xl dark:text-gray-200">{t('safetyDashboard')}</h1>
                 <Link to="/safety/incidents" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">View All Incidents</Link>
            </div>
            
            <div className="grid grid-cols-1 gap-6 mb-6 sm:grid-cols-2 lg:grid-cols-4">
                {/* FIX: Add missing icon props */}
                <DashboardCard title="Days Since Last Incident" value={safetyMetrics.daysSinceLastIncident} icon={<CalendarIcon className="w-8 h-8" />} color="green" />
                <DashboardCard title="Total Incidents (All Time)" value={safetyMetrics.totalIncidents} icon={<ExclamationTriangleIcon className="w-8 h-8" />} />
                <DashboardCard title="Open Incidents" value={safetyMetrics.openIncidents} icon={<ExclamationTriangleIcon className="w-8 h-8" />} color={safetyMetrics.openIncidents > 0 ? "yellow" : "green"} />
                <DashboardCard title="High Severity Incidents" value={safetyMetrics.highSeverity} icon={<ExclamationTriangleIcon className="w-8 h-8" />} color={safetyMetrics.highSeverity > 0 ? "red" : "green"} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Incident Trend (Last 6 Months)</h2>
                    <LineChart data={incidentsByMonthData} />
                </div>
                 <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Incidents by Severity</h2>
                    <PieChart data={incidentsBySeverityData} />
                </div>
                 <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800 lg:col-span-2">
                    <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Incidents by Location</h2>
                    <BarChart data={incidentsByLocationData} />
                </div>
            </div>
        </div>
    );
};

export default SafetyDashboard;
