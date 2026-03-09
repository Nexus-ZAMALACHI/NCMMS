
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { 
    RentalContract, 
    RentalEquipment, 
    WorkOrder, 
    CostCenter, 
    RentalEquipmentStatus,
    RentalContractStatus,
    RentalChecklist
} from '../../types';
import { 
    fetchRentalEquipment, 
    fetchWorkOrders, 
    fetchCostCenters, 
    createRentalContract 
} from '../../services/mockApiService';
import { ClipboardDocumentCheckIcon } from '../../components/icons';

type Tab = 'details' | 'billing' | 'logistics' | 'preRental' | 'postRental' | 'notes';

const RentalContractFormPage: React.FC = () => {
    const navigate = useNavigate();
    const { contractId } = useParams<{ contractId?: string }>();
    const location = useLocation();
    const preselectedEquipmentId = location.state?.preselectedEquipmentId;
    const isEditing = !!contractId;

    // Data fetching states
    const [allEquipment, setAllEquipment] = useState<RentalEquipment[]>([]);
    const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
    const [loading, setLoading] = useState(true);

    // Form state
    const [formData, setFormData] = useState<Partial<RentalContract>>({
        status: RentalContractStatus.DRAFT,
        rentedOutDate: new Date().toISOString().split('T')[0],
        rentedOutTime: '09:00',
        expectedReturnDate: '',
        expectedReturnTime: '17:00',
        billingCycle: 'On Return',
        deliveryMethod: 'Customer Pickup',
        taxRate: 0,
        discount: 0,
        preRentalChecklist: {
            visualInspection: false, fluidLevels: false, tiresOrTracks: false, 
            safetyFeatures: false, attachments: false, notes: '', reading: 0
        },
        postRentalChecklist: {
            visualInspection: false, fluidLevels: false, tiresOrTracks: false, 
            safetyFeatures: false, attachments: false, notes: '', reading: 0
        }
    });
    const [activeTab, setActiveTab] = useState<Tab>('details');

    useEffect(() => {
        const loadDependencies = async () => {
            setLoading(true);
            try {
                const [eqData, woData, ccData] = await Promise.all([
                    fetchRentalEquipment(),
                    fetchWorkOrders(),
                    fetchCostCenters(),
                ]);
                setAllEquipment(eqData);
                setWorkOrders(woData);
                setCostCenters(ccData);
                if (preselectedEquipmentId) {
                    setFormData(prev => ({ ...prev, equipmentId: preselectedEquipmentId }));
                }
            } catch (error) {
                console.error("Failed to load dependencies for contract form", error);
            } finally {
                setLoading(false);
            }
        };
        loadDependencies();
    }, [preselectedEquipmentId]);
    
    useEffect(() => {
        const selected = allEquipment.find(e => e.id === formData.equipmentId);
        if (selected) {
            setFormData(prev => ({
                ...prev,
                hourlyRate: selected.hourlyRate,
                dailyRate: selected.dailyRate,
                weeklyRate: selected.weeklyRate || selected.dailyRate * 5,
                monthlyRate: selected.monthlyRate || selected.dailyRate * 20,
            }));
        }
    }, [formData.equipmentId, allEquipment]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleChecklistChange = (list: 'preRentalChecklist' | 'postRentalChecklist', field: keyof RentalChecklist, value: any) => {
        setFormData(prev => ({
            ...prev,
            [list]: {
                ...prev[list],
                [field]: value
            }
        }));
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        // Validation logic here...
        if (!formData.equipmentId || !formData.customerName) {
            alert('Equipment and Customer are required.');
            return;
        }
        await createRentalContract(formData as Omit<RentalContract, 'id'>);
        navigate('/rental/contracts');
    };

    const inputClasses = "w-full p-2 mt-1 border rounded bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm";
    const tabClasses = (tab: Tab) => `py-2 px-4 font-medium text-sm rounded-t-lg transition-colors ${activeTab === tab ? 'bg-white dark:bg-gray-800 border-b-0 border-gray-200 dark:border-gray-700' : 'bg-gray-100 dark:bg-gray-900 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'}`;

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <div>
                    <button onClick={() => navigate(-1)} className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">← Back to Contracts</button>
                    <h1 className="text-xl lg:text-2xl font-bold text-gray-800 dark:text-gray-200 flex items-center mt-1">
                        <ClipboardDocumentCheckIcon className="w-7 h-7 mr-3 text-gray-500 dark:text-gray-400" />
                        {isEditing ? `Edit Contract #${contractId}` : 'New Rental Contract'}
                    </h1>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => navigate('/rental/contracts')} className="px-4 py-2 text-sm bg-gray-200 dark:bg-gray-700 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600">Cancel</button>
                    <button onClick={handleSubmit} className="px-6 py-2 text-sm text-white bg-indigo-600 rounded-md hover:bg-indigo-700">Save Contract</button>
                </div>
            </div>

            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="flex space-x-2">
                    <button onClick={() => setActiveTab('details')} className={tabClasses('details')}>Details</button>
                    <button onClick={() => setActiveTab('billing')} className={tabClasses('billing')}>Billing</button>
                    <button onClick={() => setActiveTab('logistics')} className={tabClasses('logistics')}>Logistics</button>
                    <button onClick={() => setActiveTab('preRental')} className={tabClasses('preRental')}>Pre-Rental</button>
                    <button onClick={() => setActiveTab('postRental')} className={tabClasses('postRental')}>Post-Rental</button>
                    <button onClick={() => setActiveTab('notes')} className={tabClasses('notes')}>Notes & Terms</button>
                </nav>
            </div>
            
            <div className="bg-white dark:bg-gray-800 p-6 rounded-b-lg shadow-md">
                {activeTab === 'details' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium">Equipment</label>
                            <select name="equipmentId" value={formData.equipmentId} onChange={handleChange} required className={inputClasses}>
                                {!formData.equipmentId && <option>Select equipment...</option>}
                                {allEquipment.map(e => 
                                    <option key={e.id} value={e.id} disabled={e.status !== RentalEquipmentStatus.AVAILABLE && e.id !== preselectedEquipmentId}>
                                        {e.name} ({e.status})
                                    </option>
                                )}
                            </select>
                        </div>
                        <div className="md:col-span-2"><label className="block text-sm font-medium">Customer / Project Name</label><input type="text" name="customerName" value={formData.customerName} onChange={handleChange} required className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Start Date</label><input type="date" name="rentedOutDate" value={formData.rentedOutDate} onChange={handleChange} required className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Start Time</label><input type="time" name="rentedOutTime" value={formData.rentedOutTime} onChange={handleChange} required className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Expected Return Date</label><input type="date" name="expectedReturnDate" value={formData.expectedReturnDate} onChange={handleChange} required className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Expected Return Time</label><input type="time" name="expectedReturnTime" value={formData.expectedReturnTime} onChange={handleChange} required className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Link to Work Order</label><select name="workOrderId" value={formData.workOrderId} onChange={handleChange} className={inputClasses}><option value="">None</option>{workOrders.map(wo=><option key={wo.id} value={wo.id}>#{wo.id} - {wo.title}</option>)}</select></div>
                        <div><label className="block text-sm font-medium">Cost Center</label><select name="costCenterId" value={formData.costCenterId} onChange={handleChange} className={inputClasses}><option value="">None</option>{costCenters.map(cc=><option key={cc.id} value={cc.id}>{cc.name}</option>)}</select></div>
                    </div>
                )}
                 {activeTab === 'billing' && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div><label className="block text-sm font-medium">Billing Cycle</label><select name="billingCycle" value={formData.billingCycle} onChange={handleChange} className={inputClasses}><option>On Return</option><option>Daily</option><option>Weekly</option><option>Monthly</option></select></div>
                        <div className="md:col-span-3"><label className="block text-sm font-medium">Purchase Order #</label><input type="text" name="poNumber" value={formData.poNumber} onChange={handleChange} className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Hourly Rate</label><input type="number" name="hourlyRate" value={formData.hourlyRate || ''} onChange={handleChange} className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Daily Rate</label><input type="number" name="dailyRate" value={formData.dailyRate || ''} onChange={handleChange} className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Weekly Rate</label><input type="number" name="weeklyRate" value={formData.weeklyRate || ''} onChange={handleChange} className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Monthly Rate</label><input type="number" name="monthlyRate" value={formData.monthlyRate || ''} onChange={handleChange} className={inputClasses} /></div>
                        <div className="md:col-span-2"><label className="block text-sm font-medium">Insurance Provider</label><input type="text" name="insuranceProvider" value={formData.insuranceProvider} onChange={handleChange} className={inputClasses} /></div>
                        <div className="md:col-span-2"><label className="block text-sm font-medium">Policy Number</label><input type="text" name="policyNumber" value={formData.policyNumber} onChange={handleChange} className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Discount (%)</label><input type="number" name="discount" value={formData.discount || ''} onChange={handleChange} className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Tax Rate (%)</label><input type="number" name="taxRate" value={formData.taxRate || ''} onChange={handleChange} className={inputClasses} /></div>
                    </div>
                )}
                {activeTab === 'logistics' && (
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div><label className="block text-sm font-medium">Delivery Method</label><select name="deliveryMethod" value={formData.deliveryMethod} onChange={handleChange} className={inputClasses}><option>Customer Pickup</option><option>Delivery</option></select></div>
                        <div className="md:col-span-2"><label className="block text-sm font-medium">Delivery Address</label><textarea name="deliveryAddress" value={formData.deliveryAddress} onChange={handleChange} rows={3} className={inputClasses}></textarea></div>
                        <div><label className="block text-sm font-medium">Contact Person</label><input type="text" name="contactPerson" value={formData.contactPerson} onChange={handleChange} className={inputClasses} /></div>
                        <div><label className="block text-sm font-medium">Contact Phone</label><input type="tel" name="contactPhone" value={formData.contactPhone} onChange={handleChange} className={inputClasses} /></div>
                    </div>
                )}
                {activeTab === 'preRental' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="space-y-3">
                            <h4 className="font-semibold">Checklist</h4>
                            <label className="flex items-center"><input type="checkbox" checked={formData.preRentalChecklist?.visualInspection} onChange={e => handleChecklistChange('preRentalChecklist', 'visualInspection', e.target.checked)} className="h-4 w-4 rounded mr-2"/>Visual Inspection OK</label>
                            <label className="flex items-center"><input type="checkbox" checked={formData.preRentalChecklist?.fluidLevels} onChange={e => handleChecklistChange('preRentalChecklist', 'fluidLevels', e.target.checked)} className="h-4 w-4 rounded mr-2"/>Fluid Levels OK</label>
                            <label className="flex items-center"><input type="checkbox" checked={formData.preRentalChecklist?.tiresOrTracks} onChange={e => handleChecklistChange('preRentalChecklist', 'tiresOrTracks', e.target.checked)} className="h-4 w-4 rounded mr-2"/>Tires / Tracks OK</label>
                            <label className="flex items-center"><input type="checkbox" checked={formData.preRentalChecklist?.safetyFeatures} onChange={e => handleChecklistChange('preRentalChecklist', 'safetyFeatures', e.target.checked)} className="h-4 w-4 rounded mr-2"/>Safety Features OK</label>
                            <label className="flex items-center"><input type="checkbox" checked={formData.preRentalChecklist?.attachments} onChange={e => handleChecklistChange('preRentalChecklist', 'attachments', e.target.checked)} className="h-4 w-4 rounded mr-2"/>Attachments OK</label>
                        </div>
                        <div className="space-y-4">
                            <div><label className="block text-sm font-medium">Odometer / Hours Reading</label><input type="number" value={formData.preRentalChecklist?.reading || ''} onChange={e => handleChecklistChange('preRentalChecklist', 'reading', e.target.value)} className={inputClasses} /></div>
                            <div><label className="block text-sm font-medium">Notes</label><textarea value={formData.preRentalChecklist?.notes} onChange={e => handleChecklistChange('preRentalChecklist', 'notes', e.target.value)} rows={4} className={inputClasses}></textarea></div>
                        </div>
                    </div>
                )}
                {activeTab === 'notes' && (
                     <div className="space-y-4">
                        <div><label className="block text-sm font-medium">Special Instructions / Notes</label><textarea name="notes" value={formData.notes} onChange={handleChange} rows={5} className={inputClasses}></textarea></div>
                        <div><label className="block text-sm font-medium">Terms & Conditions</label><textarea name="termsAndConditions" value={formData.termsAndConditions} onChange={handleChange} rows={8} className={inputClasses}></textarea></div>
                    </div>
                )}
                 {(activeTab === 'postRental') && <div className="text-center text-gray-500 p-8">This section can be filled out upon equipment return.</div>}
            </div>
        </div>
    );
};

export default RentalContractFormPage;
