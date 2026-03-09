import React, { useState, useEffect } from 'react';
import { fetchBudgets } from '../services/mockApiService';
import { Budget } from '../types';
import { BanknotesIcon } from '../components/icons';

const BudgetCard: React.FC<{ budget: Budget }> = ({ budget }) => {
    const spentPercentage = (budget.spentAmount / budget.totalAmount) * 100;
    const remainingAmount = budget.totalAmount - budget.spentAmount;

    let progressBarColor = 'bg-green-500';
    if (spentPercentage > 75) progressBarColor = 'bg-yellow-500';
    if (spentPercentage > 95) progressBarColor = 'bg-red-500';

    return (
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">{budget.name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">{budget.period} ({new Date(budget.startDate).toLocaleDateString()} - {new Date(budget.endDate).toLocaleDateString()})</p>
            
            <div className="mt-4">
                <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                    <div 
                        className={`h-2.5 rounded-full ${progressBarColor}`}
                        style={{ width: `${Math.min(spentPercentage, 100)}%` }}
                    ></div>
                </div>
                <div className="flex justify-between mt-2 text-sm text-gray-600 dark:text-gray-300">
                    <span>Spent: ${budget.spentAmount.toLocaleString()}</span>
                    <span>Total: ${budget.totalAmount.toLocaleString()}</span>
                </div>
                 <div className="mt-4 text-center">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Remaining</p>
                    <p className={`text-2xl font-bold ${remainingAmount < 0 ? 'text-red-500' : 'text-gray-800 dark:text-gray-100'}`}>
                        ${remainingAmount.toLocaleString()}
                    </p>
                </div>
            </div>
        </div>
    );
};


const BudgetsScreen: React.FC = () => {
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadBudgets = async () => {
            try {
                const data = await fetchBudgets();
                setBudgets(data);
            } catch (error) {
                console.error("Failed to load budgets", error);
            } finally {
                setLoading(false);
            }
        };
        loadBudgets();
    }, []);

    if (loading) return <p className="dark:text-gray-200">Loading budgets...</p>;

    return (
        <div>
            <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">
                <BanknotesIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                Maintenance Budgets
            </h1>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {budgets.map(budget => (
                    <BudgetCard key={budget.id} budget={budget} />
                ))}
                 {budgets.length === 0 && <p>No budgets have been set up.</p>}
            </div>
        </div>
    );
};

export default BudgetsScreen;