import AxiosConfig from "./ApiConfig";

export interface VmProductListItem {
    id: number;
    nameAR: string;
    sku?: string;
    mainImageUrl?: string;
    mainCategoryName?: string;
    brandName?: string;
    isActive: boolean;
    totalStock: number;
    minPrice: number;
}

export interface VmPagedResult<T> {
    data: T[];
    totalCount: number;
    totalPages: number;
    pageNumber: number;
    pageSize: number;
}

export interface VmProductParams {
    PageNumber?: number;
    PageSize?: number;
    SortBy?: string;
    Name?: string;
    SKU?: string;
    MainCategoryId?: string | number;
    SubCategoryId?: string | number;
    BrandId?: string | number;
    IsActive?: boolean;
    MinPrice?: string | number;
    MaxPrice?: string | number;
    StartDate?: string;
    EndDate?: string;
    StockStatus?: string;
}


// ... الواجهات (Interfaces) تبقى كما هي بدون تغيير ...

export const getProducts = async (params: VmProductParams): Promise<VmPagedResult<VmProductListItem>> => {
    const response = await AxiosConfig.get("/Product", { params });
    return response.data;
};

export const getProductById = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.get(`/Product/${id}`);
    return response.data;
};

export const createProduct = async (formData: FormData): Promise<any> => {
    const response = await AxiosConfig.post("/Product", formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
};

// --- Edit Product Sections (تم تعديل الروابط لتطابق الـ Backend) ---

export const updateProductInfo = async (id: number | string, payload: any): Promise<any> => {
    // التعديل: الميثود في الـ Backend اسمها UpdateBasicInfo/{id}
    const response = await AxiosConfig.put(`/Product/UpdateBasicInfo/${id}`, payload);
    return response.data;
};

export const updateProductCategory = async (id: number | string, payload: any): Promise<any> => {
    // التعديل: الميثود في الـ Backend اسمها UpdateCategory/{id}
    const response = await AxiosConfig.put(`/Product/UpdateCategory/${id}`, payload);
    return response.data;
};

export const replaceMainImage = async (id: number | string, formData: FormData): Promise<any> => {
    // التعديل: الميثود في الـ Backend اسمها UpdateMainImage/{id} وتستقبل IFormFile
    const response = await AxiosConfig.put(`/Product/UpdateMainImage/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
};

// --- Variant Management (تم التعديل لتطابق ProductVariantController) ---

export const updateVariant = async (productId: number | string, payload: FormData | any): Promise<any> => {
    // التعديل: الميثود اسمها UpdateVariant/{ProductId} وتستقبل FromForm
    const response = await AxiosConfig.put(`/ProductVariant/UpdateVariant/${productId}`, payload, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
};

export const deleteVariant = async (variantId: number | string): Promise<any> => {
    // التعديل: مسار الحذف في ProductVariantController هو Delete/{id}
    const response = await AxiosConfig.delete(`/ProductVariant/${variantId}`);
    return response.data;
};

// --- Variant Image Management (تم التعديل لتطابق ProductImageController) ---

export const uploadVariantImage = async (variantId: number | string, formData: FormData): Promise<any> => {
    // التعديل: الميثود UploadVariantImage/{variantId}
    const response = await AxiosConfig.post(`/ProductImage/UploadVariantImage/${variantId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
};

export const setVariantMainImage = async (variantId: number | string, imageId: number | string): Promise<any> => {
    // التعديل: الميثود SetMainVariantImage/{variantId}/{imageId}
    const response = await AxiosConfig.put(`/ProductImage/SetMainVariantImage/${variantId}/${imageId}`);
    return response.data;
};

export const deleteVariantImage = async (imageId: number | string): Promise<any> => {
    // التعديل: الميثود DeleteVariantImage/{imageId}
    const response = await AxiosConfig.delete(`/ProductImage/DeleteVariantImage/${imageId}`);
    return response.data;
};

// --- بقية الدوال تستدعي المسارات كما هي في الملفات المرسلة ---

export const deleteProduct = async (id: number | string): Promise<any> => {
    const response = await AxiosConfig.delete(`/Product/${id}`);
    return response.data;
};

export const getProductsForSelection = async (term: string): Promise<any[]> => {
    const response = await AxiosConfig.get("/Product/GetProductsForSelection", { params: { term } });
    return response.data;
};

// --- الإحصائيات (Stats) ---

export const getProductManagementStats = async (): Promise<any> => {
    // المسار ده بناءً على الكود اللي كان معاك قبل التعديل
    const response = await AxiosConfig.get("/ProductManagement/GetStats");
    return response.data;
};

export const getProductsHubStats = async (): Promise<any> => {
    // المسار ده اللي الصفحة بتنادي عليه ومستنياه
    const response = await AxiosConfig.get("/ProductHub/products-hub-stats");
    return response.data;
};