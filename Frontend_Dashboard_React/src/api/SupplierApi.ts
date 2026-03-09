import AxiosConfig from "./ApiConfig";

export interface VmSupplierListItem {
    id: number;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    isActive: boolean;
}

export interface VmSupplierParams {
    search?: string;
    pageNumber?: number;
    pageSize?: number;
}

export const getSuppliers = async (params: VmSupplierParams): Promise<any> => {
    const response = await AxiosConfig.get("/Supplier", { params });
    return response.data;
};

export const getSupplierById = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.get(`/Supplier/${id}`);
    return response.data;
};

export const saveSupplier = async (payload: any): Promise<any> => {
    const response = await AxiosConfig.post("/Supplier", payload);
    return response.data;
};

export const deleteSupplier = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.delete(`/Supplier/${id}`);
    return response.data;
};
