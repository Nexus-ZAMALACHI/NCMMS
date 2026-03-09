
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { APP_NAME } from '../constants';
import { ArrowRightOnRectangleIcon, ChevronLeftIcon, DevicePhoneMobileIcon } from './icons';
import { useLanguage } from '../context/LanguageContext';
import { navigationConfig, NavigationItem, NavItemType, NavCollapsibleType } from '../config/navigation';
import { fetchUserGroups } from '../services/mockApiService';
import { UserGroup, UserRole } from '../types';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const NavItem: React.FC<{ item: NavItemType; onClick: () => void; }> = ({ item, onClick }) => {
    const location = useLocation();
    const { pathname } = location;
    const { t } = useLanguage();

    const isActive = pathname === item.to || (item.matchPaths && item.matchPaths.some(p => pathname.startsWith(p)));

    const linkClasses = `flex items-center p-2 rounded-lg transition-colors duration-200 ${
        isActive 
        ? 'bg-indigo-600 text-white' 
        : 'text-slate-400 hover:bg-slate-700 hover:text-white'
    }`;

    return (
        <NavLink to={item.to} className={linkClasses} onClick={onClick}>
            <item.icon className="w-5 h-5 shrink-0" />
            <span className="ml-3 text-sm font-medium whitespace-nowrap transition-opacity duration-200">{t(item.labelKey)}</span>
        </NavLink>
    );
};

// FIX: Update param type to match the new NavCollapsibleType definition
const isChildActive = (items: NavigationItem[], path: string): boolean => {
    for (const item of items) {
        if (item.type === 'link' && (path.startsWith(item.to) || (item.matchPaths && item.matchPaths.some(p => path.startsWith(p))))) {
            return true;
        }
        if (item.type === 'collapsible' && isChildActive(item.children, path)) {
            return true;
        }
    }
    return false;
};

const CollapsibleNav: React.FC<{ item: NavCollapsibleType; onClick: () => void; }> = ({ item, onClick }) => {
    const location = useLocation();
    const { pathname } = location;
    const { t } = useLanguage();
    const { ChevronDownIcon } = item.icons;

    const [isOpen, setIsOpen] = useState(isChildActive(item.children, pathname));
    
    const baseClasses = 'flex items-center w-full p-2 rounded-lg transition-colors duration-200 text-slate-400 hover:bg-slate-700 hover:text-white';

    return (
        <div>
            <button onClick={() => setIsOpen(!isOpen)} className={baseClasses}>
                <item.icon className="w-5 h-5 shrink-0"/>
                <span className="ml-3 text-sm font-medium text-left whitespace-nowrap transition-opacity duration-200 flex-1">{t(item.labelKey)}</span>
                <ChevronDownIcon className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="py-2 pl-4 space-y-2 border-l border-slate-700 ml-2.5">
                    {item.children.map((child) => {
                        if (child.type === 'link') {
                            return <NavItem key={child.to} item={child} onClick={onClick} />;
                        }
                        if (child.type === 'collapsible') {
                            return <CollapsibleNav key={child.key} item={child} onClick={onClick} />;
                        }
                        return null;
                    })}
                </div>
            )}
        </div>
    );
};

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const sidebar = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const [userGroups, setUserGroups] = useState<UserGroup[]>([]);

  useEffect(() => {
      fetchUserGroups().then(setUserGroups).catch(console.error);
  }, []);

  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent) => {
      if (!sidebar.current) return;
      if (!sidebarOpen || sidebar.current.contains(target as Node)) return;
      setSidebarOpen(false);
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  }, [sidebarOpen]);
  
  const visibleNav = useMemo(() => {
        if (!user || user.role === UserRole.CONFIGURATOR) {
            return navigationConfig;
        }

        if (!user.groupId) {
            return [];
        }

        const group = userGroups.find(g => g.id === user.groupId);
        const permissions = group ? group.permissions : {};

        const filterItems = (items: NavigationItem[]): NavigationItem[] => {
            return items.reduce<NavigationItem[]>((acc, item) => {
                if (item.type === 'link') {
                    if (permissions[item.key]) {
                        acc.push(item);
                    }
                } else if (item.type === 'collapsible') {
                    if (permissions[item.key]) {
                        const visibleChildren = filterItems(item.children);
                        if (visibleChildren.some(child => child.type === 'link' || child.type === 'collapsible')) {
                            acc.push({ ...item, children: visibleChildren });
                        }
                    }
                } else {
                    acc.push(item); // Keep sections and dividers for now
                }
                return acc;
            }, []);
        };

        const initiallyFiltered = filterItems(navigationConfig);

        // Post-process to remove sections/dividers that have no visible items after them
        const finalNav: NavigationItem[] = [];
        for (let i = 0; i < initiallyFiltered.length; i++) {
            const current = initiallyFiltered[i];
            if (current.type === 'section' || current.type === 'divider') {
                let hasContentAfter = false;
                for (let j = i + 1; j < initiallyFiltered.length; j++) {
                    const next = initiallyFiltered[j];
                    if (next.type === 'link' || next.type === 'collapsible') {
                        hasContentAfter = true;
                        break;
                    }
                    if (next.type === 'section' || next.type === 'divider') {
                        break;
                    }
                }
                if (hasContentAfter) {
                    finalNav.push(current);
                }
            } else {
                finalNav.push(current);
            }
        }
        
        // Remove trailing dividers/sections
        while (finalNav.length > 0) {
            const lastItem = finalNav[finalNav.length - 1];
            if (lastItem.type === 'divider' || lastItem.type === 'section') {
                finalNav.pop();
            } else {
                break;
            }
        }

        return finalNav;
    }, [user, userGroups]);


  return (
    <>
      <div
        className={`fixed inset-0 bg-black bg-opacity-30 z-40 lg:hidden lg:z-auto transition-opacity duration-200 ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      ></div>
      
      <div
        id="sidebar"
        ref={sidebar}
        className={`flex flex-col absolute z-40 left-0 top-0 lg:static lg:left-auto lg:top-auto lg:translate-x-0 transform h-screen overflow-y-auto no-scrollbar w-64 shrink-0 bg-[#1A2035] text-white p-4 transition-all duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-64'
        }`}
      >
        <div className="flex justify-between mb-8 px-2">
           <NavLink to="/" className="flex flex-col items-start">
                <h1 className="text-3xl font-black tracking-widest text-white">NEXUS<span className="font-black text-amber-900 italic">CMMS</span></h1>
                <p className="text-xs tracking-[0.2em] text-slate-400">THE NEXT IS US</p>
          </NavLink>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 -mr-1 rounded-full hover:bg-slate-700">
              <ChevronLeftIcon className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 space-y-1">
            {visibleNav.map((item, index) => {
                switch(item.type) {
                    case 'section':
                        return (
                            <h3 key={index} className="px-2 pt-4 pb-1 text-xs font-bold text-slate-500 uppercase tracking-widest">
                                {t(item.labelKey)}
                            </h3>
                        );
                    case 'divider':
                        return <hr key={index} className="my-3 border-t border-slate-700" />;
                    case 'collapsible':
                         return <CollapsibleNav key={item.key} item={item as NavCollapsibleType} onClick={() => sidebarOpen && setSidebarOpen(false)} />;
                    case 'link':
                    default:
                        return <NavItem key={(item as NavItemType).to} item={item as NavItemType} onClick={() => sidebarOpen && setSidebarOpen(false)} />;
                }
            })}
        </nav>
        
        <div className="pt-4 mt-auto">
            <div className="px-2">
                 <button className="flex items-center justify-center w-full p-2 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-500">
                    <DevicePhoneMobileIcon className="w-5 h-5 mr-2"/>
                    <span>OPERATOR PORTAL</span>
                </button>
            </div>
        </div>

      </div>
    </>
  );
};

export default Sidebar;
