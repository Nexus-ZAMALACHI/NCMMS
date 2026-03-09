
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import IncidentReportForm from '../../components/IncidentReportForm';
import { fetchUsers, createIncidentReport } from '../../services/mockApiService';
import { User } from '../../types';

const IncidentReportFormPage: React.FC = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers().then(data => {
            setUsers(data);
            setLoading(false);
        });
    }, []);

    const handleSubmit = async (data: any) => {
        await createIncidentReport(data);
        navigate('/safety/incidents');
    };

    if (loading) return <div className="p-6 text-gray-600 dark:text-gray-300">Loading...</div>;

    return (
        <div className="max-w-3xl mx-auto">
             <button onClick={() => navigate(-1)} className="mb-4 text-sm text-indigo-600 hover:underline dark:text-indigo-400">← Back</button>
            <IncidentReportForm
                users={users}
                onCancel={() => navigate(-1)}
                onSubmit={handleSubmit}
            />
        </div>
    );
};

export default IncidentReportFormPage;
