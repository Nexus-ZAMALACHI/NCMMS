
import React from 'react';
import SettingsHeader from '../../../components/settings/SettingsHeader';
import { UsersIcon } from '../../../components/icons';

const CrmSetupPage: React.FC = () => {
    return (
        <div>
            <SettingsHeader title="CRM & Customer Portal" onSave={() => alert('CRM Settings Saved')} saveMessage="" />

            <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow max-w-4xl mx-auto">
                <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 flex items-center mb-4">
                    <UsersIcon className="w-6 h-6 mr-3"/>
                    Customer Configuration
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    This section will allow configuration of Customer Types, Ticket Categories, Portal Branding, and Notification settings for customers.
                </p>
                <div className="mt-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg h-64 flex items-center justify-center">
                    <span className="text-gray-400 dark:text-gray-500">CRM & Portal Settings UI Placeholder</span>
                </div>
            </div>
        </div>
    );
};

export default CrmSetupPage;
