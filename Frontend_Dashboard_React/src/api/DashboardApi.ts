import AxiosConfig from "./ApiConfig";

export interface VmTopCategory {
    name: string;
    count: number;
    sales: number;
    trend: string;
    color: string;
    icon: string;
}

export interface VmTopBrand {
    name: string;
    products: number;
    sales: number;
    color: string;
    logo: string;
}

export interface VmStatCard {
    totalSales: number;
    salesTrend: string;
    totalOrders: number;
    ordersTrend: string;
    totalProducts: number;
    productsTrend: string;
    totalCustomers: number;
    customersTrend: string;
}

export interface VmRecentOrder {
    id: number;
    orderNumber: string;
    customerName: string;
    createdAt: string; // ISO date string
    totalAmount: number;
    status: number | string; // Assuming enum or string
}

export interface VmDashboardData {
    stats: VmStatCard;
    recentOrders: VmRecentOrder[];
    topCategories: VmTopCategory[];
    topBrands: VmTopBrand[];
}

export const getDashboardData = async (): Promise<VmDashboardData> => {
    const response = await AxiosConfig.get("/Dashboard");
    return response.data;
};
