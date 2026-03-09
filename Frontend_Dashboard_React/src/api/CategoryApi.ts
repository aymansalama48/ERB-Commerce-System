import AxiosConfig from "./ApiConfig";

export interface VmMainCategoryParams {
    search?: string;
    isActive?: boolean;
    pageNumber?: number;
    pageSize?: number;
}

export const getMainCategories = async (params: VmMainCategoryParams): Promise<any> => {
    const response = await AxiosConfig.get("/MainCategory", { params });
    return response.data;
};

export const getMainCategoryById = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.get(`/MainCategory/${id}`);
    return response.data;
};

export const saveMainCategory = async (payload: any): Promise<any> => {
    const response = await AxiosConfig.post("/MainCategory", payload);
    return response.data;
};

export const deleteMainCategory = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.delete(`/MainCategory/${id}`);
    return response.data;
};

export const getCategoriesManagementData = async (): Promise<any> => {
    const response = await AxiosConfig.get("/CategoriesManagement/GetInitialData");
    return response.data;
};

export const saveSubCategory = async (payload: any): Promise<any> => {
    const response = await AxiosConfig.post("/SupCategory", payload);
    return response.data;
};

export const deleteSubCategory = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.delete(`/SupCategory/${id}`);
    return response.data;
};
