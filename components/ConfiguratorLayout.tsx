import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { APP_NAME } from '../constants';
import { WrenchScrewdriverIcon, ArrowPathIcon, UsersIcon, CogIcon, CreditCardIcon, ServerStackIcon, ShieldCheckIcon, AdjustmentsHorizontalIcon } from './icons';

const ConfigSidebar: React.FC = () => {
    const { logout } = useAuth();
    
    const navItems = [
        { to: '/config/dashboard', label: 'Dashboard', icon: CogIcon },
        { to: '/config/tenants', label: 'Tenant Management', icon: UsersIcon },
        { to: '/config/subscriptions', label: 'Subscription Management', icon: CreditCardIcon },
        { to: '/config/services', label: 'Shared Services', icon: ServerStackIcon },
        { to: '/config/security', label: 'Security & Compliance', icon: ShieldCheckIcon },
        { to: '/config/customization', label: 'Customization', icon: AdjustmentsHorizontalIcon },
    ];
    
    const linkClasses = (isActive: boolean) => 
        `flex items-center p-2 rounded-lg transition-colors duration-200 ${
            isActive 
            ? 'bg-indigo-600 text-white' 
            : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'
        }`;

    return (
        <div className="flex flex-col w-64 h-screen p-4 bg-white dark:bg-gray-800 border-r dark:border-gray-700">
            <div className="flex items-center mb-10">
                <WrenchScrewdriverIcon className="w-8 h-8 text-indigo-600 dark:text-indigo-500" />
                <h1 className="ml-2 text-xl font-bold text-gray-800 dark:text-gray-200">{APP_NAME} Config</h1>
            </div>

            <nav className="flex-1 space-y-2">
                {navItems.map(item => (
                    <NavLink key={item.to} to={item.to} className={({ isActive }) => linkClasses(isActive)}>
                        <item.icon className="w-6 h-6 shrink-0" />
                        <span className="ml-3 whitespace-nowrap">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="pt-4 mt-auto border-t border-gray-200 dark:border-gray-700">
                 <button onClick={logout} className="flex items-center w-full p-2 text-gray-600 rounded-lg hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700">
                    <ArrowPathIcon className="w-6 h-6 transform rotate-90"/>
                    <span className="ml-3">Logout</span>
                </button>
            </div>
        </div>
    );
};

const ConfiguratorLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
      <ConfigSidebar />
      <div className="relative flex flex-col flex-1 overflow-x-hidden overflow-y-auto">
        <main>
          <div className="w-full px-4 py-8 mx-auto sm:px-6 lg:px-8 max-w-9xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ConfiguratorLayout;