import axios from "axios";

// القاعدة الأساسية للـ API
export const BASE_URL = "https://localhost:7081";

// إنشاء instance من axios
const AxiosConfig = axios.create({
  baseURL: BASE_URL + '/api',
});

// ضبط الهيدر الافتراضي
AxiosConfig.defaults.headers.common["Content-Type"] = "application/json";

// إضافة interceptor للتحقق من التوكن قبل كل طلب
AxiosConfig.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      // console.log("Sending Token:", token); // للـ Debugging
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// إضافة interceptor للتعامل مع انتهاء صلاحية التوكن أو الأخطاء العامة
let isAlerting = false; // لمنع ظهور التنبيه أكثر من مرة في حال فشل عدة طلبات في نفس الوقت

AxiosConfig.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error Response:", error.response); // للـ Debugging

    if (error.response?.status === 401) {
      console.warn("Unauthorized! Logging out...");

      // لا نقوم بالخروج التلقائي إلا إذا كان هناك توكن أصلاً (لتجنب اللوب في صفحة اللوجن)
      const token = localStorage.getItem("token");
      if (token && !isAlerting) {
        isAlerting = true;

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        if (!window.location.pathname.includes("/login")) {
          import("sweetalert2").then((Swal) => {
            Swal.default.fire({
              icon: 'warning',
              title: 'انتهت الجلسة',
              text: 'انتهت صلاحية الجلسة أو تم تغيير حالة الحساب، يرجى تسجيل الدخول مرة أخرى',
              confirmButtonText: 'حسناً',
              confirmButtonColor: '#cb0c9f',
              allowOutsideClick: false
            }).then(() => {
              isAlerting = false;
              window.location.href = "/login";
            });
          });
        } else {
          isAlerting = false;
        }
      }
    }
    return Promise.reject(error);
  }
);

export default AxiosConfig;

/* ---------------- طريقة الاستخدام ----------------

import AxiosConfig from "./AxiosConfig";

// مثال على GET
export async function GetProducts() {
  const response = await AxiosConfig.get("/products");
  return response.data;
}

// مثال على POST
export async function AddProduct(data: any) {
  const response = await AxiosConfig.post("/products", data);
  return response.data;
}

*/
