
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { WorkOrder, Machine, User, Part, PMSchedule, SafetyProcedure, TimeEntry, ActivityLog, PartUsed, WorkOrderStatus } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { SparklesIcon, ClipboardListIcon, VideoCameraIcon, ClockIcon, CubeIcon, PlusIcon, ShieldCheckIcon, CheckCircleIcon } from './icons';
import { summarizeWorkOrder, generateTextInstructions, generateVideo } from '../services/geminiService';
import { addTimeEntryToWorkOrder, fetchSafetyProcedures } from '../services/mockApiService';
import ReactMarkdown from 'react-markdown';
import VeoApiKeyManager from './VeoApiKeyManager';
import { useAuth } from '../context/AuthContext';
import PMCompletionModal from './PMCompletionModal';
import LogTimeModal from './LogTimeModal';
import SafetyProcedureDetail from './SafetyProcedureDetail';


interface WorkOrderDetailProps {
    workOrder: WorkOrder;
    machines: Machine[];
    users: User[];
    parts: Part[];
    schedules: PMSchedule[];
    workOrders: WorkOrder[];
    onClose: () => void;
    onUpdate: (updatedWorkOrder: WorkOrder) => void;
    onUpdatePMSchedule: (schedule: PMSchedule) => void;
    onCreateSubTask: (data: Omit<WorkOrder, 'id' | 'creationDate' | 'activityLog' | 'status'>) => void;
}

const QRCodeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" />
    </svg>
);


const WorkOrderDetail: React.FC<WorkOrderDetailProps> = ({ workOrder, machines, users, parts, onClose, onUpdate, schedules, onUpdatePMSchedule, workOrders, onCreateSubTask }) => {
    const { t } = useLanguage();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isSummarizing, setIsSummarizing] = useState(false);
    const [summary, setSummary] = useState<string | null>(null);
    const [isGeneratingText, setIsGeneratingText] = useState(false);
    const [generatedText, setGeneratedText] = useState<string | null>(workOrder.generatedInstructions || null);
    const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(workOrder.generatedVideoUrl || null);
    const [videoError, setVideoError] = useState('');
    const [keyCheckId, setKeyCheckId] = useState(0);
    const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    
    const [editableDueDate, setEditableDueDate] = useState(workOrder.dueDate ? new Date(workOrder.dueDate).toISOString().split('T')[0] : '');
    const [editableTechnicianId, setEditableTechnicianId] = useState(workOrder.assignedTechnicianId || '');

    const [activeTab, setActiveTab] = useState<'safety' | 'activity' | 'time' | 'parts' | 'qrcode'>('safety');
    const [partEntryId, setPartEntryId] = useState('');
    const [partEntryQty, setPartEntryQty] = useState('1');
    const [pmToConfirm, setPmToConfirm] = useState<PMSchedule | null>(null);
    const [isLogTimeModalOpen, setIsLogTimeModalOpen] = useState(false);
    
    // Safety State
    const [safetyProcedures, setSafetyProcedures] = useState<SafetyProcedure[]>([]);
    const [selectedProcedure, setSelectedProcedure] = useState<SafetyProcedure | null>(null);
    const [safetyChecklist, setSafetyChecklist] = useState({
        proceduresReviewed: false,
        permitsObtained: !(workOrder.permitsRequired && workOrder.permitsRequired.length > 0),
        ppeConfirmed: false,
        lotoApplied: !workOrder.safetyProcedureIds?.some(id => safetyProcedures.find(p => p.id === id)?.lockoutTagoutRequired),
    });

    // Closure / RCA State
    const [isCompleting, setIsCompleting] = useState(false);
    const [closureData, setClosureData] = useState({
        failureCode: workOrder.failureCode || '',
        rootCause: workOrder.rootCause || '',
        resolutionNotes: workOrder.resolutionNotes || '',
    });

    const isSafetyChecklistComplete = useMemo(() => Object.values(safetyChecklist).every(Boolean), [safetyChecklist]);

     useEffect(() => {
        fetchSafetyProcedures().then(setSafetyProcedures);
    }, []);

    const machine = machines.find(m => m.id === workOrder.machineId);
    
    const hasUnsavedChanges = generatedText !== workOrder.generatedInstructions || generatedVideoUrl !== workOrder.generatedVideoUrl;
    
    const dependency = useMemo(() => {
        if (!workOrder.dependentWorkOrderId) return null;
        return workOrders.find(wo => wo.id === workOrder.dependentWorkOrderId);
    }, [workOrder.dependentWorkOrderId, workOrders]);

    const isDependencyMet = useMemo(() => {
        if (!dependency) return true; // No dependency, so it's met
        return dependency.status === WorkOrderStatus.COMPLETED;
    }, [dependency]);


    const handleSummarize = async () => {
        setIsSummarizing(true);
        try {
            const result = await summarizeWorkOrder(workOrder);
            setSummary(result);
        } catch (error) {
            console.error("Failed to summarize work order", error);
            setSummary("Error: Could not generate summary.");
        } finally {
            setIsSummarizing(false);
        }
    };
    
    const handleGenerateText = async () => {
        setIsGeneratingText(true);
        try {
            const prompt = `Task: ${workOrder.title}\nDescription: ${workOrder.description}`;
            const systemInstruction = "You are an expert maintenance technician writing a step-by-step guide. Based on the task, create clear, numbered instructions for another technician to follow. Use markdown for formatting.";
            const result = await generateTextInstructions(prompt, systemInstruction);
            setGeneratedText(result);
        } catch (error) {
            console.error("Error generating text instructions:", error);
            setGeneratedText("Failed to generate instructions.");
        } finally {
            setIsGeneratingText(false);
        }
    };

    const handleGenerateVideo = async () => {
        setIsGeneratingVideo(true);
        setVideoError('');
        try {
            const prompt = `Create a step-by-step instructional video for a maintenance technician on how to perform the following task: "${workOrder.title}". The description is: "${workOrder.description}". The video should be clear and easy to follow.`;
            const result = await generateVideo(prompt, videoAspectRatio);
            setGeneratedVideoUrl(result);
        } catch (err: any) {
             if (err.message === "API_KEY_NOT_FOUND") {
                setVideoError("API Key not found or invalid. Please re-select your API key.");
                setKeyCheckId(prev => prev + 1);
            } else {
                setVideoError(err.message || 'An error occurred during video generation.');
            }
        } finally {
            setIsGeneratingVideo(false);
        }
    };
    
    const handleSaveChanges = () => {
        onUpdate({ 
            ...workOrder, 
            generatedInstructions: generatedText || undefined,
            generatedVideoUrl: generatedVideoUrl || undefined,
        });
    };
    
    const handleFieldUpdate = (field: 'assignedTechnicianId' | 'dueDate', value: string) => {
        let finalValue = value;
        if (field === 'dueDate' && value) {
            finalValue = new Date(value).toISOString();
        }

        onUpdate({
            ...workOrder,
            [field]: finalValue
        });
    };

    const handleLogTime = async (data: { technicianId: string; durationMinutes: number; date: string; notes?: string; }) => {
        const updatedWorkOrder = await addTimeEntryToWorkOrder(workOrder.id, data);
        onUpdate(updatedWorkOrder);
        setIsLogTimeModalOpen(false);
    };

    const handleAddPartUsed = () => {
        if (!partEntryId || !partEntryQty || parseInt(partEntryQty) <= 0) {
            alert("Please select a part and enter a valid quantity.");
            return;
        }
        const selectedPart = parts.find(p => p.id === partEntryId);
        if (!selectedPart) {
            alert("Selected part not found.");
            return;
        }
        const quantity = parseInt(partEntryQty, 10);
        const partCost = selectedPart.unitCost * quantity;
        const newPartUsed: PartUsed = {
            itemCode: selectedPart.itemCode,
            name: selectedPart.name,
            quantity,
            cost: selectedPart.unitCost,
        };
        const newActivityLog: ActivityLog = {
            timestamp: new Date().toISOString(),
            technicianId: workOrder.assignedTechnicianId || users[0]?.id,
            notes: `Used part: ${quantity} x ${selectedPart.name}.`,
            partsUsed: [newPartUsed]
        };
        onUpdate({
            ...workOrder,
            activityLog: [...workOrder.activityLog, newActivityLog],
            totalCost: (workOrder.totalCost || 0) + partCost,
        });
        setPartEntryId('');
        setPartEntryQty('1');
    };

    const allPartsUsed = useMemo(() => {
        return workOrder.activityLog.flatMap(log => log.partsUsed || []);
    }, [workOrder.activityLog]);

    const totalPartsCost = useMemo(() => {
        return allPartsUsed.reduce((total, part) => total + (part.quantity * part.cost), 0);
    }, [allPartsUsed]);
    
    const tabClasses = (tabName: 'safety' | 'activity' | 'time' | 'parts' | 'qrcode') => `flex items-center px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${activeTab === tabName ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'}`;

    const handleStartWork = () => {
        const technicianId = workOrder.assignedTechnicianId || user!.id;
        onUpdate({
            ...workOrder,
            status: WorkOrderStatus.IN_PROGRESS,
            startTime: new Date().toISOString(),
            assignedTechnicianId: technicianId,
            activityLog: [
                ...workOrder.activityLog,
                {
                    timestamp: new Date().toISOString(),
                    technicianId: technicianId,
                    notes: 'Work started.',
                    statusChange: WorkOrderStatus.IN_PROGRESS
                }
            ]
        });
    };

    const handleEndWork = () => {
        setIsCompleting(true);
    };

    const handleCompleteWithRCA = () => {
        if (workOrder.pmScheduleId) {
            // If it's a PM, we use the PM workflow but now we can inject RCA data if needed
            // For simplicty, PMs usually have simple close out, but keeping cohesion we allow RCA data saving.
            const relatedSchedule = schedules.find(s => s.id === workOrder.pmScheduleId);
            if (relatedSchedule) {
                setPmToConfirm(relatedSchedule);
                // Pass RCA data to PM modal or handle saving it before updating schedule?
                // Let's update the WO first with RCA data then open PM modal
                onUpdate({
                    ...workOrder,
                    ...closureData
                });
                return; 
            }
        }

        const now = new Date().toISOString();
        onUpdate({
            ...workOrder,
            ...closureData,
            status: WorkOrderStatus.COMPLETED,
            endTime: now,
            completionDate: now,
            activityLog: [
                ...workOrder.activityLog,
                {
                    timestamp: now,
                    technicianId: workOrder.assignedTechnicianId || user!.id,
                    notes: `Work completed. Resolution: ${closureData.resolutionNotes}`,
                    statusChange: WorkOrderStatus.COMPLETED
                }
            ]
        });
        setIsCompleting(false);
    };

    const handleConfirmPMCompletion = () => {
        if (!pmToConfirm) return;

        // 1. Update Work Order
        const now = new Date().toISOString();
        const updatedWorkOrder: WorkOrder = {
             ...workOrder,
             ...closureData, // Include RCA if entered
            status: WorkOrderStatus.COMPLETED,
            endTime: now,
            completionDate: now,
            activityLog: [
                ...workOrder.activityLog,
                {
                    timestamp: now,
                    technicianId: workOrder.assignedTechnicianId || user!.id,
                    notes: 'Work completed (PM Task).',
                    statusChange: WorkOrderStatus.COMPLETED
                }
            ]
        };
        onUpdate(updatedWorkOrder);

        // 2. Update PM Schedule
        const newDueDate = new Date(pmToConfirm.nextDueDate);
        switch (pmToConfirm.frequency) {
            case 'Daily': newDueDate.setDate(newDueDate.getDate() + 1); break;
            case 'Weekly': newDueDate.setDate(newDueDate.getDate() + 7); break;
            case 'Monthly': newDueDate.setMonth(newDueDate.getMonth() + 1); break;
            case 'Quarterly': newDueDate.setMonth(newDueDate.getMonth() + 3); break;
            case 'Annually': newDueDate.setFullYear(newDueDate.getFullYear() + 1); break;
        }

        const updatedSchedule: PMSchedule = {
            ...pmToConfirm,
            nextDueDate: newDueDate.toISOString(),
            completionHistory: [
                ...(pmToConfirm.completionHistory || []),
                {
                    date: now,
                    technicianId: workOrder.assignedTechnicianId || user!.id,
                    workOrderId: workOrder.id
                }
            ]
        };
        onUpdatePMSchedule(updatedSchedule);

        // 3. Close modal
        setPmToConfirm(null);
        setIsCompleting(false);
    };
    

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl">
            <div className="p-6 border-b dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Work Order #{workOrder.id}</h3>
            </div>
            <div className="p-6">
                <div className="space-y-4 text-sm">
                    <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-gray-200">{workOrder.title}</h2>
                    <p className="text-gray-600 dark:text-gray-400">{workOrder.description}</p>
                    
                    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <dl className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
                            <div>
                                <dt className="font-medium text-gray-500 dark:text-gray-400">Status</dt>
                                <dd className="mt-1 text-gray-900 dark:text-gray-100 font-semibold">{workOrder.status}</dd>
                            </div>
                            <div>
                                <dt className="font-medium text-gray-500 dark:text-gray-400">Priority</dt>
                                <dd className="mt-1 text-gray-900 dark:text-gray-100 font-semibold">{workOrder.priority}</dd>
                            </div>
                            <div>
                                <dt className="font-medium text-gray-500 dark:text-gray-400">Total Cost</dt>
                                <dd className="mt-1 text-gray-900 dark:text-gray-100 font-semibold">${workOrder.totalCost?.toFixed(2) || '0.00'}</dd>
                            </div>
                            <div>
                                <dt className="font-medium text-gray-500 dark:text-gray-400">Machine</dt>
                                <dd className="mt-1 text-gray-900 dark:text-gray-100">{machine?.name || 'N/A'}</dd>
                            </div>
                            <div>
                                <dt className="font-medium text-gray-500 dark:text-gray-400">Assigned To</dt>
                                <dd className="mt-1">
                                    <select 
                                        value={editableTechnicianId}
                                        onChange={(e) => {
                                            setEditableTechnicianId(e.target.value);
                                            handleFieldUpdate('assignedTechnicianId', e.target.value);
                                        }}
                                        className="w-full p-1 border rounded text-sm bg-white dark:bg-gray-700 dark:border-gray-600"
                                    >
                                        <option value="">Unassigned</option>
                                        {users.filter(u => u.role === 'Technician').map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                    </select>
                                </dd>
                            </div>
                            <div>
                                <dt className="font-medium text-gray-500 dark:text-gray-400">Due Date</dt>
                                <dd className="mt-1">
                                    <input 
                                        type="date"
                                        value={editableDueDate}
                                        onChange={(e) => {
                                            setEditableDueDate(e.target.value);
                                            handleFieldUpdate('dueDate', e.target.value);
                                        }}
                                        className="w-full p-1 border rounded text-sm bg-white dark:bg-gray-700 dark:border-gray-600"
                                    />
                                </dd>
                            </div>
                            <div>
                                <dt className="font-medium text-gray-500 dark:text-gray-400">Start Time</dt>
                                <dd className="mt-1 text-gray-900 dark:text-gray-100">{workOrder.startTime ? new Date(workOrder.startTime).toLocaleString() : 'Not Started'}</dd>
                            </div>
                            <div>
                                <dt className="font-medium text-gray-500 dark:text-gray-400">End Time</dt>
                                <dd className="mt-1 text-gray-900 dark:text-gray-100">{workOrder.endTime ? new Date(workOrder.endTime).toLocaleString() : 'Not Finished'}</dd>
                            </div>
                            {dependency && (
                                <div className="sm:col-span-2">
                                    <dt className="font-medium text-gray-500 dark:text-gray-400">Depends On</dt>
                                    <dd className="mt-1 text-gray-900 dark:text-gray-100 flex items-center">
                                        <span className="font-semibold">#{dependency.id}</span>
                                        <span className="mx-2">-</span>
                                        <span>{dependency.title}</span>
                                        <span className={`ml-3 px-2 py-0.5 text-xs rounded-full ${dependency.status === WorkOrderStatus.COMPLETED ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'}`}>
                                            {dependency.status}
                                        </span>
                                    </dd>
                                </div>
                            )}
                        </dl>
                    </div>

                    {/* Tabs */}
                    <div className="mt-6">
                        <div className="border-b border-gray-200 dark:border-gray-700">
                            <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                                <button className={tabClasses('safety')} onClick={() => setActiveTab('safety')}><ShieldCheckIcon className="w-5 h-5 mr-2" /> Safety</button>
                                <button className={tabClasses('activity')} onClick={() => setActiveTab('activity')}><ClipboardListIcon className="w-5 h-5 mr-2" /> Activity Log</button>
                                <button className={tabClasses('time')} onClick={() => setActiveTab('time')}><ClockIcon className="w-5 h-5 mr-2" /> Time Entries</button>
                                <button className={tabClasses('parts')} onClick={() => setActiveTab('parts')}><CubeIcon className="w-5 h-5 mr-2" /> Parts Used</button>
                                <button className={tabClasses('qrcode')} onClick={() => setActiveTab('qrcode')}><QRCodeIcon className="w-5 h-5 mr-2" /> QR Code</button>
                            </nav>
                        </div>
                        <div className="py-4">
                            {activeTab === 'safety' && (
                                <div className="space-y-4">
                                    <div className="p-4 border rounded-lg dark:border-gray-700">
                                        <h4 className="font-bold mb-2 text-gray-800 dark:text-gray-200">{t('safetyChecklist')}</h4>
                                        <div className="space-y-2">
                                            {Object.entries({proceduresReviewed: 'Procedures Reviewed', permitsObtained: 'Permits Obtained', ppeConfirmed: 'PPE Confirmed', lotoApplied: 'LOTO Applied'}).map(([key, label]) => (
                                                <label key={key} className="flex items-center"><input type="checkbox" checked={safetyChecklist[key as keyof typeof safetyChecklist]} onChange={() => setSafetyChecklist(s => ({...s, [key]: !s[key as keyof typeof safetyChecklist]}))} className="h-4 w-4 rounded mr-2" /> {label}</label>
                                            ))}
                                        </div>
                                    </div>
                                    {workOrder.safetyProcedureIds && workOrder.safetyProcedureIds.length > 0 && (
                                        <div><h4 className="font-semibold text-gray-800 dark:text-gray-200">Associated Procedures</h4><ul className="list-disc pl-5 mt-1">{workOrder.safetyProcedureIds.map(id => <li key={id} onClick={() => setSelectedProcedure(safetyProcedures.find(p=>p.id===id) || null)} className="text-indigo-600 hover:underline cursor-pointer">{safetyProcedures.find(p=>p.id===id)?.title}</li>)}</ul></div>
                                    )}
                                     {workOrder.permitsRequired && workOrder.permitsRequired.length > 0 && (
                                        <div><h4 className="font-semibold text-gray-800 dark:text-gray-200">{t('permitsRequired')}</h4><ul className="list-disc pl-5 mt-1">{workOrder.permitsRequired.map(p => <li key={p}>{p}</li>)}</ul></div>
                                    )}
                                </div>
                            )}
                            {activeTab === 'activity' && (
                                <div className="space-y-3">{[...workOrder.activityLog].reverse().map((log, i) => <div key={i} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded"><p className="text-xs text-gray-500 dark:text-gray-400">{new Date(log.timestamp).toLocaleString()} - {users.find(u=>u.id===log.technicianId)?.name}</p><p className="text-gray-800 dark:text-gray-200">{log.notes}</p></div>)}</div>
                            )}
                             {activeTab === 'time' && (
                                <div><button onClick={() => setIsLogTimeModalOpen(true)} className="mb-4 px-3 py-1 text-xs bg-indigo-600 text-white rounded hover:bg-indigo-700">Log Time</button><table className="w-full text-left"><thead><tr className="text-xs uppercase"><th className="py-2">Date</th><th className="py-2">Technician</th><th className="py-2">Duration</th><th className="py-2">Notes</th></tr></thead><tbody>{(workOrder.timeEntries || []).map(t=><tr key={t.id} className="border-b dark:border-gray-700"><td>{new Date(t.date).toLocaleDateString()}</td><td>{users.find(u=>u.id===t.technicianId)?.name}</td><td>{t.durationMinutes} min</td><td>{t.notes}</td></tr>)}</tbody><tfoot><tr><td colSpan={2} className="text-right font-bold pt-2">Total:</td><td className="pt-2 font-bold">{(workOrder.timeEntries || []).reduce((sum, t) => sum + t.durationMinutes, 0)} min</td><td></td></tr></tfoot></table></div>
                            )}
                             {activeTab === 'parts' && (
                                <div><div className="flex gap-2 mb-4 items-end"><div className="flex-1"><label className="text-xs">Part</label><select value={partEntryId} onChange={e=>setPartEntryId(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"><option>Select a part...</option>{parts.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div className="w-20"><label className="text-xs">Qty</label><input type="number" value={partEntryQty} onChange={e=>setPartEntryQty(e.target.value)} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"/></div><button onClick={handleAddPartUsed} className="px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"><PlusIcon/></button></div><table className="w-full text-left"><thead><tr className="text-xs uppercase"><th className="py-2">Item Code</th><th className="py-2">Name</th><th className="py-2">Qty</th><th className="py-2">Cost</th></tr></thead><tbody>{allPartsUsed.map((p,i)=><tr key={i} className="border-b dark:border-gray-700"><td>{p.itemCode}</td><td>{p.name}</td><td>{p.quantity}</td><td>${(p.cost * p.quantity).toFixed(2)}</td></tr>)}</tbody><tfoot><tr><td colSpan={3} className="text-right font-bold pt-2">Total:</td><td className="pt-2 font-bold">${totalPartsCost.toFixed(2)}</td></tr></tfoot></table></div>
                            )}
                            {activeTab === 'qrcode' && (
                                <div className="text-center"><img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${workOrder.id}`} alt="Work Order QR Code" className="mx-auto" /><p className="text-xs mt-2 text-gray-500">Scan to open on a mobile device.</p></div>
                            )}
                        </div>
                    </div>

                     {/* AI Toolkit */}
                    <div className="mt-6 p-4 border border-indigo-200 dark:border-indigo-800/50 rounded-lg">
                        <h4 className="flex items-center font-semibold text-gray-800 dark:text-gray-200">{t('aiToolkit')}</h4>
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <button onClick={handleSummarize} disabled={isSummarizing} className="p-3 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400 flex items-center justify-center">
                                <SparklesIcon className="w-5 h-5 mr-2" />
                                {isSummarizing ? t('generating') : t('summarizeAndSuggest')}
                            </button>
                            <button onClick={handleGenerateText} disabled={isGeneratingText} className="p-3 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-400 flex items-center justify-center">
                                <ClipboardListIcon className="w-5 h-5 mr-2" />
                                {isGeneratingText ? t('generating') : t('generateTextInstructions')}
                            </button>
                             <VeoApiKeyManager key={keyCheckId}>
                                <div className="flex items-center gap-2">
                                     <select value={videoAspectRatio} onChange={e => setVideoAspectRatio(e.target.value as any)} className="p-2 border rounded text-sm bg-white dark:bg-gray-700 dark:border-gray-600 h-full">
                                        <option value="16:9">16:9</option>
                                        <option value="9:16">9:16</option>
                                    </select>
                                    <button onClick={handleGenerateVideo} disabled={isGeneratingVideo} className="flex-grow p-3 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-400 flex items-center justify-center">
                                        <VideoCameraIcon className="w-5 h-5 mr-2" />
                                        {isGeneratingVideo ? t('generating') : t('generateVideoGuide')}
                                    </button>
                                </div>
                            </VeoApiKeyManager>
                        </div>
                        {summary && <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded prose prose-sm dark:prose-invert max-w-none"><ReactMarkdown>{summary}</ReactMarkdown></div>}
                        {generatedText && <div className="mt-4"><h5>{t('instructions')}</h5><div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded prose prose-sm dark:prose-invert max-w-none"><ReactMarkdown>{generatedText}</ReactMarkdown></div></div>}
                        {videoError && <p className="mt-4 text-sm text-red-500">{videoError}</p>}
                        {generatedVideoUrl && <div className="mt-4"><h5>{t('videoGuide')}</h5><video src={generatedVideoUrl} controls autoPlay loop className="w-full rounded" /></div>}
                        {hasUnsavedChanges && <div className="flex justify-end mt-4"><button onClick={handleSaveChanges} className="px-4 py-2 text-sm text-white bg-green-600 rounded-md hover:bg-green-700">{t('saveToRecord')}</button></div>}
                    </div>

                    {isCompleting && (
                        <div className="mt-6 p-4 border-t-2 border-green-500 bg-green-50 dark:bg-green-900/20 rounded-lg">
                            <h3 className="text-lg font-bold text-green-800 dark:text-green-200">Complete Work Order & Root Cause Analysis</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                <div><label className="block text-xs font-medium">Failure Code</label><input value={closureData.failureCode} onChange={e => setClosureData({...closureData, failureCode: e.target.value})} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" /></div>
                                <div><label className="block text-xs font-medium">Root Cause</label><input value={closureData.rootCause} onChange={e => setClosureData({...closureData, rootCause: e.target.value})} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" /></div>
                            </div>
                            <div className="mt-4"><label className="block text-xs font-medium">Resolution Notes</label><textarea value={closureData.resolutionNotes} onChange={e => setClosureData({...closureData, resolutionNotes: e.target.value})} rows={3} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" required></textarea></div>
                            <div className="flex justify-end gap-2 mt-4">
                                <button onClick={() => setIsCompleting(false)} className="px-4 py-2 text-sm bg-gray-300 rounded-md">Cancel</button>
                                <button onClick={handleCompleteWithRCA} className="px-4 py-2 text-sm text-white bg-green-600 rounded-md hover:bg-green-700">Confirm & Complete</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
             <div className="flex justify-between items-center p-6 border-t border-gray-200 dark:border-gray-700">
                <div>
                    {workOrder.status === WorkOrderStatus.OPEN && (
                        <div className="relative group">
                             <button 
                                type="button" 
                                onClick={handleStartWork} 
                                disabled={!isDependencyMet || !isSafetyChecklistComplete}
                                className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                Start Work
                            </button>
                            {(!isDependencyMet || !isSafetyChecklistComplete) && (
                                <div className="absolute bottom-full mb-2 w-max px-3 py-2 text-xs font-medium text-white bg-gray-900 rounded-md shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                    {!isDependencyMet && dependency ? `Cannot start: waiting for work order #${dependency.id}.` : ''}
                                    {!isSafetyChecklistComplete ? 'Please complete the safety checklist first.' : ''}
                                </div>
                            )}
                        </div>
                    )}
                    {workOrder.status === WorkOrderStatus.IN_PROGRESS && !isCompleting && (
                        <button type="button" onClick={handleEndWork} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700">End Work</button>
                    )}
                </div>
                <div className="space-x-2">
                    <button 
                        type="button" 
                        onClick={() => onCreateSubTask({ dependentWorkOrderId: workOrder.id, title: `Sub-task for #${workOrder.id}` } as any)} 
                        className="px-4 py-2 text-sm text-indigo-600 bg-indigo-100 rounded-md hover:bg-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300"
                    >
                        Create Sub-Task
                    </button>
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
                </div>
            </div>
            {pmToConfirm && (
                <PMCompletionModal 
                    isOpen={!!pmToConfirm}
                    onClose={() => setPmToConfirm(null)}
                    onConfirm={handleConfirmPMCompletion}
                />
            )}
            {isLogTimeModalOpen && (
                <LogTimeModal
                    onClose={() => setIsLogTimeModalOpen(false)}
                    onSubmit={handleLogTime}
                    technicians={users.filter(u => u.role === 'Technician')}
                    workOrders={[workOrder]} // Pass only the current work order
                    preselectedWorkOrderId={workOrder.id}
                />
            )}
            {selectedProcedure && (
                <SafetyProcedureDetail procedure={selectedProcedure} onClose={() => setSelectedProcedure(null)} />
            )}
        </div>
    );
};

export default WorkOrderDetail;
