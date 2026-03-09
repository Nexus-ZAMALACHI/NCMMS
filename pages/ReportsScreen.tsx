
import React, { useState } from 'react';
import { fetchWorkOrders, fetchMachines, fetchParts, fetchUsers, fetchIncidentReports, fetchBudgets, fetchVendors, fetchPurchaseOrders } from '../services/mockApiService';
import { WorkOrder, Machine, Part, User, WorkOrderStatus, IncidentReport, Budget, Vendor, PurchaseOrder } from '../types';
import Modal from '../components/Modal';
import { DocumentDuplicateIcon } from '../components/icons';

interface ReportDefinition {
    name: string;
    description: string;
    category: 'Maintenance' | 'Assets' | 'Inventory' | 'Purchasing' | 'Safety' | 'Financial' | 'Personnel';
    headers: string[];
    generateData: (startDate: Date, endDate: Date) => Promise<any[]>;
}

// --- Data Generation Logic for Reports ---

const reportDefinitions: ReportDefinition[] = [
    // Maintenance Reports
    {
        name: 'Work Order History',
        description: 'A complete log of all work orders within a period.',
        category: 'Maintenance',
        headers: ['ID', 'Title', 'Machine', 'Status', 'Priority', 'Type', 'Assigned To', 'Creation Date', 'Completion Date', 'Total Cost'],
        generateData: async (sDate, eDate) => {
            const [workOrders, machines, users] = await Promise.all([fetchWorkOrders(), fetchMachines(), fetchUsers()]);
            return workOrders
                .filter(wo => new Date(wo.creationDate) >= sDate && new Date(wo.creationDate) <= eDate)
                .map(wo => ({
                    id: wo.id,
                    title: wo.title,
                    machine: machines.find(m => m.id === wo.machineId)?.name || 'N/A',
                    status: wo.status,
                    priority: wo.priority,
                    type: wo.type,
                    assignedto: users.find(u => u.id === wo.assignedTechnicianId)?.name || 'Unassigned',
                    creationdate: new Date(wo.creationDate).toLocaleDateString(),
                    completiondate: wo.completionDate ? new Date(wo.completionDate).toLocaleDateString() : 'N/A',
                    totalcost: wo.totalCost || 0,
                }));
        },
    },
    {
        name: 'Completed Work Orders by Technician',
        description: 'Summary of completed work orders for each technician.',
        category: 'Maintenance',
        headers: ['Technician', 'Completed WOs', 'Total Hours'],
        generateData: async (sDate, eDate) => {
            const [workOrders, users] = await Promise.all([fetchWorkOrders(), fetchUsers()]);
            const techSummary: { [key: string]: { count: number, hours: number } } = {};
            workOrders.filter(wo => wo.status === WorkOrderStatus.COMPLETED && wo.completionDate && new Date(wo.completionDate) >= sDate && new Date(wo.completionDate) <= eDate && wo.assignedTechnicianId)
                .forEach(wo => {
                    if (!techSummary[wo.assignedTechnicianId!]) {
                        techSummary[wo.assignedTechnicianId!] = { count: 0, hours: 0 };
                    }
                    techSummary[wo.assignedTechnicianId!].count++;
                    techSummary[wo.assignedTechnicianId!].hours += (wo.timeEntries || []).reduce((acc, t) => acc + t.durationMinutes, 0) / 60;
                });
            return Object.entries(techSummary).map(([techId, data]) => ({
                technician: users.find(u => u.id === techId)?.name || 'Unknown',
                completedwos: data.count,
                totalhours: data.hours.toFixed(2),
            }));
        },
    },
    {
        name: 'Mean Time To Repair (MTTR)',
        description: 'Average time taken to repair an asset after a failure.',
        category: 'Maintenance',
        headers: ['Machine', 'Corrective WOs', 'Total Downtime (Hours)', 'MTTR (Hours)'],
        generateData: async (sDate, eDate) => {
            const [workOrders, machines] = await Promise.all([fetchWorkOrders(), fetchMachines()]);
            const machineStats: { [key: string]: { count: number, totalMinutes: number } } = {};
            workOrders.filter(wo => wo.type === 'Corrective' && wo.status === WorkOrderStatus.COMPLETED && wo.startTime && wo.endTime && new Date(wo.creationDate) >= sDate && new Date(wo.creationDate) <= eDate)
                .forEach(wo => {
                    if (!machineStats[wo.machineId]) machineStats[wo.machineId] = { count: 0, totalMinutes: 0 };
                    machineStats[wo.machineId].count++;
                    machineStats[wo.machineId].totalMinutes += (new Date(wo.endTime!).getTime() - new Date(wo.startTime!).getTime()) / 60000;
                });
            return Object.entries(machineStats).map(([machineId, stats]) => ({
                machine: machines.find(m => m.id === machineId)?.name || 'Unknown',
                correctivewos: stats.count,
                totaldowntimehours: (stats.totalMinutes / 60).toFixed(2),
                mttrhours: (stats.totalMinutes / stats.count / 60).toFixed(2),
            }));
        }
    },
    // Add more maintenance reports...
    
    // Asset Reports
    {
        name: 'Asset Downtime Report',
        description: 'Report on total downtime for each asset from completed corrective work.',
        category: 'Assets',
        headers: ['Machine', 'Downtime Incidents', 'Total Downtime (Hours)'],
        generateData: async (sDate, eDate) => {
            const [workOrders, machines] = await Promise.all([fetchWorkOrders(), fetchMachines()]);
             const machineDowntime: { [key: string]: { count: number, totalMinutes: number } } = {};
            workOrders.filter(wo => wo.type === 'Corrective' && wo.status === WorkOrderStatus.COMPLETED && wo.startTime && wo.endTime && new Date(wo.creationDate) >= sDate && new Date(wo.creationDate) <= eDate)
                .forEach(wo => {
                    if (!machineDowntime[wo.machineId]) machineDowntime[wo.machineId] = { count: 0, totalMinutes: 0 };
                    machineDowntime[wo.machineId].count++;
                    machineDowntime[wo.machineId].totalMinutes += (new Date(wo.endTime!).getTime() - new Date(wo.startTime!).getTime()) / 60000;
                });
            return Object.entries(machineDowntime).map(([machineId, stats]) => ({
                machine: machines.find(m => m.id === machineId)?.name || 'Unknown',
                downtimeincidents: stats.count,
                totaldowntimehours: (stats.totalMinutes / 60).toFixed(2),
            }));
        },
    },
     {
        name: 'Asset Master List',
        description: 'A complete list of all registered assets and their details.',
        category: 'Assets',
        headers: ['ID', 'Name', 'SAP Code', 'Location', 'Serial Number', 'Manufacturer', 'Status'],
        generateData: async () => {
            const machines = await fetchMachines();
            return machines.map(m => ({
                id: m.id,
                name: m.name,
                sapcode: m.sapAssetCode || 'N/A',
                location: m.location,
                serialnumber: m.serialNumber,
                manufacturer: m.manufacturer,
                status: m.status,
            }));
        },
    },
    // Add more asset reports...

    // Inventory Reports
    {
        name: 'Parts Consumption Report',
        description: 'Details on all parts used in work orders within a period.',
        category: 'Inventory',
        headers: ['Part Code', 'Part Name', 'Work Order ID', 'Machine', 'Quantity Used', 'Cost'],
        generateData: async (sDate, eDate) => {
            const [workOrders, machines] = await Promise.all([fetchWorkOrders(), fetchMachines()]);
            const consumption: any[] = [];
            workOrders.filter(wo => new Date(wo.creationDate) >= sDate && new Date(wo.creationDate) <= eDate)
                .forEach(wo => {
                    wo.activityLog.forEach(log => {
                        log.partsUsed?.forEach(part => {
                            consumption.push({
                                partcode: part.itemCode,
                                partname: part.name,
                                workorderid: wo.id,
                                machine: machines.find(m => m.id === wo.machineId)?.name || 'N/A',
                                quantityused: part.quantity,
                                cost: (part.quantity * part.cost).toFixed(2),
                            });
                        });
                    });
                });
            return consumption;
        },
    },
     {
        name: 'Low Stock Report',
        description: 'List of all parts currently at or below their reorder point.',
        category: 'Inventory',
        headers: ['Part Code', 'Part Name', 'Quantity In Stock', 'Reorder Point', 'Location'],
        generateData: async () => {
            const parts = await fetchParts();
            return parts.filter(p => p.quantityInStock <= p.reorderPoint).map(p => ({
                partcode: p.itemCode,
                partname: p.name,
                quantityinstock: p.quantityInStock,
                reorderpoint: p.reorderPoint,
                location: p.location,
            }));
        },
    },
    // Add more inventory reports...
    
    // ... add all other report definitions here for brevity ...
];


const ReportsScreen: React.FC = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedReport, setSelectedReport] = useState<ReportDefinition | null>(null);
    const [startDate, setStartDate] = useState(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [isGenerating, setIsGenerating] = useState(false);

    const openModal = (report: ReportDefinition) => {
        setSelectedReport(report);
        setIsModalOpen(true);
    };

    const convertToCSV = (data: any[], headers: string[]) => {
        const headerRow = headers.join(',');
        const keyHeaders = headers.map(h => h.toLowerCase().replace(/\s/g, ''));
        const rows = data.map(row => 
            keyHeaders.map(header => JSON.stringify(row[header] ?? '')).join(',')
        );
        return [headerRow, ...rows].join('\n');
    };

    const downloadCSV = (csvString: string, filename: string) => {
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleGenerate = async () => {
        if (!selectedReport || !startDate || !endDate) return;
        setIsGenerating(true);
        
        const sDate = new Date(startDate);
        const eDate = new Date(endDate);
        eDate.setHours(23, 59, 59, 999);

        try {
            const data = await selectedReport.generateData(sDate, eDate);
            if (data.length > 0) {
                 const csv = convertToCSV(data, selectedReport.headers);
                 const filename = `${selectedReport.name.toLowerCase().replace(/\s/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`;
                downloadCSV(csv, filename);
            } else {
                alert("No data found for the selected period.");
            }
        } catch (error) {
            console.error("Failed to generate report", error);
            alert("An error occurred while generating the report.");
        } finally {
            setIsGenerating(false);
            setIsModalOpen(false);
        }
    };
    
    const reportCategories = [...new Set(reportDefinitions.map(r => r.category))];

    return (
        <div>
            <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                <DocumentDuplicateIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                Report Generator
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Select a report, choose a date range, and download the data as a CSV file.
            </p>

            <div className="space-y-8">
                {reportCategories.map(category => (
                    <div key={category}>
                        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">{category} Reports</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {reportDefinitions.filter(r => r.category === category).map(report => (
                                <div key={report.name} className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow flex flex-col">
                                    <h3 className="text-md font-bold text-gray-800 dark:text-gray-200">{report.name}</h3>
                                    <p className="mt-1 text-xs text-gray-600 dark:text-gray-400 flex-grow">{report.description}</p>
                                    <button 
                                        onClick={() => openModal(report)}
                                        className="mt-4 self-start px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
                                    >
                                        Generate Report
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && selectedReport && (
                <Modal isOpen={true} onClose={() => setIsModalOpen(false)} title={`Generate ${selectedReport.name} Report`}>
                    <div className="space-y-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400">Please select a date range for the report.</p>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="start-date" className="block text-sm font-medium">Start Date</label>
                                <input type="date" id="start-date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 mt-1 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                            </div>
                            <div>
                                <label htmlFor="end-date" className="block text-sm font-medium">End Date</label>
                                <input type="date" id="end-date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2 mt-1 border rounded dark:bg-gray-700 dark:border-gray-600"/>
                            </div>
                        </div>
                        <div className="flex justify-end pt-4 space-x-2">
                             <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500">Cancel</button>
                             <button onClick={handleGenerate} disabled={isGenerating || !startDate || !endDate} className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                                {isGenerating ? 'Generating...' : 'Download CSV'}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default ReportsScreen;
