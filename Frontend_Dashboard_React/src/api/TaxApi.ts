import AxiosConfig from "./ApiConfig";

export interface VmTaxParams {
    searchName?: string;
    isActive?: boolean;
}

export const getTaxes = async (params: VmTaxParams): Promise<any[]> => {
    const response = await AxiosConfig.get("/Tax", { params });
    return response.data;
};

export const getTaxById = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.get(`/Tax/${id}`);
    return response.data;
};

export const saveTax = async (payload: any): Promise<any> => {
    const response = await AxiosConfig.post("/Tax", payload);
    return response.data;
};

export const deleteTax = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.delete(`/Tax/${id}`);
    return response.data;
};
