import AxiosConfig from "./ApiConfig";

export const getOrdersHubData = async (): Promise<any> => {
    const response = await AxiosConfig.get("/OrderHub/orders-hub");
    return response.data;
};
