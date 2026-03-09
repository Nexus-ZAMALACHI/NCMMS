import React, { useState, useEffect } from 'react';

const VeoApiKeyManager: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [hasKey, setHasKey] = useState(false);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const checkKey = async () => {
            if ((window as any).aistudio) {
                const keyExists = await (window as any).aistudio.hasSelectedApiKey();
                setHasKey(keyExists);
            }
            setIsChecking(false);
        };
        checkKey();
    }, []);

    const handleSelectKey = async () => {
        if ((window as any).aistudio) {
            await (window as any).aistudio.openSelectKey();
            // Assume success to avoid race conditions and immediately show the UI.
            // If the key is invalid, the API call will fail and the UI will reset.
            setHasKey(true);
        }
    };

    if (isChecking) {
        return <div className="p-4 text-center text-gray-600 dark:text-gray-400">Checking for API Key...</div>;
    }

    if (!hasKey) {
        return (
            <div className="p-6 text-center bg-yellow-50 border border-yellow-200 rounded-lg dark:bg-yellow-900/20 dark:border-yellow-800">
                <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200">API Key Required for Video Generation</h3>
                <p className="mt-2 text-sm text-yellow-700 dark:text-yellow-300">
                    To use the Veo video generation model, you must select an API key. 
                    This feature may incur costs on your Google Cloud project.
                </p>
                <p className="mt-1 text-xs text-yellow-600 dark:text-yellow-400">
                    For more information, please see the{' '}
                    <a 
                        href="https://ai.google.dev/gemini-api/docs/billing" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="underline hover:text-yellow-800 dark:hover:text-yellow-200"
                    >
                        billing documentation
                    </a>.
                </p>
                <button
                    onClick={handleSelectKey}
                    className="mt-4 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
                >
                    Select API Key
                </button>
            </div>
        );
    }

    return <>{children}</>;
};

export default VeoApiKeyManager;