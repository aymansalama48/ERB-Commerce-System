import AxiosConfig from "./ApiConfig";

export interface VmPurchaseInvoiceListItem {
    id: number;
    invoiceNumber: string;
    supplierName: string;
    purchaseDate: string;
    totalAmount: number;
}

export interface VmPurchaseInvoiceParams {
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
    supplierId?: number | string;
    fromDate?: string;
    toDate?: string;
}

export const getPurchaseInvoices = async (params: VmPurchaseInvoiceParams): Promise<any> => {
    const response = await AxiosConfig.get("/PurchaseInvoice", { params });
    return response.data;
};

export const getPurchaseInvoiceById = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.get(`/PurchaseInvoice/${id}`);
    return response.data;
};

export const createPurchaseInvoice = async (payload: any): Promise<any> => {
    const response = await AxiosConfig.post("/PurchaseInvoice", payload);
    return response.data;
};

export const deletePurchaseInvoice = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.delete(`/PurchaseInvoice/${id}`);
    return response.data;
};
