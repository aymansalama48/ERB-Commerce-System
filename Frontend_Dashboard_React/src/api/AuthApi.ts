import AxiosConfig from "./ApiConfig";

export const login = async (credentials: any): Promise<any> => {
    const response = await AxiosConfig.post("/Account/login", credentials);
    return response.data;
};

export const register = async (payload: any): Promise<any> => {
    const response = await AxiosConfig.post("/Account/register", payload);
    return response.data;
};

export const getRoles = async (): Promise<string[]> => {
    const response = await AxiosConfig.get("/Account/get-roles");
    return response.data;
};

export const forgotPassword = async (email: string): Promise<any> => {
    const response = await AxiosConfig.post("/Account/forgot-password", { email });
    return response.data;
};

export const resetPassword = async (payload: any): Promise<any> => {
    const response = await AxiosConfig.post("/Account/reset-password", payload);
    return response.data;
};

export const getProfile = async (): Promise<any> => {
    const response = await AxiosConfig.get("/Account/profile");
    return response.data;
};

export const updateProfileInfo = async (payload: any): Promise<any> => {
    const response = await AxiosConfig.post("/Account/update-info", payload);
    return response.data;
};

export const updateProfileImage = async (formData: FormData): Promise<any> => {
    const response = await AxiosConfig.post("/Account/update-profile-image", formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
};

export const changePassword = async (payload: any): Promise<any> => {
    const response = await AxiosConfig.post("/Account/change-password", payload);
    return response.data;
};

export const logout = async (): Promise<any> => {
    const response = await AxiosConfig.post("/Account/logout");
    return response.data;
};
