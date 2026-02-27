import { useState, useEffect } from 'react';
import { Property, Order, Application, QualityCheckResult, SolarBatteryCheck } from './types';
import { DEFAULT_ORDER_ITEMS, QUALITY_CHECK_STEPS } from './constants';

const STORAGE_KEY = 'site_manager_data';

type AppData = {
  properties: Property[];
  orders: Order[];
  applications: Application[];
  qualityChecks: QualityCheckResult[];
  solarBatteryChecks: SolarBatteryCheck[];
};

const initialData: AppData = {
  properties: [],
  orders: [],
  applications: [],
  qualityChecks: [],
  solarBatteryChecks: [],
};

export function useStore() {
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialData;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const addProperty = (property: Omit<Property, 'id' | 'progress' | 'alertCount'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newProperty: Property = { ...property, id, progress: 0, alertCount: 0 };
    
    // Generate default orders based on framing date
    const framingDate = new Date(property.framingDate);
    const newOrders: Order[] = DEFAULT_ORDER_ITEMS.map(item => {
      const deadline = new Date(framingDate);
      deadline.setDate(deadline.getDate() - item.leadTime);
      return {
        id: Math.random().toString(36).substr(2, 9),
        propertyId: id,
        category: item.category,
        name: item.name,
        isSpecificationFixed: false,
        orderDate: null,
        deadlineDate: deadline.toISOString().split('T')[0],
        deliveryAnswerDate: null,
        isDeliveryAnswered: false,
        arrivalDate: null,
        isConfirmed: false,
        attachmentUrl: null,
      };
    });

    // Generate default application
    const newApp: Application = {
      id: Math.random().toString(36).substr(2, 9),
      propertyId: id,
      designFreezeDate: new Date(new Date(property.startDate).getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      outsourcedFirstSubmitDate: '',
      correctionReturnDeadline: '',
      finalDeadline: '',
      submitDate: null,
      status: 'preparing',
      correctionCount: 0,
      checks: {
        planFinal: false,
        windowFinal: false,
        envelopeFinal: false,
        stairsFinal: false,
        voidFinal: false,
        equipmentFinal: false,
        energyMatch: false,
        structureTypeFixed: false,
      }
    };

    // Generate solar/battery if needed
    const solarBattery: SolarBatteryCheck[] = [];
    if (property.flags.hasSolar) {
      solarBattery.push({
        id: Math.random().toString(36).substr(2, 9),
        propertyId: id,
        type: 'solar',
        design: { capacity: '', count: '', position: '', shadowInterference: false },
        connection: { submitDate: null, approveDate: null },
        construction: { isFixed: false, isWaterproofed: false, isWired: false, isGrounded: false },
        trial: { isGenerationConfirmed: false, isMonitorConfirmed: false, isEmergencySwitchConfirmed: false }
      });
    }
    if (property.flags.hasBattery) {
      solarBattery.push({
        id: Math.random().toString(36).substr(2, 9),
        propertyId: id,
        type: 'battery',
        design: { capacity: '', count: '', position: '', shadowInterference: false },
        connection: { submitDate: null, approveDate: null },
        construction: { isFixed: false, isWaterproofed: false, isWired: false, isGrounded: false },
        trial: { isGenerationConfirmed: false, isMonitorConfirmed: false, isEmergencySwitchConfirmed: false }
      });
    }

    setData(prev => ({
      ...prev,
      properties: [...prev.properties, newProperty],
      orders: [...prev.orders, ...newOrders],
      applications: [...prev.applications, newApp],
      solarBatteryChecks: [...prev.solarBatteryChecks, ...solarBattery]
    }));
    return id;
  };

  const updateOrder = (orderId: string, updates: Partial<Order>) => {
    setData(prev => ({
      ...prev,
      orders: prev.orders.map(o => o.id === orderId ? { ...o, ...updates } : o)
    }));
  };

  const updateApplication = (appId: string, updates: Partial<Application>) => {
    setData(prev => ({
      ...prev,
      applications: prev.applications.map(a => a.id === appId ? { ...a, ...updates } : a)
    }));
  };

  const updateQualityCheck = (propertyId: string, stepId: string, itemId: string, updates: Partial<QualityCheckResult>) => {
    setData(prev => {
      const existing = prev.qualityChecks.find(q => q.propertyId === propertyId && q.stepId === stepId && q.itemId === itemId);
      if (existing) {
        return {
          ...prev,
          qualityChecks: prev.qualityChecks.map(q => q === existing ? { ...q, ...updates, updatedAt: new Date().toISOString() } : q)
        };
      } else {
        const newItem: QualityCheckResult = {
          id: Math.random().toString(36).substr(2, 9),
          propertyId,
          stepId,
          itemId,
          isChecked: false,
          photoUrl: null,
          value: null,
          note: '',
          updatedAt: new Date().toISOString(),
          ...updates
        };
        return {
          ...prev,
          qualityChecks: [...prev.qualityChecks, newItem]
        };
      }
    });
  };

  const updateSolarBattery = (checkId: string, updates: Partial<SolarBatteryCheck>) => {
    setData(prev => ({
      ...prev,
      solarBatteryChecks: prev.solarBatteryChecks.map(c => c.id === checkId ? { ...c, ...updates } : c)
    }));
  };

  const deleteProperty = (id: string) => {
    setData(prev => ({
      ...prev,
      properties: prev.properties.filter(p => p.id !== id),
      orders: prev.orders.filter(o => o.propertyId !== id),
      applications: prev.applications.filter(a => a.propertyId !== id),
      qualityChecks: prev.qualityChecks.filter(q => q.propertyId !== id),
      solarBatteryChecks: prev.solarBatteryChecks.filter(c => c.propertyId !== id)
    }));
  };

  // Helper to calculate alerts for a property
  const getAlerts = (propertyId: string) => {
    const propertyOrders = data.orders.filter(o => o.propertyId === propertyId);
    const propertyApp = data.applications.find(a => a.propertyId === propertyId);
    
    let alerts = 0;
    const today = new Date().toISOString().split('T')[0];

    // Order alerts: deadline passed and not ordered, or no delivery answer
    propertyOrders.forEach(o => {
      if (o.deadlineDate < today && !o.orderDate) alerts++;
      if (o.orderDate && !o.isDeliveryAnswered) alerts++;
    });

    // App alerts: correction count >= 3
    if (propertyApp && propertyApp.correctionCount >= 3) alerts++;

    return alerts;
  };

  return {
    data,
    addProperty,
    updateOrder,
    updateApplication,
    updateQualityCheck,
    updateSolarBattery,
    deleteProperty,
    getAlerts
  };
}
