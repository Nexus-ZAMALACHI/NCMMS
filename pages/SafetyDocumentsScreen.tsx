import React, { useState, useEffect, useMemo } from 'react';
import { fetchSafetyDocuments } from '../services/mockApiService';
import { SafetyDocument } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { ArchiveBoxIcon } from '../components/icons';

const SafetyDocumentsScreen: React.FC = () => {
    const { t } = useLanguage();
    const [documents, setDocuments] = useState<SafetyDocument[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        const loadData = async () => {
            try {
                const docData = await fetchSafetyDocuments();
                setDocuments(docData);
            } catch (error) {
                console.error("Failed to load safety documents", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const filteredDocuments = useMemo(() => {
        if (!filter) return documents;
        const lowercasedFilter = filter.toLowerCase();
        return documents.filter(d => 
            d.title.toLowerCase().includes(lowercasedFilter) ||
            (d.substanceName && d.substanceName.toLowerCase().includes(lowercasedFilter))
        );
    }, [documents, filter]);

    const handleViewDocument = (doc: SafetyDocument) => {
        // In a real app, this would open the PDF. Here we just alert the mock URL.
        alert(`Simulating opening document: ${doc.fileUrl}`);
    };

    if (loading) return <p className="dark:text-gray-200">Loading safety documents...</p>;

    return (
        <div>
             <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                 <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                    <ArchiveBoxIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400"/>
                    {t('safetyDocuments')}
                </h1>
                 <div className="flex items-center mt-4 sm:mt-0">
                    <input
                        type="text"
                        placeholder="Search by title or substance..."
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 text-sm border rounded-md bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                 </div>
            </div>

            <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                 <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700/50 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Document Title</th>
                            <th scope="col" className="px-6 py-3">Type</th>
                            <th scope="col" className="px-6 py-3">Substance</th>
                            <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDocuments.map(doc => (
                            <tr key={doc.id} className="border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{doc.title}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${doc.documentType === 'SDS' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50' : 'bg-gray-100 text-gray-800 dark:bg-gray-600'}`}>{doc.documentType}</span>
                                </td>
                                <td className="px-6 py-4">{doc.substanceName || 'N/A'}</td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => handleViewDocument(doc)} className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

        </div>
    );
};

export default SafetyDocumentsScreen;