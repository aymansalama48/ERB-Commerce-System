import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

// تعريف شكل البيانات
export interface User {
    name?: string;
    userName?: string;
    email?: string;
    image?: string;
    roles?: string[];
    [key: string]: any;
}

interface UserContextType {
    user: User | null;
    updateUser: (userData: User) => void;
    logoutUser: () => void;
    loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // جلب البيانات من localStorage عند تشغيل التطبيق
    useEffect(() => {
        const savedUser = localStorage.getItem("user");
        if (savedUser) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (error) {
                console.error("Failed to parse user data", error);
                localStorage.removeItem("user");
            }
        }
        setLoading(false);
    }, []);

    // دالة لتحديث المستخدم في الـ Context وفي الـ localStorage معاً
    const updateUser = (userData: User) => {
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
    };

    const logoutUser = () => {
        setUser(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
    };

    return (
        <UserContext.Provider value={{ user, updateUser, logoutUser, loading }}>
            {children}
        </UserContext.Provider>
    );
};

// Hook مخصص لسهولة الاستخدام
export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) throw new Error("useUser must be used within a UserProvider");
    return context;
};
