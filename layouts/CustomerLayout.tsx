
import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { 
    HomeIcon, 
    ClipboardListIcon, 
    DocumentTextIcon, 
    BanknotesIcon, 
    BuildingStorefrontIcon, 
    UserCircleIcon,
    ArrowRightOnRectangleIcon
} from '../components/icons';

const CustomerSidebar: React.FC = () => {
    const { user, logout } = useAuth();
    const { t } = useLanguage();

    const navItems = [
        { to: '/portal/dashboard', label: 'Dashboard', icon: HomeIcon },
        { to: '/portal/tickets', label: 'My Tickets', icon: ClipboardListIcon },
        { to: '/portal/units', label: 'My Units', icon: BuildingStorefrontIcon },
        { to: '/portal/contracts', label: 'Contracts', icon: DocumentTextIcon },
        { to: '/portal/invoices', label: 'Invoices', icon: BanknotesIcon },
    ];

    const linkClasses = (isActive: boolean) => 
        `flex items-center p-3 rounded-lg transition-colors duration-200 ${
            isActive 
            ? 'bg-indigo-600 text-white' 
            : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'
        }`;

    return (
        <div className="flex flex-col w-64 h-screen p-4 bg-white dark:bg-gray-800 border-r dark:border-gray-700">
            <div className="flex items-center mb-10">
                <h1 className="ml-2 text-2xl font-bold text-gray-800 dark:text-gray-200">Customer Portal</h1>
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
                 <button onClick={logout} className="flex items-center w-full p-3 text-gray-600 rounded-lg hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700">
                    <ArrowRightOnRectangleIcon className="w-6 h-6"/>
                    <span className="ml-3">Logout</span>
                </button>
            </div>
        </div>
    );
};

const CustomerHeader: React.FC = () => {
    const { user } = useAuth();
    return (
        <header className="sticky top-0 z-30 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-end h-16 -mb-px">
                    <div className="flex items-center space-x-4">
                        {user && (
                            <div className="flex items-center space-x-3">
                                <img 
                                    className="w-9 h-9 rounded-full object-cover" 
                                    src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.name.replace(' ', '+')}&background=random`} 
                                    alt={user.name} 
                                />
                                <div className="text-right">
                                    <div className="font-semibold text-sm text-gray-800 dark:text-gray-200">{user.name}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">{user.role}</div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};


const CustomerLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
      <CustomerSidebar />
      <div className="relative flex flex-col flex-1 overflow-x-hidden overflow-y-auto">
        <CustomerHeader />
        <main>
          <div className="w-full px-4 py-8 mx-auto sm:px-6 lg:px-8 max-w-9xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default CustomerLayout;
