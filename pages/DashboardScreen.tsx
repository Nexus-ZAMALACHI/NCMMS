
import React, { useEffect, useState, useMemo } from 'react';
import { fetchWorkOrders, fetchMachines, fetchPMSchedules, fetchParts, fetchRentalContracts } from '../services/mockApiService';
import { WorkOrder, Machine, PMSchedule, WorkOrderStatus, MachineStatus, Part, FailurePrediction, RentalContract, RentalContractStatus } from '../types';
import DashboardCard from '../components/DashboardCard';
import { useLanguage } from '../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { predictFailure } from '../services/geminiService';
import PredictiveAlerts from '../components/PredictiveAlerts';
import { WrenchScrewdriverIcon, ClockIcon, CubeIcon, CalendarIcon, ArchiveBoxIcon, TruckIcon } from '../components/icons';


const DashboardScreen: React.FC = () => {
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [machines, setMachines] = useState<Machine[]>([]);
    const [schedules, setSchedules] = useState<PMSchedule[]>([]);
    const [parts, setParts] = useState<Part[]>([]);
    const [rentalContracts, setRentalContracts] = useState<RentalContract[]>([]);
    const [highRiskAlerts, setHighRiskAlerts] = useState<{ machine: Machine, prediction: FailurePrediction }[]>([]);
    const [loading, setLoading] = useState(true);
    const { t } = useLanguage();
    const navigate = useNavigate();

    useEffect(() => {
        const loadData = async () => {
            try {
                const [woData, machineData, scheduleData, partsData, rentalData] = await Promise.all([
                    fetchWorkOrders(),
                    fetchMachines(),
                    fetchPMSchedules(),
                    fetchParts(),
                    fetchRentalContracts()
                ]);
                setWorkOrders(woData);
                setMachines(machineData);
                setSchedules(scheduleData);
                setParts(partsData);
                setRentalContracts(rentalData);

                runPredictions(machineData, woData);

            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };

        const runPredictions = async (allMachines: Machine[], allWorkOrders: WorkOrder[]) => {
            // Identify candidate machines for prediction (up to 5)
            const correctiveWOs = allWorkOrders
                .filter(wo => wo.type === 'Corrective')
                .sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime());
            
            const recentCorrectiveMachineIds = [...new Set(correctiveWOs.map(wo => wo.machineId))];
            
            const candidateMachines = allMachines
                .filter(m => 
                    m.status !== MachineStatus.OPERATIONAL || 
                    recentCorrectiveMachineIds.includes(m.id)
                )
                .sort((a, b) => {
                    const aIndex = recentCorrectiveMachineIds.indexOf(a.id);
                    const bIndex = recentCorrectiveMachineIds.indexOf(b.id);
                    if (aIndex === -1) return 1;
                    if (bIndex === -1) return -1;
                    return aIndex - bIndex;
                })
                .slice(0, 5);
            
            if (candidateMachines.length === 0) return;

            // Run predictions
            const predictions = await Promise.all(
                candidateMachines.map(async (machine) => {
                    try {
                        const machineWOs = allWorkOrders.filter(wo => wo.machineId === machine.id);
                        const prediction = await predictFailure(machine, machineWOs);
                        return { machine, prediction };
                    } catch (e) {
                        console.error(`Failed to get prediction for machine ${machine.id}`, e);
                        return null;
                    }
                })
            );

            // Filter for high-risk and update state
            const highRisk = predictions.filter(
                (p): p is { machine: Machine, prediction: FailurePrediction } =>
                    p !== null && p.prediction.riskLevel === 'High'
            );
            
            setHighRiskAlerts(highRisk);
        };
        
        loadData();
    }, []);

    const dashboardStats = useMemo(() => {
        const openWO = workOrders.filter(wo => wo.status === WorkOrderStatus.OPEN).length;
        const inProgressWO = workOrders.filter(wo => wo.status === WorkOrderStatus.IN_PROGRESS).length;
        const machinesDown = machines.filter(m => m.status !== MachineStatus.OPERATIONAL).length;
        const overdueTasks = workOrders.filter(wo => wo.dueDate && new Date(wo.dueDate) < new Date() && wo.status !== WorkOrderStatus.COMPLETED).length;
        const schedulesDue = schedules.filter(s => new Date(s.nextDueDate) < new Date()).length;
        const lowStock = parts.filter(p => p.quantityInStock <= p.reorderPoint).length;
        const rentedOut = rentalContracts.filter(rc => rc.status === RentalContractStatus.ACTIVE || rc.status === RentalContractStatus.OVERDUE).length;
        const overdueRentals = rentalContracts.filter(rc => new Date(rc.expectedReturnDate) < new Date() && rc.status !== RentalContractStatus.RETURNED).length;


        return { openWO, inProgressWO, machinesDown, overdueTasks, schedulesDue, lowStock, rentedOut, overdueRentals };
    }, [workOrders, machines, schedules, parts, rentalContracts]);
    
    if (loading) return <div className="dark:text-gray-300">Loading dashboard...</div>;

    const cards = [
        { title: t('openWorkOrders'), value: dashboardStats.openWO, icon: <WrenchScrewdriverIcon className="w-8 h-8"/>, color: 'blue', onClick: () => navigate('/maintenance', { state: { filters: { status: [WorkOrderStatus.OPEN] } } }) },
        { title: t('inProgress'), value: dashboardStats.inProgressWO, icon: <ClockIcon className="w-8 h-8"/>, color: 'yellow', onClick: () => navigate('/maintenance', { state: { filters: { status: [WorkOrderStatus.IN_PROGRESS] } } }) },
        { title: t('machinesDown'), value: dashboardStats.machinesDown, icon: <CubeIcon className="w-8 h-8"/>, color: 'red', onClick: () => navigate('/assets', { state: { filters: { machineStatus: [MachineStatus.OUT_OF_SERVICE, MachineStatus.UNDER_MAINTENANCE] } } }) },
        { title: t('overdueTasks'), value: dashboardStats.overdueTasks, icon: <CalendarIcon className="w-8 h-8"/>, color: 'red', onClick: () => navigate('/maintenance', { state: { filters: { overdue: true } } }) },
        { title: t('pmSchedulesDue'), value: dashboardStats.schedulesDue, icon: <CalendarIcon className="w-8 h-8"/>, color: 'yellow', onClick: () => navigate('/pm-schedules', { state: { filters: { due: true } } }) },
        { title: t('lowStockParts'), value: dashboardStats.lowStock, icon: <ArchiveBoxIcon className="w-8 h-8"/>, color: 'red', onClick: () => navigate('/parts', { state: { filters: { lowStock: true } } }) },
        { title: t('equipmentRentedOut'), value: dashboardStats.rentedOut, icon: <TruckIcon className="w-8 h-8"/>, color: 'blue', onClick: () => navigate('/rental/contracts') },
        { title: t('overdueRentals'), value: dashboardStats.overdueRentals, icon: <TruckIcon className="w-8 h-8"/>, color: 'red', onClick: () => navigate('/rental/contracts') },
    ];

    return (
        <div>
            <h1 className="mb-6 text-xl font-bold text-gray-800 lg:text-2xl dark:text-gray-200">{t('dashboard')}</h1>

            <PredictiveAlerts alerts={highRiskAlerts} />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {cards.map(card => (
                     <button key={card.title} onClick={card.onClick} className="text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 rounded-lg">
                        <DashboardCard
                            title={card.title}
                            value={card.value}
                            icon={card.icon}
                            color={card.color as any}
                        />
                    </button>
                ))}
            </div>
            {/* Additional dashboard components like charts can be added here */}
        </div>
    );
};

export default DashboardScreen;