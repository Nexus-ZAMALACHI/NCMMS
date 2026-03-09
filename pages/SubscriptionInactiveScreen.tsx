import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ExclamationTriangleIcon } from '../components/icons';
import { APP_NAME } from '../constants';
import { SubscriptionStatus } from '../types';

const SubscriptionInactiveScreen: React.FC = () => {
    const { logout, tenant, subscription } = useAuth();

    let message = 'Your company\'s subscription for AI MaintPro is inactive.';
    if (subscription?.status === SubscriptionStatus.CANCELED) {
        message = `Your company's subscription has been canceled.`;
    } else if (subscription?.status === SubscriptionStatus.PAST_DUE) {
        message = `There is an issue with the payment for your company's subscription.`;
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 text-center p-4">
            <div className="w-full max-w-md p-8 space-y-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-red-500/50">
                <div className="text-center">
                    <ExclamationTriangleIcon className="w-16 h-16 mx-auto text-red-500" />
                    <h1 className="mt-4 text-2xl font-bold text-gray-800 dark:text-gray-200">Subscription Inactive</h1>
                    <p className="mt-2 text-base text-gray-600 dark:text-gray-400">
                        {message}
                    </p>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-500">
                        Please contact your system administrator to resolve the issue for tenant '{tenant?.name}'.
                    </p>
                </div>
                <div>
                    <button
                        onClick={logout}
                        className="relative flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md group hover:bg-red-700"
                    >
                        Logout
                    </button>
                </div>
            </div>
             <p className="mt-8 text-sm text-gray-500 dark:text-gray-400">{APP_NAME}</p>
        </div>
    );
};

export default SubscriptionInactiveScreen;