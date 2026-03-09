
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PMScheduleForm from '../../components/PMScheduleForm';
import { fetchMachines, createPMSchedule } from '../../services/mockApiService';
import { Machine } from '../../types';

const PMScheduleFormPage: React.FC = () => {
    const navigate = useNavigate();
    const [machines, setMachines] = useState<Machine[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMachines().then(data => {
            setMachines(data);
            setLoading(false);
        });
    }, []);

    const handleSubmit = async (data: any) => {
        await createPMSchedule(data);
        navigate('/pm-schedules');
    };

    if (loading) return <div className="p-6 text-gray-600 dark:text-gray-300">Loading...</div>;

    return (
        <div className="max-w-2xl mx-auto">
            <button onClick={() => navigate(-1)} className="mb-4 text-sm text-indigo-600 hover:underline dark:text-indigo-400">← Back</button>
            <PMScheduleForm
                machines={machines}
                onCancel={() => navigate(-1)}
                onSubmit={handleSubmit}
            />
        </div>
    );
};

export default PMScheduleFormPage;
