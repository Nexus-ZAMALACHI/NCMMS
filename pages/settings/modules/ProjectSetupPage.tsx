
import React from 'react';
import SettingsHeader from '../../../components/settings/SettingsHeader';
import { BuildingStorefrontIcon } from '../../../components/icons';

const ProjectSetupPage: React.FC = () => {
    return (
        <div>
            <SettingsHeader title="Projects Configuration" onSave={() => alert('Project Settings Saved')} saveMessage="" />

            <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow max-w-4xl mx-auto">
                <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 flex items-center mb-4">
                    <BuildingStorefrontIcon className="w-6 h-6 mr-3"/>
                    Project Management
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    This section will allow configuration of Project Types, Statuses, Custom Fields, and Workflows related to the Projects module.
                </p>
                <div className="mt-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg h-64 flex items-center justify-center">
                    <span className="text-gray-400 dark:text-gray-500">Project Settings UI Placeholder</span>
                </div>
            </div>
        </div>
    );
};

export default ProjectSetupPage;
