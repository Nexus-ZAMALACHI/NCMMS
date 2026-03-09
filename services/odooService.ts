
import { v4 as uuidv4 } from 'uuid';
import { Customer, Vendor, Part, UserRole } from '../types';
import * as db from './dbService';

// --- SIMULATED ODOO API DATA ---

const ODOO_PARTNERS = [
    { id: 101, name: 'Azure Interior', is_company: true, email: 'info@azure-interior.com', phone: '(321)-444-9999', street: '250 Executive Park Blvd, Suite 3400', city: 'San Francisco', zip: '94134', country_id: [236, 'United States'] },
    { id: 102, name: 'Gemini Furniture', is_company: true, email: 'info@gemini-furniture.com', phone: '(321)-555-1111', street: '1616 Broadway', city: 'San Francisco', zip: '94134', country_id: [236, 'United States'] },
    { id: 103, name: 'Ready Mat', is_company: false, name_contact: 'Nicole Ford', email: 'nicole.ford@example.com', phone: '(321)-555-2222' },
    { id: 201, name: 'Global Parts Inc. (Odoo)', is_company: true, email: 'odoo-sales@globalparts.com', phone: '555-0101-ext1' } // Vendor
];

const ODOO_PRODUCTS = [
    { id: 301, name: '[FURN_0096] Acoustic Bloc Screens', default_code: 'FURN_0096', standard_price: 260.00, list_price: 290.00, qty_available: 25 },
    { id: 302, name: '[BR-001] Spindle Bearing (Odoo)', default_code: 'BR-001', standard_price: 145.00, list_price: 180.00, qty_available: 12 },
    { id: 303, name: '[SRV_001] Service Contract', default_code: 'SRV_001', standard_price: 50.00, list_price: 75.00, qty_available: 0 },
];


const simulateDelay = <T,>(data: T, delay: number = 800): Promise<T> =>
  new Promise(resolve => setTimeout(() => resolve(JSON.parse(JSON.stringify(data))), delay));

/**
 * Simulates fetching partners (res.partner) from Odoo.
 */
export const fetchPartnersFromOdoo = async () => {
    console.log('Odoo SIM: Fetching res.partner data...');
    return simulateDelay(ODOO_PARTNERS);
};

/**
 * Simulates fetching products (product.template) from Odoo.
 */
export const fetchProductsFromOdoo = async () => {
    console.log('Odoo SIM: Fetching product.template data...');
    return simulateDelay(ODOO_PRODUCTS);
};


/**
 * Syncs Odoo Partners into Customers (if they are companies) and Vendors.
 */
export const syncPartnersFromOdoo = async (): Promise<string> => {
    console.log('Odoo SIM: Starting Partner Synchronization...');
    const odooPartners = await fetchPartnersFromOdoo();
    const [maintProCustomers, maintProVendors] = await Promise.all([
        db.getAll<Customer>('customers'),
        db.getAll<Vendor>('vendors')
    ]);

    const customerMap = new Map(maintProCustomers.map(c => [c.odooId, c]));
    const vendorMap = new Map(maintProVendors.map(v => [v.odooId, v]));

    let customersCreated = 0, customersUpdated = 0;
    let vendorsCreated = 0, vendorsUpdated = 0;

    for (const partner of odooPartners) {
        if (partner.is_company) {
            // It could be a Customer or a Vendor, for this demo we'll sync to both if it exists or create new
            // A more robust solution would check a flag like `customer_rank` or `supplier_rank`
            
            // Sync as Customer
            const existingCustomer = customerMap.get(partner.id);
            if(existingCustomer) {
                if(existingCustomer.name !== partner.name) {
                    await db.update('customers', {...existingCustomer, name: partner.name, contactEmail: partner.email, contactName: partner.name, address: partner.street });
                    customersUpdated++;
                }
            } else {
                 await db.add('customers', {
                    id: uuidv4(),
                    odooId: partner.id,
                    name: partner.name,
                    contactName: partner.name,
                    contactEmail: partner.email || '',
                    address: `${partner.street || ''}, ${partner.city || ''}, ${partner.zip || ''}`
                });
                customersCreated++;
            }
            
            // Sync as Vendor
            const existingVendor = vendorMap.get(partner.id);
            if(existingVendor) {
                 if(existingVendor.name !== partner.name) {
                    await db.update('vendors', {...existingVendor, name: partner.name, email: partner.email || '', phone: partner.phone || '', address: partner.street || '' });
                    vendorsUpdated++;
                }
            } else {
                 await db.add('vendors', {
                    id: uuidv4(),
                    odooId: partner.id,
                    name: partner.name,
                    contactPerson: partner.name,
                    email: partner.email || '',
                    phone: partner.phone || '',
                    address: `${partner.street || ''}, ${partner.city || ''}, ${partner.zip || ''}`
                });
                vendorsCreated++;
            }
        }
    }
    const summary = `Synced Partners: ${customersCreated} customers created, ${customersUpdated} updated. ${vendorsCreated} vendors created, ${vendorsUpdated} updated.`;
    console.log(`Odoo SIM: ${summary}`);
    return summary;
};

/**
 * Syncs Odoo Products into Parts inventory.
 */
export const syncProductsFromOdoo = async (): Promise<string> => {
     console.log('Odoo SIM: Starting Product Synchronization...');
    const odooProducts = await fetchProductsFromOdoo();
    const maintProParts = await db.getAll<Part>('parts');

    const partMapByOdooId = new Map(maintProParts.map(p => [p.odooId, p]));
    const partMapByItemCode = new Map(maintProParts.map(p => [p.itemCode, p]));

    let created = 0, updated = 0;
    
    for (const product of odooProducts) {
        if (!product.default_code || product.default_code.startsWith('SRV_')) continue; // Skip service products
        
        const existingByOdooId = partMapByOdooId.get(product.id);
        const existingByItemCode = partMapByItemCode.get(product.default_code);
        
        if (existingByOdooId) {
            // Update by Odoo ID
            const updatedPart: Part = {
                ...existingByOdooId,
                name: product.name,
                quantityInStock: product.qty_available,
                unitCost: product.standard_price,
                itemCode: product.default_code,
            };
            await db.update('parts', updatedPart);
            updated++;
        } else if (existingByItemCode) {
             // Link existing part by item code to Odoo ID
             const updatedPart: Part = {
                ...existingByItemCode,
                odooId: product.id,
                name: product.name,
                quantityInStock: product.qty_available,
                unitCost: product.standard_price,
            };
            await db.update('parts', updatedPart);
            updated++;
        } else {
            // Create new part
            const newPart: Part = {
                id: uuidv4(),
                odooId: product.id,
                itemCode: product.default_code,
                name: product.name,
                description: product.name,
                quantityInStock: product.qty_available,
                reorderPoint: 10, // default
                location: 'Main Warehouse', // default
                unitCost: product.standard_price,
            };
            await db.add('parts', newPart);
            created++;
        }
    }
    
    const summary = `Synced Products: ${created} created, ${updated} updated/linked.`;
    console.log(`Odoo SIM: ${summary}`);
    return summary;
};
