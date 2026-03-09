
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    fetchWorkOrders, 
    fetchMachines, 
    fetchUsers, 
    fetchParts, 
    fetchPMSchedules, 
    updateWorkOrder as apiUpdateWorkOrder,
    updatePMSchedule as apiUpdatePMSchedule 
} from '../../services/mockApiService';
import { WorkOrder, Machine, User, Part, PMSchedule } from '../../types';
import WorkOrderDetail from '../../components/WorkOrderDetail';

const WorkOrderDetailPage: React.FC = () => {
    const { workOrderId } = useParams<{ workOrderId: string }>();
    const navigate = useNavigate();
    
    // State for all data context
    const [allData, setAllData] = useState<{
        workOrders: WorkOrder[],
        machines: Machine[],
        users: User[],
        parts: Part[],
        schedules: PMSchedule[],
    } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadAllData = async () => {
            setLoading(true);
            try {
                const [workOrders, machines, users, parts, schedules] = await Promise.all([
                    fetchWorkOrders(),
                    fetchMachines(),
                    fetchUsers(),
                    fetchParts(),
                    fetchPMSchedules(),
                ]);
                setAllData({ workOrders, machines, users, parts, schedules });
            } catch (error) {
                console.error("Failed to load data for work order detail", error);
            } finally {
                setLoading(false);
            }
        };
        loadAllData();
    }, [workOrderId]); // Reload if ID changes

    const handleUpdateWorkOrder = async (updatedWO: WorkOrder) => {
        await apiUpdateWorkOrder(updatedWO);
        // Refresh data to ensure consistency
        const workOrders = await fetchWorkOrders();
        setAllData(prev => prev ? { ...prev, workOrders } : null);
    };

    const handleUpdatePMSchedule = async (updatedSchedule: PMSchedule) => {
        await apiUpdatePMSchedule(updatedSchedule);
        const schedules = await fetchPMSchedules();
        setAllData(prev => prev ? { ...prev, schedules } : null);
    };

    const handleCreateSubTask = (data: any) => {
        navigate('/work-orders/create', { state: { initialData: data } });
    };

    if (loading || !allData) {
        return <div className="p-6">Loading work order details...</div>;
    }

    const currentWorkOrder = allData.workOrders.find(wo => wo.id === workOrderId);

    if (!currentWorkOrder) {
        return <div className="p-6">Work Order not found.</div>;
    }

    return (
        <div>
            <button onClick={() => navigate(-1)} className="mb-4 text-sm text-indigo-600 hover:underline dark:text-indigo-400">
                ← Back to Work Orders
            </button>
            <WorkOrderDetail
                workOrder={currentWorkOrder}
                machines={allData.machines}
                users={allData.users}
                parts={allData.parts}
                schedules={allData.schedules}
                workOrders={allData.workOrders}
                onClose={() => navigate('/maintenance')}
                onUpdate={handleUpdateWorkOrder}
                onUpdatePMSchedule={handleUpdatePMSchedule}
                onCreateSubTask={handleCreateSubTask}
            />
        </div>
    );
};

export default WorkOrderDetailPage;
