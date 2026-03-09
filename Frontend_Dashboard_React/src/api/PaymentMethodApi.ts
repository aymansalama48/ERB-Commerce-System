import AxiosConfig from "./ApiConfig";

export interface VmPaymentMethodTable {
    id: number;
    nameAr: string;
    nameEn: string;
    iconPath?: string | null;
    additionalFees: number;
    providerCode: string;
    isActive: boolean;
}

export interface VmPaymentMethod {
    id: number;
    nameAr: string;
    nameEn: string;
    iconPath?: string | null;
    additionalFees: number;
    providerCode: string;
    isActive: boolean;
    // Audit Fields
    createdAt?: string | null;
    createdBy?: string | null;
    createdById?: string | null;
    lastModifiedAt?: string | null;
    lastModifiedBy?: string | null;
    lastModifiedById?: string | null;
}

export interface VmPaymentMethodRequest {
    id?: number | null;
    nameAr: string;
    nameEn: string;
    imageFile?: File | null;
    additionalFees: number;
    providerCode: string;
}

export interface OperationResult<T> {
    success: boolean;
    data?: T;
    message?: string;
}

const BASE_URL = "/PaymentMethods";

export const getAll = async (onlyActive: boolean = false, search?: string): Promise<VmPaymentMethodTable[]> => {
    const response = await AxiosConfig.get(`${BASE_URL}/GetAll`, {
        params: { onlyActive, search }
    });
    return response.data;
};

export const getById = async (id: number): Promise<VmPaymentMethod> => {
    const response = await AxiosConfig.get(`${BASE_URL}/GetById/${id}`);
    return response.data;
};

export const save = async (model: FormData): Promise<OperationResult<boolean>> => {
    const response = await AxiosConfig.post(`${BASE_URL}/Save`, model, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
    return response.data;
};

export const toggleStatus = async (id: number): Promise<OperationResult<boolean>> => {
    const response = await AxiosConfig.patch(`${BASE_URL}/ToggleStatus/${id}`);
    return response.data;
};
