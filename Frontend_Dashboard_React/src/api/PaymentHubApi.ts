import AxiosConfig from "./ApiConfig";

export interface VmPaymentHubStats {
    totalCollected: number;
    onlinePaid: number;
    cashPaid: number;
    onlinePending: number;
    cashPending: number;
}

export const getPaymentHubStats = async (): Promise<VmPaymentHubStats> => {
    const response = await AxiosConfig.get("/PaymentHub/GetStats");
    return response.data;
};
