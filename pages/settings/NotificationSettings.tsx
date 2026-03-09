import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useSettings } from '../../context/SettingsContext';
import { NotificationSettings as NotificationSettingsType } from '../../types';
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


const NotificationSettings: React.FC = () => {
    const { t } = useLanguage();
    const { settings, setSettings } = useSettings();
    const [localSettings, setLocalSettings] = useState<NotificationSettingsType>(settings.notifications);
    const [saveMessage, setSaveMessage] = useState('');

    const handleSave = () => {
        setSettings({ ...settings, notifications: localSettings });
        setSaveMessage('Notification settings saved!');
        setTimeout(() => setSaveMessage(''), 3000);
    };

    const handleToggle = (setting: keyof NotificationSettingsType) => {
        setLocalSettings(prev => ({ ...prev, [setting]: !prev[setting] }));
    };

    return (
        <div>
            <SettingsHeader title={t('notificationSettings')} onSave={handleSave} saveMessage={saveMessage} />
            <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow max-w-4xl mx-auto">
                <SettingsRow label={t('newWorkOrderAssigned')} description={t('newWorkOrderDesc')}>
                    <Toggle checked={localSettings.newWorkOrder} onChange={() => handleToggle('newWorkOrder')} />
                </SettingsRow>
                <SettingsRow label={t('statusChange')} description={t('statusChangeDesc')}>
                    <Toggle checked={localSettings.statusChange} onChange={() => handleToggle('statusChange')} />
                </SettingsRow>
                <SettingsRow label={t('lowPartStock')} description={t('lowPartStockDesc')}>
                    <Toggle checked={localSettings.lowStock} onChange={() => handleToggle('lowStock')} />
                </SettingsRow>
            </div>
        </div>
    );
};

export default NotificationSettings;
