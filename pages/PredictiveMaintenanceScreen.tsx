
import React, { useState, useEffect } from 'react';
import { fetchMachines, fetchWorkOrders } from '../services/mockApiService';
import { predictFailure } from '../services/geminiService';
import { Machine, WorkOrder, FailurePrediction } from '../types';
import { EyeIcon, WrenchScrewdriverIcon } from '../components/icons';
import { useNavigate } from 'react-router-dom';

const PredictiveMaintenanceScreen: React.FC = () => {
    const [machines, setMachines] = useState<Machine[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
    const [prediction, setPrediction] = useState<FailurePrediction | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isPredicting, setIsPredicting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const loadData = async () => {
            try {
                const [machinesData, workOrdersData] = await Promise.all([
                    fetchMachines(),
                    fetchWorkOrders(),
                ]);
                setMachines(machinesData);
                setWorkOrders(workOrdersData);
            } catch (error) {
                console.error("Failed to load data", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    const handleRunPrediction = async (machine: Machine) => {
        setSelectedMachine(machine);
        setIsPredicting(true);
        setPrediction(null);
        try {
            const assetWorkOrders = workOrders.filter(wo => wo.machineId === machine.id)
                .sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime());
            
            const result = await predictFailure(machine, assetWorkOrders);
            setPrediction(result);
        } catch (error) {
            console.error(error);
            // You could set an error state here to show in the UI
        } finally {
            setIsPredicting(false);
        }
    };

    const handleCreateWorkOrder = () => {
        if (!selectedMachine || !prediction) return;
        
        const initialData = {
            title: `Predictive Maintenance: ${selectedMachine.name}`,
            description: `Risk Level: ${prediction.riskLevel}\nJustification: ${prediction.justification}\n\nSuggested Actions:\n${prediction.suggestedActions.join('\n')}`,
            machineId: selectedMachine.id,
            type: 'Preventive',
            priority: prediction.riskLevel === 'High' ? 'Urgent' : 'High',
        };
        
        navigate('/work-orders/create', { state: { initialData } });
    };

    const riskColorClasses = {
        Low: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        Medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        High: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };

    return (
        <div>
            <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                <EyeIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                Predictive Maintenance
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Use AI to analyze machine history and predict potential failures before they happen.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
                    <h2 className="font-bold text-lg mb-2 text-gray-800 dark:text-gray-200">Select a Machine</h2>
                    <ul className="max-h-[60vh] overflow-y-auto space-y-2">
                        {isLoading ? <p>Loading machines...</p> : machines.map(machine => (
                            <li key={machine.id}>
                                <button 
                                    onClick={() => handleRunPrediction(machine)}
                                    className={`w-full text-left p-3 rounded-md transition-colors ${selectedMachine?.id === machine.id ? 'bg-indigo-100 dark:bg-indigo-900/50' : 'hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}
                                >
                                    <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">{machine.name}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{machine.location}</p>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="md:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
                    {!selectedMachine ? (
                        <div className="flex items-center justify-center h-full text-gray-500">
                            Select a machine on the left to run a prediction.
                        </div>
                    ) : (
                        <div>
                             <div className="flex justify-between items-start mb-4">
                                 <h2 className="font-bold text-lg text-gray-800 dark:text-gray-200">
                                    Analysis for: {selectedMachine.name}
                                </h2>
                                {prediction && prediction.riskLevel !== 'Low' && (
                                    <button 
                                        onClick={handleCreateWorkOrder}
                                        className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
                                    >
                                        <WrenchScrewdriverIcon className="w-4 h-4 mr-2" />
                                        Initiate Overhaul / Repair
                                    </button>
                                )}
                             </div>
                            
                            {/* METER DISPLAY */}
                            <div className="mb-6">
                                <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300">Current Meter Readings</h3>
                                {selectedMachine.meterReadings && selectedMachine.meterReadings.length > 0 ? (
                                    <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
                                        {selectedMachine.meterReadings.map(meter => (
                                            <div key={meter.name} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                                                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{meter.name}</p>
                                                <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{meter.value}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{meter.unit}</p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">No meter readings available for this asset.</p>
                                )}
                            </div>
                             
                            {/* PREDICTION AREA */}
                            <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                                <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-4">AI Prediction Result</h3>
                                {isPredicting ? (
                                     <div className="flex items-center justify-center h-full text-gray-500">
                                        <svg className="w-8 h-8 mr-3 text-indigo-500 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>Analyzing data for {selectedMachine.name}...</span>
                                    </div>
                                ) : prediction ? (
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400">Failure Risk Level</h3>
                                            <p className="mt-1"><span className={`px-3 py-1 text-sm font-bold rounded-full ${riskColorClasses[prediction.riskLevel]}`}>{prediction.riskLevel}</span></p>
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400">AI Justification</h3>
                                            <p className="mt-1 text-gray-700 dark:text-gray-300">{prediction.justification}</p>
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400">Suggested Preventive Actions</h3>
                                            <ul className="mt-1 space-y-1 list-disc pl-5 text-gray-700 dark:text-gray-300">
                                                {prediction.suggestedActions.map((action, index) => (
                                                    <li key={index}>{action}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center text-gray-500">
                                        Prediction data will appear here after analysis.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PredictiveMaintenanceScreen;