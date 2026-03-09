import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Blob as GenaiBlob } from '@google/genai';
import { MicrophoneIcon, SparklesIcon } from '../components/icons';
import { findNearbyPlaces } from '../services/geminiService';

// --- Audio Encoding/Decoding Helpers (as per guidelines) ---
function encode(bytes: Uint8Array) {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
        const channelData = buffer.getChannelData(channel);
        for (let i = 0; i < frameCount; i++) {
            channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
        }
    }
    return buffer;
}
// --- End Helpers ---

type TranscriptionEntry = {
    source: 'user' | 'model';
    text: string;
};

const AIAssistantScreen: React.FC = () => {
    const [isConnecting, setIsConnecting] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [statusMessage, setStatusMessage] = useState('Press "Start Conversation" to begin.');
    const [transcription, setTranscription] = useState<TranscriptionEntry[]>([]);
    const [locationResults, setLocationResults] = useState<{text: string; sources: any[]} | null>(null);

    const sessionPromiseRef = useRef<Promise<any> | null>(null);
    const audioContextsRef = useRef<{ input: AudioContext; output: AudioContext; } | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const audioNodesRef = useRef<{ source: MediaStreamAudioSourceNode; processor: ScriptProcessorNode } | null>(null);
    const nextStartTimeRef = useRef(0);

    const cleanup = () => {
        if (sessionPromiseRef.current) {
            sessionPromiseRef.current.then(session => session.close());
            sessionPromiseRef.current = null;
        }
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }
        if (audioNodesRef.current) {
            audioNodesRef.current.processor.disconnect();
            audioNodesRef.current.source.disconnect();
            audioNodesRef.current = null;
        }
        if (audioContextsRef.current) {
            audioContextsRef.current.input.close();
            audioContextsRef.current.output.close();
            audioContextsRef.current = null;
        }
        setIsConnected(false);
        setIsConnecting(false);
        setStatusMessage('Press "Start Conversation" to begin.');
    };

    useEffect(() => {
        // Cleanup on component unmount
        return () => cleanup();
    }, []);

    const startConversation = async () => {
        setIsConnecting(true);
        setStatusMessage('Initializing and requesting microphone...');
        setTranscription([]);
        setLocationResults(null);
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;
            
            audioContextsRef.current = {
                input: new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 }),
                output: new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 })
            };
            const { input: inputAudioContext, output: outputAudioContext } = audioContextsRef.current;

            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
            
            let currentInputTranscription = '';
            let currentOutputTranscription = '';

            sessionPromiseRef.current = ai.live.connect({
                // FIX: Updated model to the latest recommended version for real-time audio.
                model: 'gemini-2.5-flash-native-audio-preview-12-2025',
                callbacks: {
                    onopen: () => {
                        const source = inputAudioContext.createMediaStreamSource(stream);
                        const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                        
                        scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const l = inputData.length;
                            const int16 = new Int16Array(l);
                            for (let i = 0; i < l; i++) {
                                int16[i] = inputData[i] * 32768;
                            }
                            const pcmBlob: GenaiBlob = {
                                data: encode(new Uint8Array(int16.buffer)),
                                mimeType: 'audio/pcm;rate=16000',
                            };

                            sessionPromiseRef.current?.then((session) => {
                                session.sendRealtimeInput({ media: pcmBlob });
                            });
                        };
                        source.connect(scriptProcessor);
                        scriptProcessor.connect(inputAudioContext.destination);
                        audioNodesRef.current = { source, processor: scriptProcessor };
                        setIsConnecting(false);
                        setIsConnected(true);
                        setStatusMessage('Connected. Start speaking.');
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        // Handle transcription
                        if (message.serverContent?.inputTranscription) {
                            const text = message.serverContent.inputTranscription.text;
                            currentInputTranscription += text;
                        }
                        if (message.serverContent?.outputTranscription) {
                            const text = message.serverContent.outputTranscription.text;
                            currentOutputTranscription += text;
                        }
                        if (message.serverContent?.turnComplete) {
                            setTranscription(prev => [
                                ...prev, 
                                { source: 'user', text: currentInputTranscription },
                                { source: 'model', text: currentOutputTranscription }
                            ]);
                            currentInputTranscription = '';
                            currentOutputTranscription = '';
                        }

                        // Handle audio playback
                        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData.data;
                        if (base64Audio) {
                            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
                            const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
                            const source = outputAudioContext.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outputAudioContext.destination);
                            source.start(nextStartTimeRef.current);
                            nextStartTimeRef.current += audioBuffer.duration;
                        }
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Live session error:', e);
                        setStatusMessage(`Error: ${e.message}. Please try again.`);
                        cleanup();
                    },
                    onclose: (e: CloseEvent) => {
                        console.log('Live session closed.');
                        cleanup();
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    systemInstruction: 'You are a friendly and helpful maintenance assistant for AI MaintPro.',
                },
            });
        } catch (error) {
            console.error('Failed to start conversation:', error);
            setStatusMessage('Failed to get microphone permissions.');
            setIsConnecting(false);
        }
    };
    
    const stopConversation = () => {
        cleanup();
    };

    const handleFindNearby = () => {
        const query = window.prompt("What are you looking for nearby? (e.g., 'hydraulic parts supplier', 'hardware store')");
        if (!query) return;

        setStatusMessage('Getting your location...');
        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords;
            setStatusMessage(`Searching for "${query}" near you...`);
            const results = await findNearbyPlaces(query, { latitude, longitude });
            setLocationResults(results);
            setStatusMessage('Location search complete.');
        }, (error) => {
            console.error("Geolocation error:", error);
            setStatusMessage('Could not get your location. Please enable location services.');
        });
    };

    return (
        <div>
            <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                <MicrophoneIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                AI Assistant (Voice)
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Have a real-time conversation with the MaintPro AI assistant.
            </p>

            <div className="mt-6 p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                <div className="flex flex-col sm:flex-row items-center justify-between">
                    <div className="flex items-center">
                        <div className={`w-4 h-4 rounded-full mr-3 ${isConnected ? 'bg-green-500 animate-pulse' : isConnecting ? 'bg-yellow-500 animate-pulse' : 'bg-red-500'}`}></div>
                        <p className="text-gray-700 dark:text-gray-300">{statusMessage}</p>
                    </div>
                    <div className="flex space-x-4 mt-4 sm:mt-0">
                         <button onClick={handleFindNearby} disabled={isConnecting || isConnected} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-400">
                            Find Nearby...
                        </button>
                        {!isConnected && !isConnecting ? (
                            <button onClick={startConversation} className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700">
                                Start Conversation
                            </button>
                        ) : (
                             <button onClick={stopConversation} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700">
                                Stop Conversation
                            </button>
                        )}
                    </div>
                </div>

                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg min-h-[40vh] max-h-[60vh] overflow-y-auto">
                    {locationResults && (
                        <div className="mb-4 p-3 border-l-4 border-blue-400">
                             <h3 className="font-bold text-gray-800 dark:text-gray-200">Location Search Results:</h3>
                             <p className="text-gray-700 dark:text-gray-300">{locationResults.text}</p>
                             {locationResults.sources.length > 0 && (
                                <div className="mt-2">
                                    <h4 className="text-sm font-semibold">Places Found:</h4>
                                    <ul className="list-disc pl-5 text-sm">
                                        {locationResults.sources.map((source, i) => source.maps && (
                                            <li key={i}>
                                                <a href={source.maps.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline dark:text-blue-400">{source.maps.title}</a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                             )}
                        </div>
                    )}
                    {transcription.map((entry, index) => (
                        <div key={index} className={`mb-2 p-3 rounded-lg ${entry.source === 'user' ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-gray-200 dark:bg-gray-600/30'}`}>
                            <p className="font-bold text-sm text-gray-500 dark:text-gray-400 capitalize">{entry.source}</p>
                            <p className="text-gray-800 dark:text-gray-200">{entry.text}</p>
                        </div>
                    ))}
                    {transcription.length === 0 && !locationResults && (
                        <div className="flex items-center justify-center h-full text-gray-500">
                            Conversation transcript will appear here.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AIAssistantScreen;