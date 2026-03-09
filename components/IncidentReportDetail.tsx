import React, { useState } from 'react';
import Modal from './Modal';
import { IncidentReport, User } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { generateTextInstructions, generateVideo } from '../services/geminiService';
import { SparklesIcon, ClipboardListIcon, VideoCameraIcon } from './icons';
import ReactMarkdown from 'react-markdown';
import VeoApiKeyManager from './VeoApiKeyManager';

interface IncidentReportDetailProps {
    report: IncidentReport;
    users: User[];
    onClose: () => void;
    onUpdate: (updatedReport: IncidentReport) => void;
}

const IncidentReportDetail: React.FC<IncidentReportDetailProps> = ({ report, users, onClose, onUpdate }) => {
    const { t } = useLanguage();
    const [isGeneratingText, setIsGeneratingText] = useState(false);
    const [generatedText, setGeneratedText] = useState<string | null>(report.generatedBriefing || null);
    const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(report.generatedVideoUrl || null);
    const [videoError, setVideoError] = useState('');
    const [keyCheckId, setKeyCheckId] = useState(0);
    const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    
    const hasUnsavedChanges = generatedText !== report.generatedBriefing || generatedVideoUrl !== report.generatedVideoUrl;
    const getUserName = (id: string) => users.find(u => u.id === id)?.name || 'Unknown User';

    const handleGenerateText = async () => {
        setIsGeneratingText(true);
        try {
            const prompt = `Incident Description: ${report.description}\nCorrective Actions: ${report.correctiveActions}`;
            const systemInstruction = "You are a safety officer. Based on the incident report, create a concise safety briefing for a toolbox talk. Use markdown for clear formatting, highlighting key risks and prevention steps.";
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
            const prompt = `A safety procedure video demonstrating how to avoid the following incident: "${report.description}". The video should clearly show the correct procedure based on these corrective actions: "${report.correctiveActions}".`;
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
            ...report,
            generatedBriefing: generatedText || undefined,
            generatedVideoUrl: generatedVideoUrl || undefined,
        });
    };
    
    return (
        <Modal isOpen={true} onClose={onClose} title={`Incident Report #${report.id}`} size="xl">
            <div className="space-y-4 text-sm max-h-[70vh] overflow-y-auto pr-2">
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-3">
                         <div>
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Date & Time</dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-100">{new Date(report.reportDate).toLocaleDateString()} at {report.incidentTime}</dd>
                        </div>
                         <div>
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Location</dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-100">{report.location}</dd>
                        </div>
                        <div>
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Severity</dt>
                            <dd className="mt-1 font-bold text-gray-900 dark:text-gray-100">{report.severity}</dd>
                        </div>
                        <div className="sm:col-span-3">
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Description</dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-100 whitespace-pre-wrap">{report.description}</dd>
                        </div>
                         <div className="sm:col-span-3">
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Corrective Actions Taken</dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-100 whitespace-pre-wrap">{report.correctiveActions}</dd>
                        </div>
                        <div>
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Submitted By</dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-100">{getUserName(report.submitterId)}</dd>
                        </div>
                         <div>
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Involved Personnel</dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-100">
                                {report.involvedPersonnel.map(id => getUserName(id)).join(', ')}
                            </dd>
                        </div>
                         <div>
                            <dt className="font-medium text-gray-500 dark:text-gray-400">Witnesses</dt>
                            <dd className="mt-1 text-gray-900 dark:text-gray-100">{report.witnesses || 'None'}</dd>
                        </div>
                    </dl>
                </div>
                 {/* AI Toolkit */}
                <div className="p-4 border border-indigo-200 dark:border-indigo-800/50 rounded-lg">
                    <h4 className="flex items-center font-semibold text-gray-800 dark:text-gray-200">
                        <SparklesIcon className="w-5 h-5 mr-2 text-indigo-500" />
                        {t('aiToolkit')}
                    </h4>
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Text Instructions */}
                        <div>
                            <h5 className="font-medium text-gray-700 dark:text-gray-300">{t('safetyBriefing')}</h5>
                            <button onClick={handleGenerateText} disabled={isGeneratingText} className="mt-2 flex items-center w-full justify-center px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-400">
                                <ClipboardListIcon className="w-4 h-4 mr-2" />
                                {isGeneratingText ? t('generating') : t('generateSafetyBriefing')}
                            </button>
                            <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg min-h-[150px] text-sm prose prose-sm dark:prose-invert max-w-none">
                                {isGeneratingText ? "Thinking..." : <ReactMarkdown>{generatedText || "AI-generated safety briefing will appear here."}</ReactMarkdown>}
                            </div>
                        </div>
                        {/* Video Guide */}
                        <div>
                            <h5 className="font-medium text-gray-700 dark:text-gray-300">{t('procedureVideo')}</h5>
                            <VeoApiKeyManager key={keyCheckId}>
                                <div className="flex items-center gap-2 mt-2">
                                     <select value={videoAspectRatio} onChange={e => setVideoAspectRatio(e.target.value as any)} className="p-2 border rounded text-sm bg-white dark:bg-gray-700 dark:border-gray-600">
                                        <option value="16:9">16:9</option>
                                        <option value="9:16">9:16</option>
                                    </select>
                                    <button onClick={handleGenerateVideo} disabled={isGeneratingVideo} className="flex-grow flex items-center justify-center px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-400">
                                        <VideoCameraIcon className="w-4 h-4 mr-2" />
                                        {isGeneratingVideo ? t('generating') : t('generateProcedureVideo')}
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
                    {hasUnsavedChanges && (
                        <div className="flex justify-end mt-4">
                            <button onClick={handleSaveChanges} className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">{t('saveToRecord')}</button>
                        </div>
                    )}
                </div>
            </div>
            <div className="flex justify-end pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
            </div>
        </Modal>
    );
};

export default IncidentReportDetail;