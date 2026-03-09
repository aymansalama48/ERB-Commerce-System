import AxiosConfig from "./ApiConfig";

export interface VmLookup {
    id: number;
    name: string;
}

export interface VmTaxLookup extends VmLookup {
    percentage: number;
}

export const getMainCategoriesLookup = async (isActive?: boolean): Promise<VmLookup[]> => {
    const response = await AxiosConfig.get("/Lookups/main-categories", {
        params: isActive !== undefined ? { isActive } : {}
    });
    return response.data?.data || response.data || [];
};

export const getSubCategoriesLookup = async (mainCategoryId: number): Promise<VmLookup[]> => {
    const response = await AxiosConfig.get(`/Lookups/sub-categories/${mainCategoryId}`);
    return response.data?.data || response.data || [];
};

export const getBrandsLookup = async (subCategoryId?: number): Promise<VmLookup[]> => {
    const url = subCategoryId ? `/Lookups/brands/${subCategoryId}` : "/Lookups/brands";
    const response = await AxiosConfig.get(url);
    return response.data?.data || response.data || [];
};

export const getTaxesLookup = async (): Promise<VmTaxLookup[]> => {
    const response = await AxiosConfig.get("/Lookups/taxes");
    return response.data?.data || response.data || [];
};

export const getSuppliersLookup = async (search: string = ""): Promise<VmLookup[]> => {
    const response = await AxiosConfig.get("/Lookups/suppliers", {
        params: { search }
    });
    return response.data?.data || response.data || [];
};

export const getShippingMethodsLookup = async (): Promise<VmLookup[]> => {
    const response = await AxiosConfig.get("/Lookups/shipping-methods");
    return response.data?.data || response.data || [];
};

export const getShippingZonesLookup = async (): Promise<VmLookup[]> => {
    const response = await AxiosConfig.get("/Lookups/shipping-zones");
    return response.data?.data || response.data || [];
};
