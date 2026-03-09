import api from "./ApiConfig";

export const PaymentStatus = {
    Unpaid: 0,
    Paid: 1,
    Failed: 2,
    Refunded: 3
} as const;

export type PaymentStatus = typeof PaymentStatus[keyof typeof PaymentStatus];

export interface VmPaymentTransaction {
    id: number;
    invoiceNumber: string;
    customerName: string;
    amount: number;
    paymentMethod: string;
    currency: string;
    gatewayTransactionId?: string;
    providerCode?: string;
    status: PaymentStatus;
    createdAt: string;
}

export interface PagedResult<T> {
    data: T[];
    totalCount: number;
    pageNumber: number;
    pageSize: number;
}

/**
 * جلب كافة المعاملات المالية مع دعم الفلترة والتقسيم
 */
export const getPaymentTransactions = async (params: URLSearchParams) => {
    const response = await api.get<PagedResult<VmPaymentTransaction>>(`/PaymentTransactions/GetAll?${params.toString()}`);
    return response.data;
};

/**
 * جلب تفاصيل معاملة مالية محددة عن طريق الـ ID
 */
export const getPaymentTransactionById = async (id: number) => {
    const response = await api.get<VmPaymentTransaction>(`/PaymentTransactions/${id}`);
    return response.data;
};

/**
 * جلب كافة الحركات المالية الخاصة بطلب (Order) معين
 */
export const getOrderTransactions = async (orderId: number) => {
    const response = await api.get<VmPaymentTransaction[]>(`/PaymentTransactions/OrderTransactions/${orderId}`);
    return response.data;
};
