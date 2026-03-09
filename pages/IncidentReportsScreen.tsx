
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchIncidentReports, fetchUsers, updateIncidentReport } from '../services/mockApiService';
import { IncidentReport, User } from '../types';
import { PlusIcon } from '../components/icons';
import IncidentReportDetail from '../components/IncidentReportDetail';

const IncidentReportsScreen: React.FC = () => {
    const navigate = useNavigate();
    const [reports, setReports] = useState<IncidentReport[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedReport, setSelectedReport] = useState<IncidentReport | null>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [reportData, userData] = await Promise.all([
                    fetchIncidentReports(),
                    fetchUsers()
                ]);
                setReports(reportData);
                setUsers(userData);
            } catch (error) {
                console.error("Failed to load incident reports", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const handleUpdateReport = async (updatedReport: IncidentReport) => {
        const result = await updateIncidentReport(updatedReport);
        setReports(reports.map(r => r.id === result.id ? result : r));
        setSelectedReport(result);
    };

    if (loading) return <p className="dark:text-gray-200">Loading reports...</p>;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">Incident Reports</h1>
                <button 
                    onClick={() => navigate('/safety/incidents/create')}
                    className="flex items-center px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                >
                    <PlusIcon className="mr-2" />
                    New Incident Report
                </button>
            </div>
            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                 <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Report ID</th>
                            <th scope="col" className="px-6 py-3">Date</th>
                            <th scope="col" className="px-6 py-3">Location</th>
                            <th scope="col" className="px-6 py-3">Severity</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reports.map(report => (
                            <tr key={report.id} onClick={() => setSelectedReport(report)} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                <td className="px-6 py-4 font-medium">#{report.id}</td>
                                <td className="px-6 py-4">{new Date(report.reportDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4">{report.location}</td>
                                <td className="px-6 py-4">{report.severity}</td>
                                <td className="px-6 py-4">{report.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {selectedReport && <IncidentReportDetail report={selectedReport} users={users} onClose={() => setSelectedReport(null)} onUpdate={handleUpdateReport} />}
        </div>
    );
};

export default IncidentReportsScreen;
