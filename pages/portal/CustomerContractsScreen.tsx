
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchCustomerContracts } from '../../services/mockApiService';
import { CustomerContract } from '../../types';
import { DocumentTextIcon } from '../../components/icons';
import Modal from '../../components/Modal';
import { useNavigate } from 'react-router-dom';

const ContractDetailModal: React.FC<{ contract: CustomerContract; onClose: () => void; onRequestService: () => void }> = ({ contract, onClose, onRequestService }) => {
    return (
        <Modal isOpen={true} onClose={onClose} title="Contract Details">
            <div className="space-y-4 text-sm">
                <h3 className="font-bold text-lg">{contract.title}</h3>
                <p className="text-xs text-gray-500">Contract #{contract.id}</p>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t dark:border-gray-700">
                    <div><p className="text-gray-500">Start Date</p><p>{new Date(contract.startDate).toLocaleDateString()}</p></div>
                    <div><p className="text-gray-500">End Date</p><p>{new Date(contract.endDate).toLocaleDateString()}</p></div>
                    <div className="col-span-2"><p className="text-gray-500">Coverage Details</p><p>{contract.coverage}</p></div>
                    <div><p className="text-gray-500">Monthly Fee</p><p className="font-bold text-lg text-indigo-600 dark:text-indigo-400">${contract.monthlyFee.toLocaleString()}</p></div>
                </div>
                 <div className="flex justify-between pt-6 mt-6 border-t dark:border-gray-700">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded text-sm hover:bg-gray-300 dark:bg-gray-600">Close</button>
                    <button onClick={onRequestService} className="px-4 py-2 bg-indigo-600 text-white rounded text-sm hover:bg-indigo-700">Request Service</button>
                </div>
            </div>
        </Modal>
    );
};

const CustomerContractsScreen: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [contracts, setContracts] = useState<CustomerContract[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedContract, setSelectedContract] = useState<CustomerContract | null>(null);

    useEffect(() => {
        if (!user?.customerId) return;
        setLoading(true);
        fetchCustomerContracts(user.customerId)
            .then(data => {
                setContracts(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [user]);
    
    const isActive = (endDate: string) => new Date(endDate) >= new Date();
    
    const handleRequestService = () => {
        // Here you might pass contract info to the new ticket form
        setSelectedContract(null);
        navigate('/portal/tickets/new');
    };

    if (loading) return <div>Loading contracts...</div>;

    return (
        <div>
            <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">
                <DocumentTextIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                My Service Contracts
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {contracts.map(contract => (
                    <div key={contract.id} onClick={() => setSelectedContract(contract)} className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow border-l-4 border-indigo-500 cursor-pointer hover:shadow-lg transition-shadow">
                        <div className="flex justify-between items-start">
                            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">{contract.title}</h2>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${isActive(contract.endDate) ? 'bg-green-100 text-green-800 dark:bg-green-900/50' : 'bg-gray-100 text-gray-800 dark:bg-gray-700'}`}>
                                {isActive(contract.endDate) ? 'Active' : 'Expired'}
                            </span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Contract #{contract.id}</p>
                        
                        <div className="mt-4 pt-4 border-t dark:border-gray-700 space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Coverage:</span>
                                <span className="font-medium text-gray-800 dark:text-gray-200">{contract.coverage}</span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Term:</span>
                                <span className="font-medium text-gray-800 dark:text-gray-200">
                                    {new Date(contract.startDate).toLocaleDateString()} - {new Date(contract.endDate).toLocaleDateString()}
                                </span>
                            </div>
                             <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Monthly Fee:</span>
                                <span className="font-bold text-lg text-indigo-600 dark:text-indigo-400">${contract.monthlyFee.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                ))}
                 {contracts.length === 0 && <p className="col-span-full text-center text-gray-500 py-16">No service contracts found.</p>}
            </div>
            {selectedContract && (
                <ContractDetailModal 
                    contract={selectedContract} 
                    onClose={() => setSelectedContract(null)} 
                    onRequestService={handleRequestService}
                />
            )}
        </div>
    );
};

export default CustomerContractsScreen;
