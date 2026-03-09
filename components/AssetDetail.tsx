
import React, { useState, useMemo, useEffect } from 'react';
import { Machine, WorkOrder, FailurePrediction, Part, CustomFieldDefinition, PurchaseOrder, WorkOrderStatus, UserRole } from '../types';
import Modal from './Modal';
import { predictFailure, generateTextInstructions, generateVideo } from '../services/geminiService';
import { SparklesIcon, ClipboardListIcon, VideoCameraIcon, CubeIcon, AdjustmentsHorizontalIcon, ShareIcon } from './icons';
import ReactMarkdown from 'react-markdown';
import VeoApiKeyManager from './VeoApiKeyManager';
import { useLanguage } from '../context/LanguageContext';
import { fetchParts, fetchCustomFields } from '../services/mockApiService';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import RelationshipMapModal from './RelationshipMapModal';

interface AssetDetailProps {
    asset: Machine;
    workOrders: WorkOrder[];
    allMachines: Machine[];
    allParts: Part[];
    allPurchaseOrders: PurchaseOrder[];
    onClose: () => void;
    onUpdate: (updatedAsset: Machine) => void;
}

const AssetDetail: React.FC<AssetDetailProps> = ({ asset, workOrders, onClose, onUpdate, allMachines, allParts, allPurchaseOrders }) => {
    const { t } = useLanguage();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [isPredicting, setIsPredicting] = useState(false);
    const [prediction, setPrediction] = useState<FailurePrediction | null>(null);
    const [isMapOpen, setIsMapOpen] = useState(false);
    
    // AI Toolkit State
    const [isGeneratingText, setIsGeneratingText] = useState(false);
    const [generatedText, setGeneratedText] = useState<string | null>(asset.generatedPmPlan || null);
    const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(asset.generatedVideoUrl || null);
    const [videoError, setVideoError] = useState('');
    const [keyCheckId, setKeyCheckId] = useState(0);
    const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');

    // Custom Fields State
    const [customFields, setCustomFields] = useState<CustomFieldDefinition[]>([]);
    const [customValues, setCustomValues] = useState<Record<string, any>>(asset.customValues || {});
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchCustomFields('asset').then(setCustomFields);
    }, []);

    const openWorkOrders = useMemo(() => {
        return workOrders.filter(wo => wo.machineId === asset.id && wo.status !== WorkOrderStatus.COMPLETED && wo.status !== WorkOrderStatus.CANCELLED);
    }, [workOrders, asset.id]);

    const hasUnsavedChanges = generatedText !== asset.generatedPmPlan || generatedVideoUrl !== asset.generatedVideoUrl || JSON.stringify(customValues) !== JSON.stringify(asset.customValues || {});

    const handleGenerateText = async () => {
        setIsGeneratingText(true);
        try {
            const prompt = `Create a detailed preventive maintenance plan for the following asset:
            - Asset Name: ${asset.name}
            - Manufacturer: ${asset.manufacturer}
            - Location: ${asset.location}`;
            const systemInstruction = "You are an expert maintenance planner. Create a comprehensive preventive maintenance plan using markdown. Include sections for Daily, Weekly, Monthly, and Quarterly checks. Be specific about the tasks.";
            const result = await generateTextInstructions(prompt, systemInstruction);
            setGeneratedText(result);
        } catch (error) {
            console.error(error);
        } finally {
            setIsGeneratingText(false);
        }
    };
    
    const handleGenerateVideo = async () => {
        setIsGeneratingVideo(true);
        setVideoError('');
        try {
            const prompt = `A detailed visual inspection guide video for a ${asset.manufacturer} ${asset.name}. Show close-ups of critical checkpoints like belts, fluid levels, and electrical connections.`;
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
            ...asset,
            generatedPmPlan: generatedText || undefined,
            generatedVideoUrl: generatedVideoUrl || undefined,
            customValues: customValues
        });
    };

    const handlePredict = async () => {
        setIsPredicting(true);
        setPrediction(null);
        try {
            const assetWorkOrders = workOrders.filter(wo => wo.machineId === asset.id);
            const result = await predictFailure(asset, assetWorkOrders);
            setPrediction(result);
        } catch (error) {
            console.error(error);
        } finally {
            setIsPredicting(false);
        }
    };
    
    const riskColorClasses = {
        Low: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        High: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };

    return (
        <Modal isOpen={true} onClose={onClose} title={`Asset Details: ${asset.name}`} size="xl">
            <div className="border-b border-gray-200 dark:border-gray-700 mb-4">
                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                    <button onClick={() => setActiveTab('overview')} className={`pb-2 text-sm font-medium border-b-2 ${activeTab === 'overview' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400'}`}>Overview</button>
                    <button onClick={() => setActiveTab('ai')} className={`pb-2 text-sm font-medium border-b-2 ${activeTab === 'ai' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400'}`}>AI Analysis</button>
                    {customFields.length > 0 && (
                        <button onClick={() => setActiveTab('custom')} className={`pb-2 text-sm font-medium border-b-2 flex items-center ${activeTab === 'custom' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400'}`}>
                            <AdjustmentsHorizontalIcon className="w-4 h-4 mr-1"/> Custom Fields
                        </button>
                    )}
                </nav>
            </div>

            <div className="space-y-4 text-sm max-h-[70vh] overflow-y-auto pr-2">
                {activeTab === 'overview' && (
                    <>
                        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                                <div>
                                    <dt className="font-medium text-gray-500 dark:text-gray-400">Status</dt>
                                    <dd className="mt-1 text-gray-900 dark:text-gray-100 font-semibold">{asset.status}</dd>
                                </div>
                                <div>
                                    <dt className="font-medium text-gray-500 dark:text-gray-400">Location</dt>
                                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{asset.location}</dd>
                                </div>
                                <div>
                                    <dt className="font-medium text-gray-500 dark:text-gray-400">Serial Number</dt>
                                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{asset.serialNumber}</dd>
                                </div>
                                <div>
                                    <dt className="font-medium text-gray-500 dark:text-gray-400">Manufacturer</dt>
                                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{asset.manufacturer}</dd>
                                </div>
                                <div>
                                    <dt className="font-medium text-gray-500 dark:text-gray-400">Last Maintenance</dt>
                                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{new Date(asset.lastMaintenanceDate).toLocaleDateString()}</dd>
                                </div>
                                <div>
                                    <dt className="font-medium text-gray-500 dark:text-gray-400">SAP Asset Code</dt>
                                    <dd className="mt-1 text-gray-900 dark:text-gray-100">{asset.sapAssetCode || 'N/A'}</dd>
                                </div>
                                {user?.role === UserRole.ADMIN && asset.status === 'Under Maintenance' && (
                                    <div className="sm:col-span-2">
                                        <dt className="font-medium text-gray-500 dark:text-gray-400">Admin Tools</dt>
                                        <dd className="mt-1">
                                            <button onClick={() => setIsMapOpen(true)} className="flex items-center px-3 py-1 text-xs text-white bg-red-600 rounded-md hover:bg-red-700">
                                                <ShareIcon className="w-4 h-4 mr-2"/> View Relationship Map
                                            </button>
                                        </dd>
                                    </div>
                                )}
                            </dl>
                        </div>
                        {asset.meterReadings && (
                            <div className="mt-4">
                                <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Latest Meter Readings</h4>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    {asset.meterReadings.map((m, i) => (
                                        <div key={i} className="p-2 border rounded dark:border-gray-600 text-center">
                                            <div className="text-xs text-gray-500">{m.name}</div>
                                            <div className="font-bold">{m.value} {m.unit}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        <div className="mt-4">
                            <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Open Work Orders</h4>
                            {openWorkOrders.length > 0 ? (
                                <ul className="space-y-2">
                                    {openWorkOrders.map(wo => (
                                        <li key={wo.id} onClick={() => { onClose(); navigate(`/work-orders/${wo.id}`); }} className="p-3 border rounded-md cursor-pointer hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50">
                                            <p className="font-semibold text-indigo-600 dark:text-indigo-400">#{wo.id} - {wo.title}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Status: {wo.status} | Priority: {wo.priority}</p>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-500 dark:text-gray-400">No open work orders for this asset.</p>
                            )}
                        </div>
                    </>
                )}

                {activeTab === 'ai' && (
                    <div className="space-y-6">
                        {/* Predictive Maintenance */}
                        <div className="p-4 border border-indigo-200 dark:border-indigo-800/50 rounded-lg">
                            <h4 className="flex items-center font-semibold text-gray-800 dark:text-gray-200 mb-3">
                                <SparklesIcon className="w-5 h-5 mr-2 text-indigo-500" />
                                Failure Prediction
                            </h4>
                            <button onClick={handlePredict} disabled={isPredicting} className="px-3 py-2 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                                {isPredicting ? t('generating') : 'Analyze Risk'}
                            </button>
                            {prediction && (
                                <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded border dark:border-gray-700">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm font-medium">Risk Level:</span>
                                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${riskColorClasses[prediction.riskLevel]}`}>{prediction.riskLevel}</span>
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">{prediction.justification}</p>
                                    <h5 className="text-xs font-bold uppercase text-gray-500">Suggestions:</h5>
                                    <ul className="list-disc pl-5 text-xs text-gray-600 dark:text-gray-300">
                                        {prediction.suggestedActions.map((a, i) => <li key={i}>{a}</li>)}
                                    </ul>
                                </div>
                            )}
                        </div>

                        {/* GenAI Tools */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h5 className="font-medium text-gray-700 dark:text-gray-300">{t('pmPlan')}</h5>
                                <button onClick={handleGenerateText} disabled={isGeneratingText} className="mt-2 flex items-center w-full justify-center px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-400">
                                    <ClipboardListIcon className="w-4 h-4 mr-2" />
                                    {isGeneratingText ? t('generating') : t('generatePmPlan')}
                                </button>
                                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg min-h-[150px] text-sm prose prose-sm dark:prose-invert max-w-none">
                                    {isGeneratingText ? "Thinking..." : <ReactMarkdown>{generatedText || "AI-generated plan will appear here."}</ReactMarkdown>}
                                </div>
                            </div>
                            <div>
                                <h5 className="font-medium text-gray-700 dark:text-gray-300">{t('inspectionVideo')}</h5>
                                <VeoApiKeyManager key={keyCheckId}>
                                    <div className="flex items-center gap-2 mt-2">
                                        <select value={videoAspectRatio} onChange={e => setVideoAspectRatio(e.target.value as any)} className="p-2 border rounded text-sm bg-white dark:bg-gray-700 dark:border-gray-600">
                                            <option value="16:9">16:9</option>
                                            <option value="9:16">9:16</option>
                                        </select>
                                        <button onClick={handleGenerateVideo} disabled={isGeneratingVideo} className="flex-grow flex items-center justify-center px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-400">
                                            <VideoCameraIcon className="w-4 h-4 mr-2" />
                                            {isGeneratingVideo ? t('generating') : t('generateInspectionVideo')}
                                        </button>
                                    </div>
                                </VeoApiKeyManager>
                                <div className={`mt-2 bg-gray-900 rounded-lg flex items-center justify-center ${videoAspectRatio === '16:9' ? 'aspect-video' : 'aspect-[9/16]'}`}>
                                    {isGeneratingVideo ? <p className="text-white text-xs p-2 text-center">Generating video...<br/>This can take several minutes.</p> :
                                     videoError ? <p className="p-2 text-red-400 text-xs">{videoError}</p> :
                                     generatedVideoUrl ? <video src={generatedVideoUrl} controls autoPlay loop className="w-full h-full rounded-lg" /> :
                                     <p className="text-gray-400 text-sm">Video will appear here.</p>
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'custom' && (
                    <div className="space-y-4">
                        {customFields.map(field => (
                            <div key={field.id}>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{field.label}</label>
                                {field.type === 'select' ? (
                                    <select
                                        className="w-full mt-1 p-2 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        value={customValues[field.key] || ''}
                                        onChange={e => setCustomValues({...customValues, [field.key]: e.target.value})}
                                    >
                                        <option value="">Select...</option>
                                        {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                    </select>
                                ) : field.type === 'boolean' ? (
                                    <input 
                                        type="checkbox"
                                        className="mt-1 h-5 w-5 text-indigo-600 rounded"
                                        checked={!!customValues[field.key]}
                                        onChange={e => setCustomValues({...customValues, [field.key]: e.target.checked})}
                                    />
                                ) : (
                                    <input
                                        type={field.type}
                                        className="w-full mt-1 p-2 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        value={customValues[field.key] || ''}
                                        onChange={e => setCustomValues({...customValues, [field.key]: e.target.value})}
                                    />
                                )}
                            </div>
                        ))}
                        {customFields.length === 0 && <p className="text-gray-500">No custom fields configured.</p>}
                    </div>
                )}
            </div>

            <div className="flex justify-between items-center pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                {hasUnsavedChanges ? (
                    <button onClick={handleSaveChanges} className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">Save Changes</button>
                ) : <div></div>}
                <button onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
            </div>
            {isMapOpen && (
                <RelationshipMapModal 
                    asset={asset}
                    allWorkOrders={workOrders}
                    allMachines={allMachines}
                    allParts={allParts}
                    allPurchaseOrders={allPurchaseOrders}
                    onClose={() => setIsMapOpen(false)}
                />
            )}
        </Modal>
    );
};

export default AssetDetail;
