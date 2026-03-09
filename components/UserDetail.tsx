import React from 'react';
import { User } from '../types';
import Modal from './Modal';
import { PencilIcon } from './icons';

interface UserDetailProps {
    user: User;
    onClose: () => void;
}

const UserDetail: React.FC<UserDetailProps> = ({ user, onClose }) => {
    return (
        <Modal isOpen={true} onClose={onClose} title="User Details">
            <div className="flex flex-col items-center text-center">
                <img 
                    src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.name.replace(' ', '+')}&background=random`} 
                    alt={user.name}
                    className="w-24 h-24 rounded-full mb-4 object-cover"
                />
                <h2 className="text-lg sm:text-xl font-bold text-gray-800 dark:text-gray-200">{user.name}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{user.role}</p>
            </div>
            <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-6 text-sm">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <dt className="font-medium text-gray-500 dark:text-gray-400">Username</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{user.username}</dd>
                    </div>
                    <div>
                        <dt className="font-medium text-gray-500 dark:text-gray-400">SAP Resource Code</dt>
                        <dd className="mt-1 text-gray-900 dark:text-gray-100">{user.sapResourceCode || 'N/A'}</dd>
                    </div>
                </div>
            </div>
             <div className="flex justify-end pt-6 mt-6 border-t border-gray-200 dark:border-gray-700 space-x-2">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
                <button type="button" className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700">
                    <PencilIcon className="mr-2 h-4 w-4" />
                    Edit User
                </button>
            </div>
        </Modal>
    );
};

export default UserDetail;
