import React from 'react';
import { SafetyProcedure } from '../types';
import Modal from './Modal';
import { useLanguage } from '../context/LanguageContext';
import { ShieldCheckIcon } from './icons';

interface SafetyProcedureDetailProps {
    procedure: SafetyProcedure;
    onClose: () => void;
}

const SafetyProcedureDetail: React.FC<SafetyProcedureDetailProps> = ({ procedure, onClose }) => {
    const { t } = useLanguage();
    return (
        <Modal isOpen={true} onClose={onClose} title={procedure.title} size="lg">
            <div className="space-y-4 text-sm max-h-[70vh] overflow-y-auto pr-2">
                <p className="text-gray-600 dark:text-gray-400">{procedure.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                        <h4 className="font-semibold text-blue-800 dark:text-blue-200">{t('requiredPPE')}</h4>
                        <ul className="list-disc pl-5 mt-1 text-blue-700 dark:text-blue-300">
                            {procedure.requiredPPE.map(item => <li key={item}>{item}</li>)}
                        </ul>
                    </div>
                     <div className={`p-3 rounded-lg ${procedure.lockoutTagoutRequired ? 'bg-red-50 dark:bg-red-900/30' : 'bg-green-50 dark:bg-green-900/30'}`}>
                        <h4 className={`font-semibold ${procedure.lockoutTagoutRequired ? 'text-red-800 dark:text-red-200' : 'text-green-800 dark:text-green-200'}`}>{t('lockoutTagoutRequired')}</h4>
                        <p className={`font-bold ${procedure.lockoutTagoutRequired ? 'text-red-700 dark:text-red-300' : 'text-green-700 dark:text-green-300'}`}>{procedure.lockoutTagoutRequired ? 'YES' : 'NO'}</p>
                    </div>
                </div>

                <div>
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200 mt-4 border-b pb-1 mb-2">Step-by-Step Instructions</h4>
                    <ol className="list-decimal pl-5 space-y-2">
                        {procedure.steps.map((step, index) => (
                            <li key={index} className="text-gray-700 dark:text-gray-300">{step}</li>
                        ))}
                    </ol>
                </div>

            </div>
            <div className="flex justify-end pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
            </div>
        </Modal>
    );
};

export default SafetyProcedureDetail;