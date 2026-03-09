
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import WorkOrderForm from '../../components/WorkOrderForm';
import { fetchMachines, fetchUsers, fetchWorkOrders, createWorkOrder } from '../../services/mockApiService';
import { Machine, User, WorkOrder } from '../../types';

const WorkOrderFormPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const parentId = searchParams.get('parentId');
    const providedInitialData = location.state?.initialData || {};


    const [machines, setMachines] = useState<Machine[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            const [m, u, w] = await Promise.all([fetchMachines(), fetchUsers(), fetchWorkOrders()]);
            setMachines(m);
            setUsers(u);
            setWorkOrders(w);
            setLoading(false);
        };
        loadData();
    }, []);

    const handleSubmit = async (data: any) => {
        const newWO = await createWorkOrder(data);
        // After creating, navigate to the detail page for the new WO
        navigate(`/work-orders/${newWO.id}`);
    };

    if (loading) return <div className="p-6 text-gray-600 dark:text-gray-300">Loading form...</div>;

    // Pre-fill sub-task data if parentId is present, merge with any other initial data
    const subTaskInitialData: Partial<WorkOrder> | undefined = parentId ? {
        dependentWorkOrderId: parentId,
        title: `Sub-task for #${parentId}`,
    } : undefined;

    const initialValues = { ...providedInitialData, ...subTaskInitialData };

    return (
        <div className="max-w-3xl mx-auto">
            <button onClick={() => navigate(-1)} className="mb-4 text-sm text-indigo-600 hover:underline dark:text-indigo-400">← Back</button>
            <WorkOrderForm
                machines={machines}
                technicians={users.filter(u => u.role === 'Technician')}
                workOrders={workOrders}
                initialValues={initialValues}
                isSubTask={!!parentId}
                onCancel={() => navigate(-1)}
                onSubmit={handleSubmit}
            />
        </div>
    );
};

export default WorkOrderFormPage;
