
import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { AppSettings, WorkOrderPriority } from '../types';

const SETTINGS_STORAGE_KEY = 'aiMaintProSettings';

const defaultSettings: AppSettings = {
    appearance: {
        theme: 'dark',
        fontFamily: 'Inter',
        fontSize: 12, // Updated default to 12px
    },
    modules: {
        purchasing: true,
        safety: true,
        predictiveMaintenance: true,
        budgets: true,
    },
    workflows: {
        approvalRequired: false,
        approvalThreshold: 5000,
    },
    sapMapping: {
        assetMasterData: {
            sapAssetCode: 'OINS.internalSerialNum',
            name: 'OINS.itemCode',
            serialNumber: 'OINS.manufacturerSerialNum',
            manufacturer: 'OINS.manufacturer',
            location: 'OINS.location',
        },
        itemMasterData: {
            itemCode: 'OITM.ItemCode',
            name: 'OITM.ItemName',
            quantityInStock: 'OITW.OnHand',
            reorderPoint: 'OITM.MinLevel',
            location: 'OBIN.BinCode',
            unitCost: 'OITM.AvgPrice'
        },
        bpMasterData: {
            sapBpCode: 'OCRD.CardCode',
            name: 'OCRD.CardName',
            contactPerson: 'OCPR.Name',
            email: 'OCRD.E_Mail',
            phone: 'OCRD.Phone1',
        },
        resourceMasterData: {
            sapResourceCode: 'ORSC.resCode',
            name: 'ORSC.resName',
            role: 'ORSC.role',
        },
        serviceCalls: {
            workOrderId: 'OSCL.serviceCallID',
            title: 'OSCL.subject',
            assetId: 'OSCL.internalSerialNum',
            status: 'OSCL.status',
            priority: 'OSCL.priority',
            creationDate: 'OSCL.createDate',
            technicianId: 'OSCL.technicianCode',
        },
        warehouses: {
            sapWhsCode: 'OWHS.WhsCode',
            name: 'OWHS.WhsName',
        },
        costCenters: {
            sapPrcCode: 'OPRC.PrcCode',
            name: 'OPRC.PrcName',
        },
    },
    notifications: {
        newWorkOrder: true,
        statusChange: true,
        lowStock: false,
    },
};


interface SettingsContextType {
  settings: AppSettings;
  setSettings: (settings: AppSettings) => void;
  updateSettings: (key: keyof AppSettings, value: any) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [settings, setSettings] = useState<AppSettings>(() => {
        try {
            const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
            return saved ? JSON.parse(saved) : defaultSettings;
        } catch (error) {
            console.error("Failed to parse settings from localStorage", error);
            return defaultSettings;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
        } catch (error) {
            console.error("Failed to save settings to localStorage", error);
        }
    }, [settings]);

    const updateSettings = (key: keyof AppSettings, value: any) => {
        setSettings(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                ...value
            }
        }));
    };

    return (
        <SettingsContext.Provider value={{ settings, setSettings, updateSettings }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = (): SettingsContextType => {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};
