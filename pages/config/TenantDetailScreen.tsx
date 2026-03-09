
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchTenantById, updateTenantDetails, getSubscriptionByTenantId, createSubscription, updateSubscription } from '../../services/mockApiService';
import { Tenant, TenantStatus, TenantBranding, Subscription, SubscriptionStatus, SubscriptionPlanId } from '../../types';
import { UsersIcon, CreditCardIcon, CheckBadgeIcon, CalendarIcon } from '../../components/icons';
import { v4 as uuidv4 } from 'uuid';

type Tab = 'overview' | 'branding' | 'domains' | 'subscription';

const TenantDetailScreen: React.FC = () => {
    const { tenantId } = useParams<{ tenantId: string }>();
    const [tenant, setTenant] = useState<Tenant | null>(null);
    const [subscription, setSubscription] = useState<Subscription | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('overview');
    const [saveMessage, setSaveMessage] = useState('');

    // License Form State
    // FIX: Initialize with enum member to match the type `SubscriptionPlanId`.
    const [planType, setPlanType] = useState<SubscriptionPlanId | 'custom'>(SubscriptionPlanId.FREE);
    const [selectedModules, setSelectedModules] = useState<string[]>(['maintenance', 'assets']);
    const [durationMonths, setDurationMonths] = useState(12);
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

    const availableModules = [
        { id: 'maintenance', label: 'Maintenance Core', required: true },
        { id: 'assets', label: 'Asset Management', required: true },
        { id: 'inventory', label: 'Inventory & Warehouse' },
        { id: 'purchasing', label: 'Purchasing & Vendors' },
        { id: 'safety', label: 'Safety & Compliance' },
        { id: 'predictive_maintenance', label: 'Predictive Maintenance (AI)' },
        { id: 'budgets', label: 'Financials & Budgeting' },
        { id: 'reporting', label: 'Reporting Hub' },
        { id: 'ai_assistant', label: 'AI Assistant (GenAI)' },
    ];

    useEffect(() => {
        if (tenantId) {
            setLoading(true);
            Promise.all([
                fetchTenantById(tenantId),
                getSubscriptionByTenantId(tenantId)
            ]).then(([tData, sData]) => {
                setTenant(tData || null);
                setSubscription(sData || null);
                
                if (sData) {
                    setPlanType(sData.planId as any);
                    setSelectedModules(sData.modules || ['maintenance', 'assets']);
                    setStartDate(sData.startDate.split('T')[0]);
                    // Estimate duration if possible, or default to 12
                }
                setLoading(false);
            });
        }
    }, [tenantId]);

    const handleSave = async () => {
        if (!tenant) return;
        await updateTenantDetails(tenant);
        setSaveMessage('Changes saved!');
        setTimeout(() => setSaveMessage(''), 3000);
    };
    
    const handleBrandingChange = (field: keyof TenantBranding, value: string) => {
        setTenant(prev => prev ? ({ ...prev, branding: { ...prev.branding, [field]: value } }) : null);
    };

    const handleGenerateLicense = async () => {
        if (!tenant) return;

        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + durationMonths);

        const newSubData: Subscription = {
            id: subscription?.id || uuidv4(),
            tenantId: tenant.id,
            planId: planType,
            status: SubscriptionStatus.ACTIVE,
            startDate: new Date(startDate).toISOString(),
            endDate: endDate.toISOString(),
            nextBillingDate: endDate.toISOString(), // For fixed term, next billing is expiry
            modules: selectedModules
        };

        if (subscription) {
            await updateSubscription(newSubData);
        } else {
            await createSubscription(newSubData);
        }
        
        setSubscription(newSubData);
        setSaveMessage('License generated and assigned successfully!');
        setTimeout(() => setSaveMessage(''), 3000);
    };

    const toggleModule = (moduleId: string) => {
        setSelectedModules(prev => 
            prev.includes(moduleId) 
                ? prev.filter(m => m !== moduleId)
                : [...prev, moduleId]
        );
    };

    const handlePlanChange = (plan: SubscriptionPlanId | 'custom') => {
        setPlanType(plan);
        if (plan === SubscriptionPlanId.FREE) {
            setSelectedModules(['maintenance', 'assets']);
        } else if (plan === SubscriptionPlanId.PRO) {
            setSelectedModules(['maintenance', 'assets', 'inventory', 'ai_assistant']);
        } else if (plan === SubscriptionPlanId.ENTERPRISE) {
            setSelectedModules(availableModules.map(m => m.id));
        }
    };

    if (loading || !tenant) return <p>Loading tenant details...</p>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <Link to="/config/tenants" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">← Back to Tenants</Link>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">{tenant.name}</h1>
                </div>
                <div>
                    {saveMessage && <span className="text-sm text-green-600 mr-4 font-bold animate-pulse">{saveMessage}</span>}
                    <button onClick={handleSave} className="px-6 py-2 font-bold text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Save General Changes</button>
                </div>
            </div>

            <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                    <button onClick={() => setActiveTab('overview')} className={`px-1 py-4 border-b-2 text-sm font-medium ${activeTab === 'overview' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Overview</button>
                    <button onClick={() => setActiveTab('branding')} className={`px-1 py-4 border-b-2 text-sm font-medium ${activeTab === 'branding' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Branding</button>
                    <button onClick={() => setActiveTab('domains')} className={`px-1 py-4 border-b-2 text-sm font-medium ${activeTab === 'domains' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>Domains</button>
                    <button onClick={() => setActiveTab('subscription')} className={`px-1 py-4 border-b-2 text-sm font-medium ${activeTab === 'subscription' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>License & Subscription</button>
                </nav>
            </div>

            <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow max-w-5xl">
                {activeTab === 'overview' && (
                    <div className="space-y-4">
                         <div>
                            <label className="block text-sm font-medium">Tenant Name</label>
                            <input type="text" value={tenant.name} onChange={e => setTenant(t => t ? {...t, name: e.target.value} : null)} className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Tenant Status</label>
                            <select value={tenant.status} onChange={e => setTenant(t => t ? {...t, status: e.target.value as TenantStatus} : null)} className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600">
                                {Object.values(TenantStatus).map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>
                )}
                {activeTab === 'branding' && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Logo URL</label>
                             <input type="text" placeholder="https://example.com/logo.png" value={tenant.branding.logoUrl || ''} onChange={e => handleBrandingChange('logoUrl', e.target.value)} className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Primary Color</label>
                             <input type="color" value={tenant.branding.primaryColor || '#4f46e5'} onChange={e => handleBrandingChange('primaryColor', e.target.value)} className="w-full h-10 p-1 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600" />
                        </div>
                    </div>
                )}
                {activeTab === 'domains' && (
                     <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Custom Domain</label>
                            <input type="text" placeholder="acme.maintpro.app" value={tenant.customDomain || ''} onChange={e => setTenant(t => t ? {...t, customDomain: e.target.value} : null)} className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600" />
                        </div>
                    </div>
                )}
                 {activeTab === 'subscription' && (
                     <div className="space-y-8">
                        {/* Current Status Panel */}
                        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border dark:border-gray-600">
                            <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-2">Current License Status</h3>
                            {subscription ? (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                    <div><span className="text-gray-500 block">Plan</span> <span className="font-semibold capitalize">{subscription.planId.replace('plan-', '')}</span></div>
                                    <div><span className="text-gray-500 block">Status</span> <span className={`font-semibold ${subscription.status === 'Active' ? 'text-green-600' : 'text-red-600'}`}>{subscription.status}</span></div>
                                    <div><span className="text-gray-500 block">Start Date</span> <span>{new Date(subscription.startDate).toLocaleDateString()}</span></div>
                                    <div><span className="text-gray-500 block">Expires</span> <span className={subscription.endDate && new Date(subscription.endDate) < new Date() ? 'text-red-500 font-bold' : ''}>{subscription.endDate ? new Date(subscription.endDate).toLocaleDateString() : 'N/A'}</span></div>
                                    <div className="col-span-2 md:col-span-4">
                                        <span className="text-gray-500 block mb-1">Active Modules</span>
                                        <div className="flex flex-wrap gap-2">
                                            {subscription.modules.map(m => (
                                                <span key={m} className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full capitalize">{m.replace('_', ' ')}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-500 italic">No active subscription found for this tenant.</p>
                            )}
                        </div>

                        {/* License Generator */}
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
                                <CreditCardIcon className="w-5 h-5 mr-2"/> License Generator
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">1. License Strategy</label>
                                        <select 
                                            value={planType} 
                                            onChange={(e) => handlePlanChange(e.target.value as any)}
                                            className="w-full p-2 border rounded bg-white dark:bg-gray-700 dark:border-gray-600"
                                        >
                                            <option value={SubscriptionPlanId.FREE}>Free Tier (Basic)</option>
                                            <option value={SubscriptionPlanId.PRO}>Pro Tier (Standard)</option>
                                            <option value={SubscriptionPlanId.ENTERPRISE}>Enterprise (Full)</option>
                                            <option value="custom">Custom / Modular</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">2. License Duration</label>
                                        <div className="flex gap-4">
                                            <select 
                                                value={durationMonths} 
                                                onChange={(e) => setDurationMonths(parseInt(e.target.value))}
                                                className="w-1/2 p-2 border rounded bg-white dark:bg-gray-700 dark:border-gray-600"
                                            >
                                                <option value={1}>1 Month</option>
                                                <option value={6}>6 Months</option>
                                                <option value={12}>1 Year</option>
                                                <option value={24}>2 Years</option>
                                                <option value={36}>3 Years</option>
                                                <option value={60}>5 Years</option>
                                            </select>
                                            <input 
                                                type="date" 
                                                value={startDate} 
                                                onChange={(e) => setStartDate(e.target.value)}
                                                className="w-1/2 p-2 border rounded bg-white dark:bg-gray-700 dark:border-gray-600"
                                            />
                                        </div>
                                    </div>
                                    <div className="pt-4">
                                        <button 
                                            onClick={handleGenerateLicense}
                                            className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg shadow transition-colors flex justify-center items-center"
                                        >
                                            <CheckBadgeIcon className="w-5 h-5 mr-2" />
                                            {subscription ? 'Update License' : 'Issue New License'}
                                        </button>
                                        <p className="text-xs text-gray-500 mt-2 text-center">
                                            Valid until: {(() => {
                                                const d = new Date(startDate);
                                                d.setMonth(d.getMonth() + durationMonths);
                                                return d.toLocaleDateString();
                                            })()}
                                        </p>
                                    </div>
                                </div>

                                {/* Module Selection */}
                                <div>
                                    <label className="block text-sm font-medium mb-2">3. Enabled Modules</label>
                                    <div className="grid grid-cols-1 gap-2 max-h-80 overflow-y-auto border p-2 rounded bg-gray-50 dark:bg-gray-700/30 dark:border-gray-600">
                                        {availableModules.map(mod => (
                                            <label key={mod.id} className={`flex items-center p-2 rounded hover:bg-white dark:hover:bg-gray-600 transition-colors cursor-pointer ${mod.required ? 'opacity-75' : ''}`}>
                                                <input 
                                                    type="checkbox" 
                                                    checked={selectedModules.includes(mod.id)} 
                                                    onChange={() => toggleModule(mod.id)}
                                                    disabled={mod.required || planType !== 'custom'}
                                                    className="h-5 w-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                                                />
                                                <span className="ml-3 text-sm text-gray-700 dark:text-gray-200 font-medium">{mod.label}</span>
                                                {mod.required && <span className="ml-auto text-xs text-gray-500">(Core)</span>}
                                            </label>
                                        ))}
                                    </div>
                                    {planType !== 'custom' && (
                                        <p className="text-xs text-gray-500 mt-2">
                                            * Switch to "Custom / Modular" strategy to manually toggle individual modules.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

        </div>
    );
};

export default TenantDetailScreen;
