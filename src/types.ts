export type Property = {
  id: string;
  name: string;
  address: string;
  startDate: string;
  framingDate: string; // 上棟日 (Used for auto-calculating order deadlines)
  status: 'planning' | 'construction' | 'completed';
  flags: {
    hasAllowableStress: boolean; // 許容応力度計算あり
    insulationType: 'spray'; // 吹付 (Fixed)
    airtightTest: boolean; // 全棟 (Fixed)
    sashType: 'resin'; // 樹脂 (Fixed)
    regionType: 'nonFire'; // 非防火 (Fixed)
    hasSolar: boolean;
    hasBattery: boolean;
  };
  progress: number;
  alertCount: number;
  staff: {
    salesRep: string;
    interiorCoordinator: string;
    supervisor: string;
  };
};

export type Order = {
  id: string;
  propertyId: string;
  category: string;
  name: string;
  isSpecificationFixed: boolean;
  orderDate: string | null;
  deadlineDate: string; // Calculated deadline
  deliveryAnswerDate: string | null;
  isDeliveryAnswered: boolean;
  arrivalDate: string | null;
  isConfirmed: boolean;
  attachmentUrl: string | null;
};

export type ApplicationStatus = 'preparing' | 'outsourcing' | 'internal_check' | 'submitted' | 'pending' | 'approved';

export type Application = {
  id: string;
  propertyId: string;
  designFreezeDate: string;
  outsourcedFirstSubmitDate: string;
  correctionReturnDeadline: string;
  finalDeadline: string;
  submitDate: string | null;
  status: ApplicationStatus;
  correctionCount: number;
  checks: {
    planFinal: boolean;
    windowFinal: boolean;
    envelopeFinal: boolean;
    stairsFinal: boolean;
    voidFinal: boolean;
    equipmentFinal: boolean;
    energyMatch: boolean;
    structureTypeFixed: boolean;
  };
};

export type QualityCheckItem = {
  id: string;
  text: string;
  requiredPhoto: boolean;
  requiredNumber?: boolean;
  unit?: string;
  min?: number;
  max?: number;
  doubleCheck?: boolean;
  lockOnFail?: boolean;
  noteTemplate?: string[];
};

export type QualityCheckResult = {
  id: string;
  propertyId: string;
  stepId: string;
  itemId: string;
  isChecked: boolean;
  photoUrl: string | null;
  value: number | null;
  note: string;
  updatedAt: string;
};

export type QualityCheckProcess = {
  id: string;
  name: string;
  items: QualityCheckItem[];
};

export type SolarBatteryCheck = {
  id: string;
  propertyId: string;
  type: 'solar' | 'battery';
  design: {
    capacity: string;
    count: string;
    position: string;
    shadowInterference: boolean;
  };
  connection: {
    submitDate: string | null;
    approveDate: string | null;
  };
  construction: {
    isFixed: boolean;
    isWaterproofed: boolean;
    isWired: boolean;
    isGrounded: boolean;
  };
  trial: {
    isGenerationConfirmed: boolean;
    isMonitorConfirmed: boolean;
    isEmergencySwitchConfirmed: boolean;
  };
};
