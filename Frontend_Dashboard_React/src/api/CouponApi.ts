import AxiosConfig from "./ApiConfig";

export interface VmCouponParams {
    search?: string;
    isActive?: boolean;
    expiryStatus?: string;
    usageCapacity?: string;
    isSingleUse?: boolean;
    minDisc?: number | string;
    maxDisc?: number | string;
    pageNumber?: number;
    pageSize?: number;
}

export const getCoupons = async (params: VmCouponParams): Promise<any> => {
    const response = await AxiosConfig.get("/DiscountCode", { params });
    return response.data;
};

export const getCouponById = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.get(`/DiscountCode/${id}`);
    return response.data;
};

export const saveCoupon = async (model: any): Promise<any> => {
    const response = await AxiosConfig.post("/DiscountCode", model);
    return response.data;
};

export const deleteCoupon = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.delete(`/DiscountCode/${id}`);
    return response.data;
};

export const getCouponStats = async (): Promise<any> => {
    const response = await AxiosConfig.get("/DiscountCode/stats");
    return response.data;
};
