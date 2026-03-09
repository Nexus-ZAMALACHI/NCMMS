import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { WorkflowSettings as WorkflowSettingsType } from '../../types';
import SettingsHeader from '../../components/settings/SettingsHeader';

const Toggle: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
    <button
        type="button"
        className={`${
            checked ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-600'
        } relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
        role="switch"
        aria-checked={checked}
        onClick={onChange}
    >
        <span
            className={`${
            checked ? 'translate-x-6' : 'translate-x-1'
            } inline-block w-4 h-4 transform bg-white rounded-full transition-transform`}
        />
    </button>
);

const SettingsRow: React.FC<{ label: string; description: string; children: React.ReactNode }> = ({ label, description, children }) => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="mb-2 sm:mb-0">
            <label className="block text-sm font-medium text-gray-800 dark:text-gray-200">{label}</label>
            <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
        </div>
        <div className="flex-shrink-0">{children}</div>
    </div>
);


const WorkflowSettings: React.FC = () => {
    const { t } = useLanguage();
    const { settings, setSettings } = useSettings();
    const [localSettings, setLocalSettings] = useState<WorkflowSettingsType>(settings.workflows);
    const [saveMessage, setSaveMessage] = useState('');

    const handleSave = () => {
        setSettings({ ...settings, workflows: localSettings });
        setSaveMessage('Workflow settings saved!');
        setTimeout(() => setSaveMessage(''), 3000);
    };

    return (
        <div>
            <SettingsHeader title={t('workflows')} onSave={handleSave} saveMessage={saveMessage} />

             <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow max-w-4xl mx-auto">
                <SettingsRow label={t('workOrderApproval')} description={t('workOrderApprovalDesc')}>
                    <Toggle 
                        checked={localSettings.approvalRequired} 
                        onChange={() => setLocalSettings(s => ({...s, approvalRequired: !s.approvalRequired}))}
                    />
                </SettingsRow>
                {localSettings.approvalRequired && (
                     <SettingsRow label={t('approvalThreshold')} description={t('approvalThresholdDesc')}>
                        <div className="flex items-center">
                            <span className="mr-2 text-gray-500">$</span>
                            <input
                                type="number"
                                value={localSettings.approvalThreshold}
                                onChange={(e) => setLocalSettings(s => ({...s, approvalThreshold: Number(e.target.value)}))}
                                className="w-24 p-1 border rounded text-sm bg-white dark:bg-gray-700 dark:border-gray-600"
                            />
                        </div>
                    </SettingsRow>
                )}
            </div>
        </div>
    );
};

export default WorkflowSettings;
