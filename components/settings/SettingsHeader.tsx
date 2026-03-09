import React from 'react';
import { Link } from 'react-router-dom';
import { CogIcon } from '../icons';

interface SettingsHeaderProps {
    title: string;
    onSave: () => void;
    isSaving?: boolean;
    saveMessage?: string;
}

const SettingsHeader: React.FC<SettingsHeaderProps> = ({ title, onSave, isSaving, saveMessage }) => {
    return (
        <div className="mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-1">
                        <Link to="/administration/settings" className="hover:underline">System Settings</Link>
                        <span className="mx-2">/</span>
                        <span>{title}</span>
                    </div>
                    <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                        <CogIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400"/>
                        {title}
                    </h1>
                </div>
                <div className="flex items-center justify-end mt-4 sm:mt-0 space-x-4">
                    {saveMessage && <p className="text-sm text-green-600 dark:text-green-400">{saveMessage}</p>}
                    <button 
                        onClick={onSave}
                        disabled={isSaving}
                        className="px-6 py-2 font-bold text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
                    >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsHeader;
