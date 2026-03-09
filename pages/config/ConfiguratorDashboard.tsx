
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
// FIX: Add icon imports
import { UsersIcon, CreditCardIcon, ExclamationTriangleIcon, NoSymbolIcon } from '../../components/icons';
import { fetchAllTenants, fetchSubscriptions } from '../../services/mockApiService';
import { Tenant, Subscription, SubscriptionStatus } from '../../types';
import DashboardCard from '../../components/DashboardCard';

const ConfiguratorDashboard: React.FC = () => {
    const { user } = useAuth();
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const [tenantsData, subscriptionsData] = await Promise.all([
                fetchAllTenants(),
                fetchSubscriptions()
            ]);
            setTenants(tenantsData);
            setSubscriptions(subscriptionsData);
            setLoading(false);
        };
        loadData();
    }, []);

    const stats = {
        totalTenants: tenants.length,
        activeSubscriptions: subscriptions.filter(s => s.status === SubscriptionStatus.ACTIVE || s.status === SubscriptionStatus.TRIALING).length,
        unassignedTenants: tenants.filter(t => !t.subscriptionId).length,
        canceledSubscriptions: subscriptions.filter(s => s.status === SubscriptionStatus.CANCELED || s.status === SubscriptionStatus.PAST_DUE).length,
    };

    const cards = [
        { to: '/config/tenants', title: 'Tenant Management', icon: <UsersIcon className="w-10 h-10 text-blue-500" />, description: 'Onboard, configure, and manage customer tenants.' },
        { to: '/config/subscriptions', title: 'Subscription Management', icon: <CreditCardIcon className="w-10 h-10 text-green-500" />, description: 'Manage subscription plans and tenant billing.' },
    ];

    return (
        <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">System Configuration</h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">Welcome, {user?.name}. Manage the MaintPro SaaS platform from here.</p>

            <div className="grid grid-cols-1 gap-6 mt-8 sm:grid-cols-2 lg:grid-cols-4">
                {/* FIX: Add missing icon props */}
                <DashboardCard title="Total Tenants" value={stats.totalTenants} icon={<UsersIcon className="w-8 h-8"/>} />
                <DashboardCard title="Active Subscriptions" value={stats.activeSubscriptions} icon={<CreditCardIcon className="w-8 h-8"/>} color="green"/>
                <DashboardCard title="Unassigned Tenants" value={stats.unassignedTenants} icon={<ExclamationTriangleIcon className="w-8 h-8"/>} color="yellow"/>
                <DashboardCard title="Canceled/Past Due" value={stats.canceledSubscriptions} icon={<NoSymbolIcon className="w-8 h-8"/>} color="red"/>
            </div>

            <div className="grid grid-cols-1 gap-6 mt-8 sm:grid-cols-2">
                {cards.map(card => (
                    <Link key={card.to} to={card.to} className="block p-6 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow duration-200">
                        <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0">{card.icon}</div>
                            <div>
                                <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">{card.title}</h2>
                                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{card.description}</p>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default ConfiguratorDashboard;
