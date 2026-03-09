
import React, { useState } from 'react';
import Modal from './Modal';
import { CheckCircleIcon, ChevronDownIcon } from './icons';

interface Step {
    title: string;
    description: string;
    image?: string; // Optional placeholder for image URL
}

interface WalkthroughModalProps {
    title: string;
    steps: Step[];
    onClose: () => void;
}

const WalkthroughModal: React.FC<WalkthroughModalProps> = ({ title, steps, onClose }) => {
    const [currentStep, setCurrentStep] = useState(0);

    const handleNext = () => {
        if (currentStep < steps.length - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            onClose();
        }
    };

    const handlePrev = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const progress = ((currentStep + 1) / steps.length) * 100;

    return (
        <Modal isOpen={true} onClose={onClose} title={`Guide: ${title}`} size="lg">
            <div className="flex flex-col h-[60vh]">
                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mb-6">
                    <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                </div>

                {/* Step Content */}
                <div className="flex-1 overflow-y-auto">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                            Step {currentStep + 1}: {steps[currentStep].title}
                        </h3>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            {currentStep + 1} of {steps.length}
                        </span>
                    </div>
                    
                    <div className="prose prose-sm dark:prose-invert max-w-none mb-6">
                        <p className="text-lg text-gray-700 dark:text-gray-300">{steps[currentStep].description}</p>
                    </div>

                    {/* Visual Aid Placeholder */}
                    <div className="w-full h-48 bg-gray-100 dark:bg-gray-900 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-700">
                        {steps[currentStep].image ? (
                            <img src={steps[currentStep].image} alt="Step Visual" className="max-h-full rounded" />
                        ) : (
                            <div className="text-center text-gray-500">
                                <p className="text-xs uppercase font-bold tracking-wider">Visual Aid</p>
                                <p className="text-sm">Image or Screenshot highlighting action area</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between pt-6 mt-auto border-t dark:border-gray-700">
                    <button
                        onClick={handlePrev}
                        disabled={currentStep === 0}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-700"
                    >
                        Previous
                    </button>
                    <button
                        onClick={handleNext}
                        className="flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
                    >
                        {currentStep === steps.length - 1 ? (
                            <>
                                <CheckCircleIcon className="w-4 h-4 mr-2" /> Finish
                            </>
                        ) : (
                            <>
                                Next <ChevronDownIcon className="w-4 h-4 ml-2 transform -rotate-90" />
                            </>
                        )}
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default WalkthroughModal;
