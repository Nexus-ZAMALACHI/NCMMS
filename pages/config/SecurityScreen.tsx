import React, { useState, useEffect } from 'react';
import { fetchSecuritySettings, updateSecuritySettings } from '../../services/mockApiService';
import { SecuritySettings } from '../../types';
import SettingsHeader from '../../components/settings/SettingsHeader';
import { ShieldCheckIcon } from '../../components/icons';

const Toggle: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
    <button
        type="button"
        className={`${
            checked ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-600'
        } relative inline-flex items-center h-6 rounded-full w-11 transition-colors`}
        role="switch"
        aria-checked={checked}
        onClick={onChange}
    >
        <span className={`${checked ? 'translate-x-6' : 'translate-x-1'} inline-block w-4 h-4 transform bg-white rounded-full transition-transform`} />
    </button>
);

const SecurityScreen: React.FC = () => {
    const [settings, setSettings] = useState<SecuritySettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [saveMessage, setSaveMessage] = useState('');

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const data = await fetchSecuritySettings();
            setSettings(data);
            setLoading(false);
        };
        loadData();
    }, []);

    const handleSave = async () => {
        if (!settings) return;
        await updateSecuritySettings(settings);
        setSaveMessage('Security settings saved!');
        setTimeout(() => setSaveMessage(''), 3000);
    };

    if (loading || !settings) return <p>Loading security settings...</p>;

    return (
        <div>
            <SettingsHeader title="Security & Compliance" onSave={handleSave} saveMessage={saveMessage} />

            <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow max-w-4xl mx-auto space-y-4">
                <div className="py-4 border-b dark:border-gray-700">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Authentication</h3>
                    <div className="mt-4 space-y-4">
                         <div className="flex justify-between items-center">
                            <div>
                                <label className="font-medium">Enforce Multi-Factor Authentication (MFA)</label>
                                <p className="text-xs text-gray-500">Require all users to set up MFA for added security.</p>
                            </div>
                            <Toggle checked={settings.mfaRequired} onChange={() => setSettings(s => s ? {...s, mfaRequired: !s.mfaRequired} : s)} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Single Sign-On (SSO) Provider</label>
                            <select
                                value={settings.ssoProvider}
                                onChange={e => setSettings(s => s ? {...s, ssoProvider: e.target.value as SecuritySettings['ssoProvider']} : s)}
                                className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600"
                            >
                                <option value="None">None (Username & Password)</option>
                                <option value="SAML">SAML 2.0</option>
                                <option value="OAuth">OAuth 2.0</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="py-4">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Data & Compliance</h3>
                     <div className="mt-4 space-y-4">
                         <div className="flex justify-between items-center">
                            <div>
                                <label className="font-medium">Data Encryption at Rest</label>
                                <p className="text-xs text-gray-500">Status of database-level encryption.</p>
                            </div>
                            <span className={`px-3 py-1 text-sm font-semibold rounded-full ${settings.dataEncryptionEnabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {settings.dataEncryptionEnabled ? 'Enabled' : 'Disabled'}
                            </span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default SecurityScreen;