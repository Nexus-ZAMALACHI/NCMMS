import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { DocumentTextIcon, BookOpenIcon, ArchiveBoxIcon } from '../components/icons';

const SafetyScreen: React.FC = () => {
    const { t } = useLanguage();

    const safetyCards = [
        { title: t('incidentReports'), to: '/safety/incidents', icon: <DocumentTextIcon className="w-8 h-8 text-red-500"/>, description: 'View, create, and manage safety incident reports.' },
        { title: t('safetyProcedures'), to: '/safety/procedures', icon: <BookOpenIcon className="w-8 h-8 text-blue-500"/>, description: 'Access step-by-step safety operating procedures (SOPs).' },
        { title: t('safetyDocuments'), to: '/safety/documents', icon: <ArchiveBoxIcon className="w-8 h-8 text-green-500"/>, description: 'Find Safety Data Sheets (SDS), permits, and policies.' },
    ];


  return (
    <div>
      <h1 className="mb-6 text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">Safety Center</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {safetyCards.map(card => (
            <Link key={card.to} to={card.to} className="block p-6 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-lg transition-shadow duration-200">
                <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                        {card.icon}
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">{card.title}</h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{card.description}</p>
                    </div>
                </div>
            </Link>
        ))}
      </div>
    </div>
  );
};

export default SafetyScreen;