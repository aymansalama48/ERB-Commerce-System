import AxiosConfig from "./ApiConfig";

export const getInventoryHubData = async (): Promise<any> => {
    const response = await AxiosConfig.get("/InventoryHub");
    return response.data;
};

export const getInventoryAlerts = async (type: string, search?: string): Promise<any> => {
    const response = await AxiosConfig.get("/InventoryHub/alerts", {
        params: { type, search }
    });
    return response.data;
};
