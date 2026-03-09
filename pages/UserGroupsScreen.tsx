

import React, { useState, useEffect, useMemo } from 'react';
import { fetchUserGroups, updateUserGroup } from '../services/mockApiService';
import { UserGroup } from '../types';
import Modal from '../components/Modal';
import { navigationConfig, NavigationItem, NavCollapsibleType, NavItemType } from '../config/navigation';
import { useLanguage } from '../context/LanguageContext';
import { UsersIcon } from '../components/icons';

const PermissionsEditor: React.FC<{
    group: UserGroup;
    onClose: () => void;
    onSave: (updatedGroup: UserGroup) => void;
}> = ({ group, onClose, onSave }) => {
    const { t } = useLanguage();
    const [permissions, setPermissions] = useState(group.permissions);

    const handleToggle = (key: string) => {
        setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const isPermissionable = (item: NavigationItem): item is NavItemType | NavCollapsibleType => {
        return !!item.key && item.type !== 'divider' && item.type !== 'section';
    };

    const renderNavItems = (items: NavigationItem[], level = 0) => {
        return items.filter(isPermissionable).map(item => (
            <React.Fragment key={item.key}>
                <div style={{ marginLeft: `${level * 20}px` }} className="flex items-center justify-between py-2 border-b border-gray-200 dark:border-gray-700">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t(item.labelKey)}</span>
                    <input
                        type="checkbox"
                        checked={!!permissions[item.key]}
                        onChange={() => handleToggle(item.key!)}
                        className="h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                </div>
                {item.type === 'collapsible' && renderNavItems(item.children, level + 1)}
            </React.Fragment>
        ));
    };

    return (
        <Modal isOpen={true} onClose={onClose} title={`Edit Permissions for ${group.name}`}>
            <div className="max-h-[60vh] overflow-y-auto pr-2">
                {renderNavItems(navigationConfig)}
            </div>
            <div className="flex justify-end pt-6 mt-6 border-t border-gray-200 dark:border-gray-700 space-x-2">
                <button onClick={onClose} className="px-4 py-2 text-sm bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:hover:bg-gray-500">Cancel</button>
                <button onClick={() => onSave({ ...group, permissions })} className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Save</button>
            </div>
        </Modal>
    );
};


const UserGroupsScreen: React.FC = () => {
    const [groups, setGroups] = useState<UserGroup[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedGroup, setSelectedGroup] = useState<UserGroup | null>(null);

    useEffect(() => {
        const loadGroups = async () => {
            setLoading(true);
            const data = await fetchUserGroups();
            setGroups(data);
            setLoading(false);
        };
        loadGroups();
    }, []);

    const handleSave = async (updatedGroup: UserGroup) => {
        const savedGroup = await updateUserGroup(updatedGroup);
        setGroups(prev => prev.map(g => g.id === savedGroup.id ? savedGroup : g));
        setSelectedGroup(null);
    };

    if (loading) return <div>Loading user groups...</div>;

    return (
        <div>
            <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">
                <UsersIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                User Groups & Permissions
            </h1>

            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                 <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Group Name</th>
                            <th scope="col" className="px-6 py-3">Permissions Summary</th>
                            <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {groups.map(group => (
                            <tr key={group.id} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                                <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">{group.name}</td>
                                <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                                    {Object.values(group.permissions).filter(Boolean).length} permissions enabled
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => setSelectedGroup(group)} className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                                        Edit Permissions
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {selectedGroup && (
                <PermissionsEditor
                    group={selectedGroup}
                    onClose={() => setSelectedGroup(null)}
                    onSave={handleSave}
                />
            )}
        </div>
    );
};

export default UserGroupsScreen;