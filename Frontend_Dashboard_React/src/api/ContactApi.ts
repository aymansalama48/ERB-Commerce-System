import AxiosConfig from "./ApiConfig";

export interface VmContactMessageParams {
    searchTerm?: string;
    isRead?: boolean | string;
    dateFrom?: string;
    dateTo?: string;
    pageNumber?: number;
    pageSize?: number;
}

export const getContactMessages = async (params: VmContactMessageParams): Promise<any> => {
    const response = await AxiosConfig.get("/ContactMessages", { params });
    return response.data;
};

export const getContactStats = async (): Promise<any> => {
    const response = await AxiosConfig.get("/ContactMessages/stats");
    return response.data;
};

export const replyToMessage = async (payload: { messageId: number; replyBody: string }): Promise<any> => {
    const response = await AxiosConfig.post("/ContactMessages/reply", payload);
    return response;
};

export const sendMessage = async (payload: any): Promise<any> => {
    const response = await AxiosConfig.post("/ContactMessages/send", payload);
    return response;
};
