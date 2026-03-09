import { Navigate, Outlet, useLocation } from "react-router-dom";

const ProtectedRoute = ({ allowedRoles }: { allowedRoles?: string[] }) => {
    const location = useLocation();
    const token = localStorage.getItem("token");
    const userJson = localStorage.getItem("user");

    console.log("Auth Guard Check:", {
        path: location.pathname,
        hasToken: !!token,
        hasUser: !!userJson
    });

    if (!token) {
        console.warn("No token found, redirecting to login.");
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (allowedRoles && userJson) {
        try {
            const user = JSON.parse(userJson);
            const userRoles: string[] = (user.roles || []).map((r: string) => r.toLowerCase());
            const isAuthorized = allowedRoles.some(role => userRoles.includes(role.toLowerCase()));

            if (!isAuthorized) {
                console.error("Access Denied: User roles don't match allowed roles.");
                return <Navigate to="/unauthorized" replace />;
            }
        } catch (e) {
            console.error("Error parsing user from localStorage:", e);
            return <Navigate to="/login" replace />;
        }
    }

    return <Outlet />;
};

export default ProtectedRoute;
