import React, { useState, useEffect } from 'react';
import { fetchSubscriptionPlans, fetchSubscriptions, fetchAllTenants } from '../../services/mockApiService';
import { Subscription, SubscriptionPlan, Tenant, SubscriptionStatus } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { CreditCardIcon } from '../../components/icons';

const PlanCard: React.FC<{ plan: SubscriptionPlan }> = ({ plan }) => {
    return (
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow border-2 border-transparent hover:border-indigo-500 transition-all">
            <h3 className="text-xl font-bold text-indigo-600 dark:text-indigo-400">{plan.name}</h3>
            <p className="text-3xl font-bold mt-2">${plan.price}<span className="text-sm font-normal text-gray-500">/mo</span></p>
            <ul className="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-300">
                <li>Up to {plan.userLimit} users</li>
                <li>{plan.storageQuotaMB / 1000} GB storage</li>
                {plan.features.map(f => <li key={f}>✓ {f}</li>)}
            </ul>
        </div>
    );
};


const SubscriptionManagementScreen: React.FC = () => {
    const { t } = useLanguage();
    const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const [plansData, subsData, tenantsData] = await Promise.all([
                fetchSubscriptionPlans(),
                fetchSubscriptions(),
                fetchAllTenants(),
            ]);
            setPlans(plansData);
            setSubscriptions(subsData);
            setTenants(tenantsData);
            setLoading(false);
        };
        loadData();
    }, []);
    
    const getTenantName = (tenantId: string) => tenants.find(t => t.id === tenantId)?.name || 'N/A';
    const getPlanName = (planId: string) => plans.find(p => p.id === planId)?.name || 'N/A';
    
    const statusColor = (status: SubscriptionStatus) => {
        switch (status) {
            case SubscriptionStatus.ACTIVE:
            case SubscriptionStatus.TRIALING:
                return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';
            case SubscriptionStatus.PAST_DUE:
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300';
            case SubscriptionStatus.CANCELED:
                return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300';
        }
    };


    if (loading) return <p>Loading subscriptions...</p>;

    return (
        <div>
            <h1 className="flex items-center text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">
                 <CreditCardIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                Subscription & Billing Management
            </h1>
            
            <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">Available Plans</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {plans.map(plan => <PlanCard key={plan.id} plan={plan} />)}
                </div>
            </div>

            <div>
                <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">All Subscriptions</h2>
                 <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                            <tr>
                                <th className="px-6 py-3">Tenant</th>
                                <th className="px-6 py-3">Plan</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3">Next Billing Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {subscriptions.map(sub => (
                                <tr key={sub.id} className="border-b dark:bg-gray-800 dark:border-gray-700">
                                    <td className="px-6 py-4 font-semibold">{getTenantName(sub.tenantId)}</td>
                                    <td className="px-6 py-4">{getPlanName(sub.planId)}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColor(sub.status)}`}>{sub.status}</span>
                                    </td>
                                    <td className="px-6 py-4">{new Date(sub.nextBillingDate).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SubscriptionManagementScreen;