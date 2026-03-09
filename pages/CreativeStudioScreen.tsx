import React, { useState, useMemo, useEffect } from 'react';
import { PhotographIcon, SparklesIcon, VideoCameraIcon, PencilIcon } from '../components/icons';
import { generateImage, editImage, generateVideo } from '../services/geminiService';
import VeoApiKeyManager from '../components/VeoApiKeyManager';
import { Machine, KnowledgeBaseDocument } from '../types';
import { fetchMachines, createKnowledgeBaseDocument } from '../services/mockApiService';
import Modal from '../components/Modal';

type Tab = 'generate' | 'edit' | 'video';
type AspectRatio = '16:9' | '9:16';

const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = (reader.result as string).split(',')[1];
            resolve(base64String);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

// Modal Component for saving to Knowledge Base
const SaveToKBModal: React.FC<{
    onClose: () => void;
    onSubmit: (data: { title: string; content: string; machineIds: string[] }) => void;
    machines: Machine[];
    generatedImage: string | null;
    generatedVideoUrl: string | null;
    prompt: string;
}> = ({ onClose, onSubmit, machines, generatedImage, generatedVideoUrl, prompt }) => {
    const [title, setTitle] = useState('');
    const [machineIds, setMachineIds] = useState<string[]>([]);

    const initialContent = useMemo(() => {
        if (generatedImage) {
            return `An AI-generated image for the prompt: "${prompt}"\n\n![Generated Image](${generatedImage})`;
        }
        if (generatedVideoUrl) {
            return `This document contains an AI-generated video guide for the prompt: "${prompt}"`;
        }
        return '';
    }, [generatedImage, generatedVideoUrl, prompt]);

    const [content, setContent] = useState(initialContent);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title) {
            alert('Title is required.');
            return;
        }
        onSubmit({ title, content, machineIds });
    };

    return (
        <Modal isOpen={true} onClose={onClose} title="Save to Knowledge Base" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="kb-title" className="block text-sm font-medium">Title</label>
                    <input
                        id="kb-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                </div>
                <div>
                    <label htmlFor="kb-content" className="block text-sm font-medium">Content</label>
                    <textarea
                        id="kb-content"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        rows={6}
                        className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                </div>
                <div>
                    <label htmlFor="kb-machines" className="block text-sm font-medium">Associate with Machines (Optional)</label>
                    <select
                        id="kb-machines"
                        multiple
                        value={machineIds}
                        onChange={(e) => setMachineIds(Array.from(e.target.selectedOptions, (option: HTMLOptionElement) => option.value))}
                        className="w-full p-2 mt-1 border rounded h-32 bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                        {machines.map((m) => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
                </div>
                <div className="flex justify-end pt-4 space-x-2 border-t dark:border-gray-700">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Save Document</button>
                </div>
            </form>
        </Modal>
    );
};


const CreativeStudioScreen: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('generate');
    const [prompt, setPrompt] = useState('');
    const [editPrompt, setEditPrompt] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    // Video state
    const [videoPrompt, setVideoPrompt] = useState('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
    const [isVideoLoading, setIsVideoLoading] = useState(false);
    const [videoError, setVideoError] = useState('');
    const [keyCheckId, setKeyCheckId] = useState(0);
    
    // Knowledge Base state
    const [machines, setMachines] = useState<Machine[]>([]);
    const [isKbModalOpen, setIsKbModalOpen] = useState(false);
    const [kbSaveSuccess, setKbSaveSuccess] = useState(false);

    useEffect(() => {
        fetchMachines().then(setMachines);
    }, []);


    const handleGenerateImage = async () => {
        if (!prompt) return;
        setIsLoading(true);
        setError('');
        setGeneratedImage(null);
        try {
            const imageUrl = await generateImage(prompt);
            setGeneratedImage(imageUrl);
        } catch (err: any) {
            setError(err.message || 'An error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleEditImage = async () => {
        if (!editPrompt || !imageFile) return;
        setIsLoading(true);
        setError('');
        setGeneratedImage(null);
        try {
            const base64Data = await blobToBase64(imageFile);
            const imageUrl = await editImage(editPrompt, base64Data, imageFile.type);
            setGeneratedImage(imageUrl);
        } catch (err: any) {
            setError(err.message || 'An error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleGenerateVideo = async () => {
        if (!videoPrompt) return;
        setIsVideoLoading(true);
        setVideoError('');
        setGeneratedVideoUrl(null);
        try {
            const videoUrl = await generateVideo(videoPrompt, aspectRatio);
            setGeneratedVideoUrl(videoUrl);
        } catch (err: any) {
             if (err.message === "API_KEY_NOT_FOUND") {
                setVideoError("API Key not found or invalid. Please re-select your API key.");
                // Force VeoApiKeyManager to re-check by changing its key
                setKeyCheckId(prev => prev + 1);
            } else {
                setVideoError(err.message || 'An error occurred during video generation.');
            }
        } finally {
            setIsVideoLoading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setOriginalImage(URL.createObjectURL(file));
            setGeneratedImage(null);
        }
    };

    const handleSaveToKB = async ({ title, content, machineIds }: { title: string; content: string; machineIds: string[] }) => {
        const newDocData: Omit<KnowledgeBaseDocument, 'id'> = {
            title,
            content,
            machineIds,
            type: 'AI Generated',
            videoUrl: generatedVideoUrl || undefined,
        };
        await createKnowledgeBaseDocument(newDocData);
        setIsKbModalOpen(false);
        setKbSaveSuccess(true);
        setTimeout(() => setKbSaveSuccess(false), 3000);
    };


    const tabClasses = (tabName: Tab) =>
        `px-4 py-2 text-sm font-medium rounded-md flex items-center ${
        activeTab === tabName
            ? 'bg-indigo-600 text-white'
            : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'
        }`;

    return (
        <div>
             <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                <PhotographIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                Creative Studio
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Use AI to generate and edit images or create videos for your maintenance tasks.
            </p>

            <div className="mt-6">
                <div className="flex space-x-2 border-b dark:border-gray-700 mb-6">
                    <button onClick={() => setActiveTab('generate')} className={tabClasses('generate')}><PhotographIcon className="w-5 h-5 mr-2"/>Generate Image</button>
                    <button onClick={() => setActiveTab('edit')} className={tabClasses('edit')}><PencilIcon className="w-5 h-5 mr-2"/>Edit Image</button>
                    <button onClick={() => setActiveTab('video')} className={tabClasses('video')}><VideoCameraIcon className="w-5 h-5 mr-2"/>Generate Video</button>
                </div>

                {activeTab === 'generate' && (
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="generate-prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Prompt</label>
                            <textarea
                                id="generate-prompt"
                                value={prompt}
                                onChange={e => setPrompt(e.target.value)}
                                rows={3}
                                className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="e.g., A schematic of a TX-500 spindle assembly, clean diagram style."
                            />
                        </div>
                        <button onClick={handleGenerateImage} disabled={isLoading} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                            <SparklesIcon className="mr-2"/>
                            {isLoading ? 'Generating...' : 'Generate'}
                        </button>
                    </div>
                )}

                 {activeTab === 'edit' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="image-upload" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Upload Image</label>
                                <input type="file" id="image-upload" accept="image/*" onChange={handleFileChange} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"/>
                            </div>
                            {originalImage && (
                                <div>
                                    <label htmlFor="edit-prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Editing Prompt</label>
                                    <textarea
                                        id="edit-prompt"
                                        value={editPrompt}
                                        onChange={e => setEditPrompt(e.target.value)}
                                        rows={3}
                                        className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        placeholder="e.g., Add a red arrow pointing to the cracked seal."
                                    />
                                </div>
                            )}
                             <button onClick={handleEditImage} disabled={isLoading || !imageFile || !editPrompt} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                                <SparklesIcon className="mr-2"/>
                                {isLoading ? 'Generating...' : 'Generate Edit'}
                            </button>
                        </div>
                         <div>
                            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Original Image</h3>
                            <div className="mt-2 w-full aspect-square bg-gray-100 dark:bg-gray-700/50 rounded-lg flex items-center justify-center text-gray-500">
                                {originalImage ? <img src={originalImage} alt="Original" className="object-contain max-w-full max-h-full rounded-lg" /> : 'Upload an image to edit'}
                            </div>
                        </div>
                    </div>
                )}
                
                {activeTab === 'video' && (
                    <VeoApiKeyManager key={keyCheckId}>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="video-prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Video Prompt</label>
                                <textarea
                                    id="video-prompt"
                                    value={videoPrompt}
                                    onChange={e => setVideoPrompt(e.target.value)}
                                    rows={3}
                                    className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    placeholder="e.g., An instructional video on how to replace a hydraulic seal on a press."
                                />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Aspect Ratio</label>
                                <div className="flex space-x-2 mt-1">
                                    <button onClick={() => setAspectRatio('16:9')} className={`px-3 py-1 text-sm rounded-md ${aspectRatio === '16:9' ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-600'}`}>Landscape (16:9)</button>
                                    <button onClick={() => setAspectRatio('9:16')} className={`px-3 py-1 text-sm rounded-md ${aspectRatio === '9:16' ? 'bg-indigo-600 text-white' : 'bg-gray-200 dark:bg-gray-600'}`}>Portrait (9:16)</button>
                                </div>
                            </div>
                            <button onClick={handleGenerateVideo} disabled={isVideoLoading} className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400">
                                <SparklesIcon className="mr-2"/>
                                {isVideoLoading ? 'Generating Video (can take a few minutes)...' : 'Generate Video'}
                            </button>
                        </div>
                    </VeoApiKeyManager>
                )}


                {(activeTab === 'generate' || activeTab === 'edit') && (
                    <div className="mt-8">
                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Result</h3>
                        <div className="mt-2 w-full md:w-1/2 lg:w-1/3 aspect-square bg-gray-100 dark:bg-gray-700/50 rounded-lg flex items-center justify-center text-gray-500">
                            {isLoading && <div>Generating...</div>}
                            {error && <div className="p-4 text-red-500">{error}</div>}
                            {generatedImage && <img src={generatedImage} alt="Generated result" className="object-contain max-w-full max-h-full rounded-lg" />}
                            {!isLoading && !error && !generatedImage && <span>AI generated image will appear here.</span>}
                        </div>
                    </div>
                )}

                 {activeTab === 'video' && (
                    <div className="mt-8">
                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Result</h3>
                        <div className={`mt-2 w-full ${aspectRatio === '16:9' ? 'aspect-video' : 'aspect-[9/16] max-w-sm'} bg-gray-100 dark:bg-gray-700/50 rounded-lg flex items-center justify-center text-gray-500`}>
                            {isVideoLoading && <div className="p-4 text-center">
                                <p>Generating video...</p>
                                <p className="text-xs mt-2">This may take a few minutes. Please stay on this page.</p>    
                            </div>}
                            {videoError && <div className="p-4 text-red-500">{videoError}</div>}
                            {generatedVideoUrl && <video src={generatedVideoUrl} controls autoPlay loop className="w-full h-full rounded-lg" />}
                            {!isVideoLoading && !videoError && !generatedVideoUrl && <span>Generated video will appear here.</span>}
                        </div>
                    </div>
                )}
                 
                {((generatedImage && !isLoading) || (generatedVideoUrl && !isVideoLoading)) && (
                    <div className="mt-6 pt-6 border-t dark:border-gray-700">
                        <button 
                            onClick={() => setIsKbModalOpen(true)}
                            className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                        >
                            Save to Knowledge Base
                        </button>
                        {kbSaveSuccess && <p className="inline-block ml-4 text-sm text-green-600 dark:text-green-400">Successfully saved!</p>}
                    </div>
                )}

            </div>
            
            {isKbModalOpen && (
                <SaveToKBModal
                    onClose={() => setIsKbModalOpen(false)}
                    onSubmit={handleSaveToKB}
                    machines={machines}
                    generatedImage={generatedImage}
                    generatedVideoUrl={generatedVideoUrl}
                    prompt={prompt || editPrompt || videoPrompt}
                />
            )}
        </div>
    );
};

export default CreativeStudioScreen;