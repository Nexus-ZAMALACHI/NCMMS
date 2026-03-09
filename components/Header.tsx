
import React from 'react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import LanguageSwitcher from './LanguageSwitcher';
import { MenuIcon, QuestionMarkCircleIcon, ArrowRightOnRectangleIcon } from './icons';
import { UserRole } from '../types';

interface HeaderProps {
    sidebarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;
}

const SearchIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
);


const Header: React.FC<HeaderProps> = ({ sidebarOpen, setSidebarOpen }) => {
    const { user, logout } = useAuth();
    
    return (
        <header className="sticky top-0 z-30 bg-[rgb(var(--color-bg-secondary))] border-b border-[rgb(var(--color-border))]">
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 -mb-px">
                    {/* Hamburger button */}
                    <div className="flex lg:hidden">
                        <button
                            className="text-gray-500 hover:text-gray-600 dark:text-gray-400"
                            aria-controls="sidebar"
                            aria-expanded={sidebarOpen}
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                        >
                            <span className="sr-only">Open sidebar</span>
                            <MenuIcon />
                        </button>
                    </div>

                    {/* Global Search */}
                    <div className="hidden lg:block relative">
                        <SearchIcon className="w-5 h-5 text-gray-400 absolute top-1/2 -translate-y-1/2 left-3"/>
                        <input 
                            type="search" 
                            placeholder="Search Global Documents..."
                            className="w-96 pl-10 pr-4 py-2 rounded-lg border border-transparent bg-gray-100 focus:bg-white focus:border-gray-300 focus:ring-0 text-sm"
                        />
                    </div>


                    {/* Right side */}
                    <div className="flex items-center space-x-4">
                        <LanguageSwitcher />
                        <button className="p-2 rounded-full hover:bg-gray-100">
                           <QuestionMarkCircleIcon className="w-6 h-6 text-gray-500"/>
                        </button>

                        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700" aria-hidden="true"></div>

                        {user && (
                            <div className="flex items-center space-x-3">
                                <img 
                                    className="w-9 h-9 rounded-full object-cover" 
                                    src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.name.replace(' ', '+')}&background=random`} 
                                    alt={user.name} 
                                />
                                <div>
                                    <div className="text-xs font-bold uppercase text-indigo-600">Level: {user.role}</div>
                                    <div className="font-semibold text-sm text-[rgb(var(--color-text-primary))]">{user.name}</div>
                                </div>
                            </div>
                        )}
                         <button onClick={logout} className="p-2 rounded-full hover:bg-gray-100">
                           <ArrowRightOnRectangleIcon className="w-6 h-6 text-gray-500"/>
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
