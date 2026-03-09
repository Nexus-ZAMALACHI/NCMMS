
import React, { useMemo } from 'react';
import { RentalEquipment, RentalEquipmentStatus, Machine, WorkOrder, WorkOrderStatus } from '../types';
import Modal from './Modal';
import { Link } from 'react-router-dom';

interface RentalEquipmentDetailProps {
    equipment: RentalEquipment;
    machines: Machine[];
    workOrders: WorkOrder[];
    onClose: () => void;
    onCreateContract: () => void;
}

const RentalEquipmentDetail: React.FC<RentalEquipmentDetailProps> = ({ equipment, machines, workOrders, onClose, onCreateContract }) => {

    const maintenanceWO = useMemo(() => {
        if (equipment.status !== RentalEquipmentStatus.UNDER_MAINTENANCE || !equipment.linkedAssetId) {
            return null;
        }
        return workOrders.find(wo => 
            wo.machineId === equipment.linkedAssetId &&
            (wo.status === WorkOrderStatus.IN_PROGRESS || wo.status === WorkOrderStatus.OPEN || wo.status === WorkOrderStatus.ON_HOLD)
        );
    }, [equipment, workOrders]);

    const statusColors: { [key in RentalEquipmentStatus]: string } = {
        [RentalEquipmentStatus.AVAILABLE]: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        [RentalEquipmentStatus.RENTED]: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        [RentalEquipmentStatus.UNDER_MAINTENANCE]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        [RentalEquipmentStatus.OUT_OF_SERVICE]: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };

    return (
        <Modal isOpen={true} onClose={onClose} title={`Equipment: ${equipment.name}`} size="lg">
            <div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-3">
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Category</dt>
                            <dd className="mt-1 text-sm text-gray-900 dark:text-gray-100">{equipment.category}</dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Serial Number</dt>
                            <dd className="mt-1 text-sm text-gray-900 dark:text-gray-100 font-mono">{equipment.serialNumber}</dd>
                        </div>
                        <div className="sm:col-span-1">
                             <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Status</dt>
                            <dd className="mt-1 text-sm">
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[equipment.status]}`}>
                                    {equipment.status}
                                </span>
                            </dd>
                        </div>
                         <div className="sm:col-span-3 grid grid-cols-2 gap-4">
                             <div>
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Hourly Rate</dt>
                                <dd className="mt-1 text-lg font-semibold text-gray-900 dark:text-gray-100">${equipment.hourlyRate.toFixed(2)}</dd>
                            </div>
                             <div>
                                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Daily Rate</dt>
                                <dd className="mt-1 text-lg font-semibold text-gray-900 dark:text-gray-100">${equipment.dailyRate.toFixed(2)}</dd>
                            </div>
                         </div>
                    </dl>
                </div>
                 <div className="mt-6">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200">Maintenance Status</h4>
                     {maintenanceWO ? (
                        <div className="mt-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400">
                             <p className="text-sm text-yellow-800 dark:text-yellow-200">This equipment is currently under maintenance.</p>
                             <Link to={`/work-orders/${maintenanceWO.id}`} onClick={onClose} className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                                View Work Order #{maintenanceWO.id}: {maintenanceWO.title}
                            </Link>
                        </div>
                    ) : equipment.status === RentalEquipmentStatus.AVAILABLE || equipment.status === RentalEquipmentStatus.RENTED ? (
                        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">No active maintenance orders found for this equipment.</p>
                    ) : (
                         <p className="mt-2 text-sm text-yellow-700 dark:text-yellow-300">This equipment is under maintenance, but no linked work order was found.</p>
                    )}
                </div>
                 <div className="mt-6">
                    <h4 className="font-semibold text-gray-800 dark:text-gray-200">Rental History</h4>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Rental history will be displayed here.
                    </p>
                </div>

            </div>
             <div className="flex justify-between items-center pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                <button 
                    type="button" 
                    onClick={onCreateContract}
                    disabled={equipment.status !== RentalEquipmentStatus.AVAILABLE}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                >
                    Create Rental Contract
                </button>
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
            </div>
        </Modal>
    );
};

export default RentalEquipmentDetail;
