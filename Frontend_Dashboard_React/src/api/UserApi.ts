import AxiosConfig from "./ApiConfig";

export interface VmUserParams {
    pageNumber?: number;
    pageSize?: number;
    searchTerm?: string;
    isActive?: string;
    staffOnly?: string;
    isToday?: string;
    roles?: string[];
}

export const getUsers = async (params: VmUserParams): Promise<any> => {
    const urlParams = new URLSearchParams();
    if (params.pageNumber) urlParams.append("pageNumber", params.pageNumber.toString());
    if (params.pageSize) urlParams.append("pageSize", params.pageSize.toString());
    if (params.searchTerm) urlParams.append("searchTerm", params.searchTerm);
    if (params.isActive) urlParams.append("isActive", params.isActive);
    if (params.staffOnly) urlParams.append("staffOnly", params.staffOnly);
    if (params.isToday) urlParams.append("isToday", params.isToday);
    if (params.roles && params.roles.length > 0) {
        params.roles.forEach(role => urlParams.append("roles", role));
    }

    const response = await AxiosConfig.get(`/UserManagement/get-users?${urlParams.toString()}`);
    return response.data;
};

export const toggleUserStatus = async (userId: string): Promise<any> => {
    const response = await AxiosConfig.post(`/Account/toggle-status/${userId}`);
    return response.data;
};

export const getUserById = async (userId: string): Promise<any> => {
    const response = await AxiosConfig.get(`/UserManagement/get-user/${userId}`);
    return response.data;
};

export const getUserManagementDashboard = async (): Promise<any> => {
    const response = await AxiosConfig.get("/UserManagement/Dashboard");
    return response.data;
};

export const getUserDetails = async (userId: string): Promise<any> => {
    const response = await AxiosConfig.get(`/UserManagement/get-user-details/${userId}`);
    return response.data;
};

export const getRoles = async (): Promise<any[]> => {
    const response = await AxiosConfig.get("/Account/get-roles");
    return response.data;
};

export const updateUserRoles = async (payload: { userId: string, roles: string[] }): Promise<any> => {
    const response = await AxiosConfig.post("/Account/update-user-roles", payload);
    return response;
};
