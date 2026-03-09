
import React, { useState } from 'react';
import { QuestionMarkCircleIcon, LightBulbIcon, AcademicCapIcon, BookOpenIcon, VideoCameraIcon } from '../components/icons';
import WalkthroughModal from '../components/WalkthroughModal';

interface HelpTopic {
    id: string;
    title: string;
    category: string;
    description: string; // Short description for list
    content: string; // Full write-up
    steps?: { title: string; description: string }[]; // Interactive steps
}

const helpTopics: HelpTopic[] = [
    {
        id: 'getting-started',
        title: 'Getting Started with AI MaintPro',
        category: 'Onboarding',
        description: 'Learn the basics of navigation and dashboard overview.',
        content: `
            ### Welcome to AI MaintPro
            
            AI MaintPro is an intelligent maintenance management system designed to streamline your operations.
            
            **Key Areas:**
            1. **Dashboard**: Your central command center showing real-time metrics.
            2. **Maintenance**: Manage Work Orders and PM Schedules.
            3. **Assets**: Track machine health, history, and lifecycle.
            4. **AI Assistant**: Use GenAI tools to draft plans, creating videos, and analyze risks.
            
            **Navigation:**
            Use the sidebar on the left to access all modules. The top bar provides quick access to search, notifications, and your profile.
        `,
        steps: [
            { title: 'Explore the Dashboard', description: 'View Key Performance Indicators (KPIs) like Open Work Orders and Low Stock alerts.' },
            { title: 'Navigate the Sidebar', description: 'Click on "Maintenance" to see work orders, or "Assets" to manage machinery.' },
            { title: 'Check Notifications', description: 'Click the bell icon in the top right to see assigned tasks and alerts.' }
        ]
    },
    {
        id: 'create-work-order',
        title: 'How to Create a Work Order',
        category: 'Maintenance',
        description: 'Step-by-step guide to raising a new maintenance request.',
        content: `
            ### Creating a Work Order
            
            Work orders are the core of the maintenance workflow.
            
            1. Navigate to **Maintenance > Work Orders**.
            2. Click the **"New"** button.
            3. Fill in the **Title** and **Description**.
            4. Select the **Machine** requiring maintenance.
            5. Assign a **Technician** and set a **Due Date**.
            6. Click **"Create Work Order"**.
            
            *Tip: You can also scan an Asset QR code to quickly start a work order for that specific machine.*
        `,
        steps: [
            { title: 'Go to Maintenance', description: 'Click the "Maintenance" link in the sidebar.' },
            { title: 'Click New', description: 'Locate the "New" button at the top right of the screen.' },
            { title: 'Fill Details', description: 'Enter a descriptive Title and select the target Machine.' },
            { title: 'Assign & Save', description: 'Choose a technician and click Create.' }
        ]
    },
    {
        id: 'asset-management',
        title: 'Managing Assets & QR Codes',
        category: 'Assets',
        description: 'Adding machines and generating tracking tags.',
        content: `
            ### Asset Management
            
            Keep your equipment registry up to date to ensure accurate maintenance tracking.
            
            **Adding an Asset:**
            Go to the Assets screen and click "New Asset". Enter details like Serial Number, Manufacturer, and Location.
            
            **QR Codes:**
            Every asset automatically gets a unique QR code.
            1. Open an Asset Detail view.
            2. Click the **QR Code** tab.
            3. Print this code and attach it to the physical machine for quick scanning.
        `,
        steps: [
            { title: 'Access Assets', description: 'Navigate to the Assets module.' },
            { title: 'View Asset Details', description: 'Click on any asset in the list to open its detail view.' },
            { title: 'Generate Tag', description: 'Navigate to the "QR Code" tab within the modal.' }
        ]
    },
    {
        id: 'ai-tools',
        title: 'Using AI Features',
        category: 'Intelligence',
        description: 'Leverage Gemini models for predictions and content.',
        content: `
            ### AI Toolkit
            
            AI MaintPro integrates Google Gemini to assist you.
            
            **Features:**
            - **Predictive Maintenance**: Analyze asset history to predict failures (Assets Screen).
            - **Text Generation**: Auto-generate safety briefings and PM plans (Knowledge Base).
            - **Video Guides**: Create instructional videos using Veo (Creative Studio).
            - **Chat Assistant**: Ask questions in natural language about your data.
            
            *Note: Some video features require a valid API Key.*
        `,
        steps: [
            { title: 'Open Creative Studio', description: 'Go to Intelligence > Creative Studio.' },
            { title: 'Select Tool', description: 'Choose between Image Generation or Video Generation.' },
            { title: 'Enter Prompt', description: 'Describe what you need (e.g., "Video on replacing a seal").' }
        ]
    },
    {
        id: 'inventory-parts',
        title: 'Inventory & Parts',
        category: 'Inventory',
        description: 'Managing spare parts and stock levels.',
        content: `
            ### Inventory Management
            
            Track spare parts to prevent stockouts during critical repairs.
            
            - **Parts List**: View all available spares.
            - **Low Stock**: Items below their 'Reorder Point' are highlighted in red/yellow.
            - **Usage**: When closing a Work Order, log parts used to automatically deduct from inventory.
        `,
        steps: [
            { title: 'View Parts', description: 'Navigate to the Parts Inventory screen.' },
            { title: 'Check Stock', description: 'Filter by "Low Stock" to see items needing reorder.' },
            { title: 'Update Stock', description: 'Open a part to edit quantities manually if needed.' }
        ]
    }
];

const HelpCenterScreen: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [selectedTopic, setSelectedTopic] = useState<HelpTopic | null>(null);
    const [activeWalkthrough, setActiveWalkthrough] = useState<HelpTopic | null>(null);

    const categories = ['All', ...Array.from(new Set(helpTopics.map(t => t.category)))];

    const filteredTopics = helpTopics.filter(topic => {
        const matchesSearch = topic.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              topic.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || topic.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="h-full flex flex-col">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200 flex items-center">
                    <QuestionMarkCircleIcon className="w-8 h-8 mr-3 text-indigo-600" />
                    Help Center & Guidelines
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Documentation, guides, and interactive tours to help you master AI MaintPro.
                </p>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-grow">
                    <input
                        type="text"
                        placeholder="Search help topics..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:ring-2 focus:ring-indigo-500"
                    />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                                selectedCategory === cat
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
                {/* Topic List */}
                <div className="lg:col-span-1 overflow-y-auto pr-2 space-y-3">
                    {filteredTopics.map(topic => (
                        <div
                            key={topic.id}
                            onClick={() => setSelectedTopic(topic)}
                            className={`p-4 rounded-lg border cursor-pointer transition-all ${
                                selectedTopic?.id === topic.id
                                    ? 'bg-indigo-50 border-indigo-500 dark:bg-indigo-900/20 dark:border-indigo-500'
                                    : 'bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-700 hover:border-indigo-300'
                            }`}
                        >
                            <div className="flex justify-between items-start">
                                <h3 className={`font-semibold ${selectedTopic?.id === topic.id ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-800 dark:text-gray-200'}`}>
                                    {topic.title}
                                </h3>
                                {/* FIX: Wrap icon in a span with a title attribute to provide a tooltip without passing an invalid prop. */}
                                {topic.steps && <span title="Interactive Guide Available"><LightBulbIcon className="w-4 h-4 text-yellow-500 flex-shrink-0" /></span>}
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                                {topic.description}
                            </p>
                            <span className="inline-block mt-2 px-2 py-0.5 text-xs rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                                {topic.category}
                            </span>
                        </div>
                    ))}
                    {filteredTopics.length === 0 && (
                        <div className="text-center py-8 text-gray-500">No topics found.</div>
                    )}
                </div>

                {/* Detail View */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm border dark:border-gray-700 flex flex-col h-full overflow-hidden">
                    {selectedTopic ? (
                        <div className="flex flex-col h-full">
                            <div className="p-6 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedTopic.title}</h2>
                                        <span className="text-sm text-indigo-600 dark:text-indigo-400 font-medium mt-1 block">{selectedTopic.category}</span>
                                    </div>
                                    {selectedTopic.steps && (
                                        <button
                                            onClick={() => setActiveWalkthrough(selectedTopic)}
                                            className="flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-md shadow-sm transition-colors"
                                        >
                                            <VideoCameraIcon className="w-4 h-4 mr-2" />
                                            Start Interactive Tour
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="p-6 overflow-y-auto flex-1 prose prose-indigo dark:prose-invert max-w-none">
                                <div className="whitespace-pre-wrap font-sans">
                                    {selectedTopic.content.split('\n').map((line, i) => {
                                        // Basic markdown simulation for the demo
                                        if (line.trim().startsWith('###')) return <h3 key={i} className="text-xl font-bold mt-4 mb-2">{line.replace('###', '')}</h3>;
                                        if (line.trim().startsWith('**')) return <strong key={i} className="block mt-2">{line.replace(/\*\*/g, '')}</strong>;
                                        if (line.trim().startsWith('-')) return <li key={i} className="ml-4">{line.replace('-', '')}</li>;
                                        if (line.trim().match(/^\d\./)) return <div key={i} className="ml-4 mb-1">{line}</div>;
                                        return <p key={i} className="mb-2">{line}</p>;
                                    })}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500">
                            <BookOpenIcon className="w-16 h-16 mb-4 opacity-50" />
                            <p className="text-lg">Select a topic to view guidelines</p>
                        </div>
                    )}
                </div>
            </div>

            {activeWalkthrough && activeWalkthrough.steps && (
                <WalkthroughModal 
                    title={activeWalkthrough.title}
                    steps={activeWalkthrough.steps}
                    onClose={() => setActiveWalkthrough(null)}
                />
            )}
        </div>
    );
};

export default HelpCenterScreen;
