
import React, { useState } from 'react';
import SettingsHeader from '../../../components/settings/SettingsHeader';
import { TruckIcon, PlusIcon, TrashIcon } from '../../../components/icons';
import Modal from '../../../components/Modal';

interface Category {
    id: string;
    name: string;
    description: string;
}

const RentalSetupPage: React.FC = () => {
    const [saveMessage, setSaveMessage] = useState('');
    const [categories, setCategories] = useState<Category[]>([
        { id: '1', name: 'Aerial Lift', description: 'Scissor lifts, boom lifts' },
        { id: '2', name: 'Earth Moving', description: 'Excavators, skid steers' },
        { id: '3', name: 'Power', description: 'Generators, light towers' },
        { id: '4', name: 'Concrete', description: 'Mixers, saws' },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newCategory, setNewCategory] = useState({ name: '', description: '' });

    const handleSave = () => {
        // In a real app, you would persist the categories state here
        setSaveMessage('Rental settings saved!');
        setTimeout(() => setSaveMessage(''), 3000);
    };

    const handleAddCategory = () => {
        if (!newCategory.name) return;
        setCategories([...categories, { ...newCategory, id: Date.now().toString() }]);
        setNewCategory({ name: '', description: '' });
        setIsModalOpen(false);
    };
    
    const handleDeleteCategory = (id: string) => {
        if(window.confirm('Are you sure you want to delete this category?')) {
            setCategories(categories.filter(c => c.id !== id));
        }
    };

    return (
        <div>
            <SettingsHeader title="Equipment Rental Configuration" onSave={handleSave} saveMessage={saveMessage} />
            <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow max-w-4xl mx-auto">
                <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 flex items-center mb-4">
                    <TruckIcon className="w-6 h-6 mr-3"/>
                    Rental Categories
                </h2>
                <div className="flex justify-end mb-4">
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center px-3 py-1 text-xs bg-indigo-600 text-white rounded hover:bg-indigo-700">
                        <PlusIcon className="w-4 h-4 mr-1" /> Add Category
                    </button>
                </div>
                 <table className="w-full text-sm text-left">
                    <thead className="bg-gray-100 dark:bg-gray-700 text-xs uppercase text-gray-700 dark:text-gray-300">
                        <tr>
                            <th className="p-3">Category Name</th>
                            <th className="p-3">Description</th>
                            <th className="p-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y dark:divide-gray-700 text-gray-700 dark:text-gray-300">
                        {categories.map((cat) => (
                            <tr key={cat.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                <td className="p-3 font-medium">{cat.name}</td>
                                <td className="p-3">{cat.description}</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => handleDeleteCategory(cat.id)} className="text-red-500 hover:text-red-700">
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <Modal isOpen={true} onClose={() => setIsModalOpen(false)} title="New Rental Category">
                    <form onSubmit={(e) => { e.preventDefault(); handleAddCategory(); }} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium">Category Name</label>
                            <input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newCategory.name} onChange={e => setNewCategory({...newCategory, name: e.target.value})} required autoFocus />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Description</label>
                            <input type="text" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" value={newCategory.description} onChange={e => setNewCategory({...newCategory, description: e.target.value})} />
                        </div>
                        <div className="flex justify-end pt-4 border-t dark:border-gray-700 space-x-2">
                            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-white">Cancel</button>
                            <button type="submit" className="px-4 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Add Category</button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default RentalSetupPage;
