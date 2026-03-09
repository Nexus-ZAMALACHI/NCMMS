
import React, { useMemo } from 'react';
import Modal from './Modal';
import { Machine, WorkOrder, Part, PurchaseOrder, WorkOrderStatus, UserRole } from '../types';
import { Link } from 'react-router-dom';

interface RelationshipMapModalProps {
    asset: Machine;
    allWorkOrders: WorkOrder[];
    allMachines: Machine[];
    allParts: Part[];
    allPurchaseOrders: PurchaseOrder[];
    onClose: () => void;
}

const RelationshipMapModal: React.FC<RelationshipMapModalProps> = ({ asset, allWorkOrders, allMachines, allParts, allPurchaseOrders, onClose }) => {

    const blockingWorkOrder = useMemo(() => {
        return allWorkOrders.find(wo => 
            wo.machineId === asset.id && 
            (wo.status === WorkOrderStatus.IN_PROGRESS || wo.status === WorkOrderStatus.ON_HOLD || wo.status === WorkOrderStatus.OPEN)
        ) || null;
    }, [asset, allWorkOrders]);

    const requiredPart = useMemo(() => {
        if (blockingWorkOrder?.cancellationReason?.toLowerCase().includes('waiting on parts')) {
            // This is a simplification. A real system would link parts directly to the WO.
            // Here, we'll find a part associated with the machine that is out of stock.
            const machinePartIds = allParts.filter(p => p.machineIds?.includes(asset.id)).map(p => p.id);
            const neededPart = allParts.find(p => machinePartIds.includes(p.id) && p.quantityInStock <= p.reorderPoint);
            return neededPart;
        }
        return null;
    }, [blockingWorkOrder, allParts, asset.id]);

    const relatedPurchaseOrder = useMemo(() => {
        if (requiredPart) {
            return allPurchaseOrders.find(po => 
                po.items.some(item => item.partId === requiredPart.id) &&
                (po.status === 'Pending' || po.status === 'Approved' || po.status === 'Shipped')
            );
        }
        return null;
    }, [requiredPart, allPurchaseOrders]);
    
    const dependentWorkOrders = useMemo(() => {
        if (!blockingWorkOrder) return [];
        return allWorkOrders.filter(wo => wo.dependentWorkOrderId === blockingWorkOrder.id);
    }, [blockingWorkOrder, allWorkOrders]);

    const Item: React.FC<{ label: string; value: React.ReactNode; indent?: boolean }> = ({ label, value, indent }) => (
        <div className={`py-2 ${indent ? 'ml-6' : ''}`}>
            <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</dt>
            <dd className="mt-1 text-sm text-gray-800 dark:text-gray-200">{value}</dd>
        </div>
    );
    
    const StatusChip: React.FC<{ status: string }> = ({ status }) => {
        const colors: Record<string, string> = {
            'On Hold': 'bg-yellow-100 text-yellow-800',
            'In Progress': 'bg-blue-100 text-blue-800',
            'Pending': 'bg-gray-100 text-gray-800',
            'Shipped': 'bg-blue-100 text-blue-800',
            'Approved': 'bg-green-100 text-green-800',
        };
        return <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${colors[status] || 'bg-gray-100 text-gray-800'}`}>{status}</span>;
    };

    return (
        <Modal isOpen={true} onClose={onClose} title={`Relationship Map for ${asset.name}`} size="lg">
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                <Item label="Target Asset" value={`${asset.name} (Status: ${asset.status})`} />

                {blockingWorkOrder ? (
                    <div className="pl-4 border-l-2 border-red-500">
                        <Item label="Blocking Work Order" value={<Link to={`/work-orders/${blockingWorkOrder.id}`} className="text-indigo-600 hover:underline">#{blockingWorkOrder.id} - {blockingWorkOrder.title}</Link>} />
                        <Item label="Status" value={<StatusChip status={blockingWorkOrder.status} />} indent/>
                        {blockingWorkOrder.cancellationReason && <Item label="Reason" value={blockingWorkOrder.cancellationReason} indent />}

                        {requiredPart && (
                             <div className="pl-4 border-l-2 border-yellow-500 mt-2">
                                <Item label="Required Part" value={`${requiredPart.name} (${requiredPart.itemCode})`} />
                                <Item label="Stock Status" value={`On Hand: ${requiredPart.quantityInStock} (Reorder at ${requiredPart.reorderPoint})`} indent />
                                
                                {relatedPurchaseOrder && (
                                    <div className="pl-4 border-l-2 border-blue-500 mt-2">
                                        <Item label="Purchase Order" value={`${relatedPurchaseOrder.id}`} />
                                        <Item label="PO Status" value={<StatusChip status={relatedPurchaseOrder.status} />} indent />
                                        {relatedPurchaseOrder.expectedDeliveryDate && <Item label="ETA" value={new Date(relatedPurchaseOrder.expectedDeliveryDate).toLocaleDateString()} indent/>}
                                    </div>
                                )}
                            </div>
                        )}
                        
                        {dependentWorkOrders.length > 0 && (
                            <div className="pl-4 border-l-2 border-purple-500 mt-2">
                                <Item label="Dependent Work Orders" value={`${dependentWorkOrders.length} WO(s) are waiting on this repair.`} />
                                <ul className="list-disc pl-10 text-sm">
                                    {dependentWorkOrders.map(wo => (
                                        <li key={wo.id} className="text-gray-700 dark:text-gray-300">
                                            <Link to={`/work-orders/${wo.id}`} className="text-indigo-600 hover:underline">#{wo.id} - {wo.title}</Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400">No active blocking work order found for this asset.</p>
                )}
            </div>
             <div className="flex justify-end pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
                <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">Close</button>
            </div>
        </Modal>
    );
};

export default RelationshipMapModal;
