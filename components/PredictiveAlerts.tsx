import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Machine, FailurePrediction } from '../types';
import { ExclamationTriangleIcon } from './icons';

interface PredictiveAlertsProps {
    alerts: { machine: Machine; prediction: FailurePrediction }[];
}

const PredictiveAlerts: React.FC<PredictiveAlertsProps> = ({ alerts }) => {
    const navigate = useNavigate();

    if (alerts.length === 0) {
        return null;
    }

    const handleViewAsset = (machine: Machine) => {
        // Navigate to assets page, pass state to pre-filter to the specific machine
        navigate('/assets', { state: { filters: { machineId: machine.id } } });
    };

    return (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 dark:bg-red-900/20 dark:border-red-600 rounded-r-lg">
            <div className="flex">
                <div className="flex-shrink-0">
                    <ExclamationTriangleIcon className="h-5 w-5 text-red-400" aria-hidden="true" />
                </div>
                <div className="ml-3">
                    <h3 className="text-sm font-bold text-red-800 dark:text-red-200">
                        Predictive Maintenance Alerts: High-Risk Assets Detected
                    </h3>
                    <div className="mt-2 text-sm text-red-700 dark:text-red-300">
                        <ul className="space-y-2 list-disc pl-5">
                            {alerts.map(({ machine, prediction }) => (
                                <li key={machine.id}>
                                    <span className="font-semibold">{machine.name}</span>: {prediction.justification}
                                    <button
                                        onClick={() => handleViewAsset(machine)}
                                        className="ml-2 text-red-800 dark:text-red-200 font-bold hover:underline"
                                    >
                                        (View Asset)
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PredictiveAlerts;
