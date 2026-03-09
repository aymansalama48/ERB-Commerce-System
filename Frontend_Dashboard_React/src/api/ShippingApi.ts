import AxiosConfig from "./ApiConfig";
import * as LookupApi from "./LookupApi";

export interface VmShippingMethod {
    id: number;
    name: string;
    logoUrl?: string | null;
    deliveryTime?: string | null;
    baseCost: number;
    isActive: boolean;
    // Audit Fields
    createdBy: string;
    createdById: string;
    createdAt?: string | null;
    lastModifiedBy?: string | null;
    lastModifiedById?: string | null;
    lastModifiedAt?: string | null;
}

export interface VmLookup {
    id: number;
    name: string;
}

export interface TbShippingMethod {
    id: number;
    name: string;
    logoUrl?: string;
    deliveryTime?: string;
    baseCost: number;
    isActive: boolean;
}

export interface VmShippingZone {
    id: number;
    zoneName: string;
    description?: string | null;
    isActive: boolean;
    connectedAddresses: number;
    connectedRates: number;
    // حقول الرقابة (Audit Fields)
    createdBy: string;
    createdById: string;
    createdAt?: string | null;
    lastModifiedBy?: string | null;
    lastModifiedById?: string | null;
    lastModifiedAt?: string | null;
}

export interface VmShippingZoneTable {
    id: number;
    zoneName: string;
    description?: string | null;
    isActive: boolean;
    connectedAddresses: number;
    connectedRatesCount: number;
}

export interface VmShippingZoneRequest {
    id: number;
    zoneName: string;
    description?: string | null;
    isActive: boolean;
}

export interface VmShippingRate {
    id: number;
    shippingZoneId: number;
    zoneName: string;
    shippingMethodId: number;
    methodName: string;
    rateCost: number;
    freeThreshold?: number | null;
    // حقول الرقابة (Audit Fields)
    createdBy: string;
    createdById: string;
    createdAt?: string | null;
    lastModifiedBy?: string | null;
    lastModifiedById?: string | null;
    lastModifiedAt?: string | null;
}

export interface VmShippingRateTable {
    id: number;
    zoneName: string;
    methodName: string;
    freeThreshold?: number | null;
    baseCost: number;
    rateCost: number;
    totalCost: number;
    shippingZoneId: number;
    shippingMethodId: number;
}

export interface VmShippingRateRequest {
    id: number;
    shippingZoneId: number;
    shippingMethodId: number;
    rateCost: number;
    freeThreshold: number;
}

export interface VmShippingRateRow {
    id: number;
    zoneName: string;
    methodName: string;
    rate: number;
    freeThreshold?: number | null;
}

export interface VmShippingHubDashboard {
    activeMethodsCount: number;
    totalZonesCount: number;
    avgDeliveryTime: string;
    recentShippingRate: VmShippingRateRow[];
}

export interface OperationResult<T> {
    success: boolean;
    data?: T;
    message?: string;
}

// --- 1. طرق الشحن (Shipping Methods) ---
export const getAllMethods = async (search?: string): Promise<VmShippingMethod[]> => {
    const response = await AxiosConfig.get("/ShippingMethods", {
        params: { search }
    });
    return response.data;
};

export const getMethodById = async (id: number): Promise<VmShippingMethod> => {
    const response = await AxiosConfig.get(`/ShippingMethods/${id}`);
    return response.data;
};

export const saveMethod = async (model: FormData): Promise<OperationResult<TbShippingMethod>> => {
    const response = await AxiosConfig.post("/ShippingMethods", model, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
};

export const deleteMethod = async (id: number): Promise<OperationResult<boolean>> => {
    const response = await AxiosConfig.delete(`/ShippingMethods/${id}`);
    return response.data;
};

// --- 2. مناطق الشحن (Shipping Zones) ---
export const getAllZones = async (search?: string): Promise<VmShippingZoneTable[]> => {
    const response = await AxiosConfig.get("/ShippingZones", {
        params: { search }
    });
    return response.data;
};

export const getZoneById = async (id: number): Promise<VmShippingZone> => {
    const response = await AxiosConfig.get(`/ShippingZones/${id}`);
    return response.data;
};

export const saveZone = async (model: VmShippingZoneRequest): Promise<OperationResult<boolean>> => {
    const response = await AxiosConfig.post("/ShippingZones", model);
    return response.data;
};

export const deleteZone = async (id: number): Promise<OperationResult<boolean>> => {
    const response = await AxiosConfig.delete(`/ShippingZones/${id}`);
    return response.data;
};

// --- 3. أسعار الشحن (Shipping Rates) ---
export const getAllRates = async (search?: string): Promise<VmShippingRateTable[]> => {
    const response = await AxiosConfig.get("/ShippingRates", {
        params: { search }
    });
    return response.data;
};

export const getRateById = async (id: number): Promise<VmShippingRate> => {
    const response = await AxiosConfig.get(`/ShippingRates/${id}`);
    return response.data;
};

export const saveRate = async (model: VmShippingRateRequest): Promise<OperationResult<boolean>> => {
    const response = await AxiosConfig.post("/ShippingRates", model);
    return response.data;
};

export const deleteRate = async (id: number): Promise<OperationResult<boolean>> => {
    const response = await AxiosConfig.delete(`/ShippingRates/${id}`);
    return response.data;
};

export const getShippingLookups = async (): Promise<{ methods: VmLookup[], zones: VmLookup[] }> => {
    const [methods, zones] = await Promise.all([
        LookupApi.getShippingMethodsLookup(),
        LookupApi.getShippingZonesLookup()
    ]);
    return {
        methods,
        zones
    };
};

export const getShippingDashboardData = async (): Promise<VmShippingHubDashboard> => {
    const response = await AxiosConfig.get("/ShippingHub/GetDashboardData");
    return response.data;
};
