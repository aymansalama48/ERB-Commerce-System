import AxiosConfig from "./ApiConfig";

export interface VmBrandParams {
    search?: string;
    isActive?: boolean;
    pageNumber?: number;
    pageSize?: number;
}

export const getBrands = async (params: VmBrandParams): Promise<any> => {
    const response = await AxiosConfig.get("/Brand", { params });
    return response.data;
};

export const getBrandById = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.get(`/Brand/${id}`);
    return response.data;
};

export const saveBrand = async (formData: FormData): Promise<any> => {
    const response = await AxiosConfig.post("/Brand", formData, {
        headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
};

export const deleteBrand = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.delete(`/Brand/${id}`);
    return response.data;
};

export const getSubCategoriesForBrand = async (): Promise<any[]> => {
    const response = await AxiosConfig.get("/Brand/sub-categories");
    return response.data;
};

export const getSubCategoryOptions = async (): Promise<any[]> => {
    const response = await AxiosConfig.get("/Brand/sub-category-options");
    return response.data;
};

export const getBrandManagementData = async (): Promise<any> => {
    const response = await AxiosConfig.get("/BrandManagement");
    return response.data;
};
