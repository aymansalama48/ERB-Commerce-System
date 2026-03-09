import AxiosConfig from "./ApiConfig";

export const getOrders = async (params: URLSearchParams): Promise<any> => {
    const response = await AxiosConfig.get(`/Orders?${params.toString()}`);
    return response.data;
};

export const getOrderDetails = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.get(`/Orders/${id}`);
    return response.data;
};

export const getAvailableDeliveries = async (): Promise<any[]> => {
    const response = await AxiosConfig.get("/Orders/GetAvailableDeliveries");
    return response.data || [];
};

export const shipOrder = async (id: number | string, deliveryManId: string): Promise<any> => {
    const response = await AxiosConfig.put(`/Orders/ShipOrder/${id}`, JSON.stringify(deliveryManId), {
        headers: { 'Content-Type': 'application/json' }
    });
    return response.data;
};

export const updateOrderStatus = async (endpoint: string, customBody: any = null): Promise<any> => {
    const response = await AxiosConfig.put(endpoint, customBody, {
        headers: { 'Content-Type': 'application/json' }
    });
    return response.data;
};

