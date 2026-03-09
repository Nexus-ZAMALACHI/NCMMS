import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { KnowledgeBaseDocument, Machine } from '../types';
import { fetchKnowledgeBaseDocuments, createKnowledgeBaseDocument, fetchMachines } from '../services/mockApiService';
import { searchKnowledgeBase, generateTextInstructions, generateVideo } from '../services/geminiService';
import { SparklesIcon, VideoCameraIcon, ClipboardListIcon } from '../components/icons';
import { useLanguage } from '../context/LanguageContext';
import VeoApiKeyManager from '../components/VeoApiKeyManager';

type Tab = 'search' | 'create';

const KnowledgeBaseScreen: React.FC = () => {
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState<Tab>('search');
    const [documents, setDocuments] = useState<KnowledgeBaseDocument[]>([]);
    const [machines, setMachines] = useState<Machine[]>([]);
    
    // Search State
    const [query, setQuery] = useState('');
    const [searchResult, setSearchResult] = useState('');
    const [sources, setSources] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [useWebSearch, setUseWebSearch] = useState(false);
    
    // Creation State
    const [creationTitle, setCreationTitle] = useState('');
    const [creationPrompt, setCreationPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedContent, setGeneratedContent] = useState<string | null>(null);
    const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
    const [videoError, setVideoError] = useState('');
    const [keyCheckId, setKeyCheckId] = useState(0);

    useEffect(() => {
        const loadData = async () => {
            const [docs, machinesData] = await Promise.all([
                fetchKnowledgeBaseDocuments(),
                fetchMachines(),
            ]);
            setDocuments(docs);
            setMachines(machinesData);
        };
        loadData();
    }, []);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;
        setIsLoading(true);
        setSearchResult('');
        setSources([]);
        setError('');
        try {
            const result = await searchKnowledgeBase(query, documents, useWebSearch);
            setSearchResult(result.text);
            setSources(result.sources);
        } catch (err) {
            setError('An error occurred while searching. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleGenerateContent = async (type: 'text' | 'video') => {
        if (!creationPrompt) return;
        setIsGenerating(true);
        setGeneratedContent(null);
        setGeneratedVideo(null);
        setVideoError('');

        try {
            if (type === 'text') {
                const systemInstruction = "You are an expert technical writer for industrial maintenance. Create a detailed and clear document based on the user's prompt. Use markdown for structure, with headings, lists, and bold text for emphasis.";
                const result = await generateTextInstructions(creationPrompt, systemInstruction);
                setGeneratedContent(result);
            } else {
                const result = await generateVideo(creationPrompt, '16:9');
                setGeneratedVideo(result);
            }
        } catch (err: any) {
            if (err.message === "API_KEY_NOT_FOUND") {
                setVideoError("API Key not found. Please re-select your key.");
                setKeyCheckId(k => k + 1);
            } else {
                setVideoError(err.message);
            }
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handleSaveDocument = async () => {
        if (!creationTitle || (!generatedContent && !generatedVideo)) {
            alert("Title and generated content are required to save.");
            return;
        }
        const newDoc: Omit<KnowledgeBaseDocument, 'id'> = {
            title: creationTitle,
            content: generatedContent || `Video guide: ${creationPrompt}`,
            type: 'AI Generated',
            machineIds: [], // Simplified for this example
            videoUrl: generatedVideo || undefined,
        };
        const savedDoc = await createKnowledgeBaseDocument(newDoc);
        setDocuments(prev => [savedDoc, ...prev]);
        setActiveTab('search');
        // Reset creation form
        setCreationTitle('');
        setCreationPrompt('');
        setGeneratedContent(null);
        setGeneratedVideo(null);
    };

    const tabClasses = (tabName: Tab) =>
        `px-4 py-2 text-sm font-medium rounded-md flex items-center ${
        activeTab === tabName
            ? 'bg-indigo-600 text-white'
            : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'
        }`;
    
    return (
        <div>
            <h1 className="mb-6 text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">{t('knowledgeBase')}</h1>
            
            <div className="flex space-x-2 border-b dark:border-gray-700 mb-6">
                <button onClick={() => setActiveTab('search')} className={tabClasses('search')}>Search</button>
                <button onClick={() => setActiveTab('create')} className={tabClasses('create')}>{t('aiContentCreation')}</button>
            </div>

            {activeTab === 'search' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800 lg:col-span-2">
                        <form onSubmit={handleSearch}>
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="e.g., How to fix a hydraulic leak on HP-20?"
                                className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                            />
                             <div className="flex items-center justify-between mt-3">
                                <div className="flex items-center">
                                    <input id="web-search" type="checkbox" checked={useWebSearch} onChange={(e) => setUseWebSearch(e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                                    <label htmlFor="web-search" className="ml-2 text-sm text-gray-600 dark:text-gray-300">Include Web Search</label>
                                </div>
                                <button type="submit" disabled={isLoading} className="flex items-center px-4 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                                    <SparklesIcon className="w-5 h-5 mr-2" />
                                    {isLoading ? 'Searching...' : 'Ask AI'}
                                </button>
                            </div>
                        </form>
                        <div className="mt-6">
                            {isLoading ? <p>Thinking...</p> : error ? <p className="text-red-500">{error}</p> :
                            searchResult ? (
                                 <div className="p-4 mt-2 prose prose-sm dark:prose-invert bg-gray-50 rounded-md max-w-none dark:bg-gray-900/50">
                                    <ReactMarkdown>{searchResult}</ReactMarkdown>
                                    {sources.length > 0 && (
                                        <div className="mt-4 border-t dark:border-gray-600 pt-2">
                                            <h4 className="font-semibold text-xs">Sources:</h4>
                                            <ul className="list-disc pl-5">{sources.map((s, i) => <li key={i}><a href={s.web.uri} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-400">{s.web.title}</a></li>)}</ul>
                                        </div>
                                    )}
                                </div>
                            ) : <p className="text-center p-4 border-2 border-dashed dark:border-gray-700 rounded-md text-gray-500">The AI-generated answer will appear here.</p>}
                        </div>
                    </div>

                    <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                        <h2 className="text-lg font-semibold">Available Documents</h2>
                        <ul className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto">
                            {documents.map(doc => (
                                <li key={doc.id} className="p-3 text-sm border rounded-md bg-gray-50 dark:bg-gray-700/50 dark:border-gray-700">
                                    <p className="font-semibold">{doc.title}</p>
                                    <p className="text-xs text-gray-500">{doc.type}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
            
            {activeTab === 'create' && (
                 <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Title for New Document</label>
                            <input type="text" value={creationTitle} onChange={e => setCreationTitle(e.target.value)} className="w-full p-2 mt-1 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Prompt</label>
                            <textarea value={creationPrompt} onChange={e => setCreationPrompt(e.target.value)} rows={4} className="w-full p-2 mt-1 border rounded dark:bg-gray-700 dark:border-gray-600" placeholder="e.g., Create a troubleshooting guide for overheating on a TX-500 CNC Lathe." />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button onClick={() => handleGenerateContent('text')} disabled={isGenerating} className="flex-1 flex items-center justify-center px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-400">
                                <ClipboardListIcon className="w-5 h-5 mr-2"/>{isGenerating ? t('generating') : t('generateDocument')}
                            </button>
                            <VeoApiKeyManager key={keyCheckId}>
                                <button onClick={() => handleGenerateContent('video')} disabled={isGenerating} className="flex-1 flex items-center justify-center px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-400">
                                    <VideoCameraIcon className="w-5 h-5 mr-2"/>{isGenerating ? t('generating') : t('generateInstructionalVideo')}
                                </button>
                            </VeoApiKeyManager>
                        </div>
                    </div>
                     <div className="mt-6">
                        <h3 className="font-semibold">Generated Content Preview</h3>
                        <div className="mt-2 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg min-h-[200px]">
                            {isGenerating && <p>Generating...</p>}
                            {generatedContent && <div className="prose prose-sm dark:prose-invert max-w-none"><ReactMarkdown>{generatedContent}</ReactMarkdown></div>}
                            {videoError && <p className="text-red-500">{videoError}</p>}
                            {generatedVideo && <video src={generatedVideo} controls autoPlay loop className="w-full max-w-md rounded-lg" />}
                        </div>
                        {(generatedContent || generatedVideo) && (
                            <div className="flex justify-end mt-4">
                                <button onClick={handleSaveDocument} className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">Save as New Document</button>
                            </div>
                        )}
                    </div>
                 </div>
            )}

        </div>
    );
};

export default KnowledgeBaseScreen;