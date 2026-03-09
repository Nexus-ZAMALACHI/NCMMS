
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { useSettings } from '../../context/SettingsContext';
import { AppearanceSettings as AppearanceSettingsType, Theme, FontFamily } from '../../types';
import SettingsHeader from '../../components/settings/SettingsHeader';

const SettingsRow: React.FC<{ label: string; description: string; children: React.ReactNode }> = ({ label, description, children }) => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 border-b border-[rgb(var(--color-border))]">
        <div className="mb-2 sm:mb-0">
            <label className="block text-sm font-medium text-[rgb(var(--color-text-primary))]">{label}</label>
            <p className="text-xs text-[rgb(var(--color-text-secondary))]">{description}</p>
        </div>
        <div className="flex-shrink-0">{children}</div>
    </div>
);

const AppearanceSettings: React.FC = () => {
    const { t } = useLanguage();
    const { setTheme } = useTheme();
    const { settings, setSettings } = useSettings();
    const [localSettings, setLocalSettings] = useState<AppearanceSettingsType>(settings.appearance);
    const [saveMessage, setSaveMessage] = useState('');

    useEffect(() => {
        // Apply theme immediately on change
        setTheme(localSettings.theme);
        
        // Apply font settings via CSS variables
        const root = document.documentElement;
        root.style.setProperty('--font-family-main', `'${localSettings.fontFamily}', sans-serif`);
        root.style.setProperty('--font-size-base', `${localSettings.fontSize}px`);

    }, [localSettings, setTheme]);

    const handleSave = () => {
        setSettings({ ...settings, appearance: localSettings });
        setSaveMessage('Appearance settings saved!');
        setTimeout(() => setSaveMessage(''), 3000);
    };
    
    const themes: { id: Theme, name: string, color: string }[] = [
        { id: 'light', name: 'Light', color: '#f9fafb' },
        { id: 'dark', name: 'Dark', color: '#1f2937' },
        { id: 'emerald', name: 'Emerald', color: '#10b981' },
        { id: 'midnight', name: 'Midnight', color: '#0f172a' },
        { id: 'corporate', name: 'Corporate', color: '#64748b' },
        { id: 'sunset', name: 'Sunset', color: '#f97316' },
        { id: 'forest', name: 'Forest', color: '#14532d' },
        { id: 'ocean', name: 'Ocean', color: '#06b6d4' },
        { id: 'rose', name: 'Rose', color: '#f43f5e' },
        { id: 'coffee', name: 'Coffee', color: '#78350f' },
    ];
    
    const fontFamilies: FontFamily[] = ['Inter', 'Roboto', 'Source Code Pro'];

    return (
        <div>
            <SettingsHeader title={t('appearance')} onSave={handleSave} saveMessage={saveMessage} />

            <div className="p-6 bg-[rgb(var(--color-bg-secondary))] rounded-lg shadow max-w-4xl mx-auto">
                <SettingsRow label={t('colorTheme')} description={t('colorThemeDesc')}>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        {themes.map(themeOption => (
                            <button
                                key={themeOption.id}
                                onClick={() => setLocalSettings(s => ({...s, theme: themeOption.id}))}
                                className={`flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-md border transition-all ${
                                    localSettings.theme === themeOption.id 
                                    ? 'border-[rgb(var(--color-accent))] ring-2 ring-[rgb(var(--color-accent))] ring-opacity-50' 
                                    : 'border-[rgb(var(--color-border))] hover:bg-[rgb(var(--color-bg-primary))]'
                                }`}
                            >
                                <span 
                                    className="w-3 h-3 rounded-full border border-gray-200" 
                                    style={{ backgroundColor: themeOption.color }}
                                ></span>
                                <span className="text-[rgb(var(--color-text-primary))]">{themeOption.name}</span>
                            </button>
                        ))}
                    </div>
                </SettingsRow>
                <SettingsRow label={t('fontFamily')} description={t('fontFamilyDesc')}>
                     <select 
                        value={localSettings.fontFamily}
                        onChange={(e) => setLocalSettings(s => ({...s, fontFamily: e.target.value as FontFamily}))}
                        className="p-2 border border-[rgb(var(--color-border))] rounded text-sm bg-[rgb(var(--color-bg-primary))] text-[rgb(var(--color-text-primary))]"
                     >
                        {fontFamilies.map(font => <option key={font} value={font}>{font}</option>)}
                    </select>
                </SettingsRow>
                <SettingsRow label={t('fontSize')} description={t('fontSizeDesc')}>
                    <div className="flex items-center space-x-4">
                        <input
                            type="range"
                            min="10"
                            max="18"
                            step="1"
                            value={localSettings.fontSize}
                            onChange={(e) => setLocalSettings(s => ({...s, fontSize: parseInt(e.target.value, 10)}))}
                            className="w-32 cursor-pointer accent-[rgb(var(--color-accent))]"
                        />
                        <span className="text-sm font-mono text-[rgb(var(--color-text-primary))]">{localSettings.fontSize}px</span>
                    </div>
                </SettingsRow>
            </div>
        </div>
    );
};

export default AppearanceSettings;
