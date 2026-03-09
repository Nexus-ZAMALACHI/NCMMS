import React, { useState } from 'react';
import { CloudArrowUpIcon, CheckCircleIcon } from '../components/icons';
import { processBulkImport } from '../services/mockApiService';

type DataType = 'Machines' | 'Parts' | 'Users';

const SAMPLE_TEMPLATES: Record<DataType, string> = {
    Machines: `sapAssetCode,name,location,serialNumber,manufacturer,status\nA00006,New Grinder,Shop Floor C,SN-NEW-001,GrindWell,Operational`,
    Parts: `itemCode,name,description,quantityInStock,reorderPoint,location\nP-006,Filter Element,Standard air filter,50,15,WH-D, Bin 401`,
    Users: `username,name,role,sapResourceCode\nb.builder,Bob Builder,Technician,R005`
};

const DataImportScreen: React.FC = () => {
    const [dataType, setDataType] = useState<DataType>('Machines');
    const [file, setFile] = useState<File | null>(null);
    const [fileContent, setFileContent] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [importResult, setImportResult] = useState<{ success: boolean; message: string } | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setImportResult(null);
            const reader = new FileReader();
            reader.onload = (e) => {
                setFileContent(e.target?.result as string);
            };
            reader.readAsText(selectedFile);
        }
    };
    
    const handleImport = async () => {
        if (!file) return;
        setIsLoading(true);
        setImportResult(null);
        const result = await processBulkImport(dataType, fileContent);
        setImportResult(result);
        setIsLoading(false);
    };
    
    const downloadTemplate = () => {
        const blob = new Blob([SAMPLE_TEMPLATES[dataType]], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.setAttribute('download', `${dataType}_template.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    return (
        <div>
            <h1 className="flex items-center text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200">
                <CloudArrowUpIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                Bulk Data Import
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Import new records for Machines, Parts, or Users from a CSV file.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
                {/* Upload and Configuration */}
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800 space-y-6">
                    <div>
                        <label htmlFor="data-type" className="block text-sm font-medium text-gray-700 dark:text-gray-300">1. Select Data Type</label>
                        <select
                            id="data-type"
                            value={dataType}
                            onChange={(e) => setDataType(e.target.value as DataType)}
                            className="w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        >
                            <option>Machines</option>
                            <option>Parts</option>
                            <option>Users</option>
                        </select>
                    </div>

                    <div>
                         <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">2. Download Template (Optional)</label>
                         <button onClick={downloadTemplate} className="mt-1 text-sm text-indigo-600 dark:text-indigo-400 hover:underline">
                            Download {dataType}_template.csv
                         </button>
                    </div>

                    <div>
                        <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 dark:text-gray-300">3. Upload CSV File</label>
                        <input
                            type="file"
                            id="file-upload"
                            accept=".csv"
                            onChange={handleFileChange}
                            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-900/50 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-900"
                        />
                    </div>
                    
                    {importResult && (
                         <div className={`flex items-center p-4 text-sm rounded-md ${importResult.success ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'}`}>
                            <CheckCircleIcon className="w-5 h-5 mr-3" />
                            {importResult.message}
                        </div>
                    )}

                    <div className="pt-4 border-t dark:border-gray-700">
                        <button
                            onClick={handleImport}
                            disabled={!file || isLoading}
                            className="w-full flex justify-center items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-indigo-400"
                        >
                            {isLoading ? 'Importing...' : 'Import Data'}
                        </button>
                    </div>
                </div>

                {/* Preview */}
                <div className="p-6 bg-white rounded-lg shadow dark:bg-gray-800">
                    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">File Preview</h3>
                    <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-md h-96 overflow-auto">
                        <pre className="text-xs text-gray-600 dark:text-gray-400">
                            {fileContent || 'Upload a file to see a preview.'}
                        </pre>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DataImportScreen;