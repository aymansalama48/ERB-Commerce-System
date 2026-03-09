import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import AxiosConfig from "../api/ApiConfig";
import * as AuthApi from "../api/AuthApi";
import { useUser } from "../context/UserContext";

export default function LoginPage() {
    const [usernameOrEmail, setUsernameOrEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState<any>({});
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { updateUser } = useUser();

    // استخراج الصفحة التي جاء منها المستخدم أو التوجه للرئيسية كافتراضي
    const from = location.state?.from?.pathname || "/";

    const handleFieldChange = (field: string, value: string) => {
        if (field === "username") setUsernameOrEmail(value);
        if (field === "password") setPassword(value);

        // مسح الخطأ الخاص بالحقل عند البدء في التعديل
        if (errors[field] || errors.general) {
            setErrors({ ...errors, [field]: "", general: "" });
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        // التحقق من المدخلات قبل الإرسال
        let newErrors: any = {};
        if (!usernameOrEmail.trim()) newErrors.username = "يرجى إدخال اسم المستخدم أو البريد الإلكتروني";
        if (!password) newErrors.password = "يرجى إدخال كلمة المرور";

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);

        try {
            const data = await AuthApi.login({
                usernameOrEmail: usernameOrEmail,
                password: password
            });

            console.log("Login Response Data:", data);

            // دعم استلام التوكن وكائن المستخدم سواء بدأت بحرف كبير أو صغير
            const token = data.token || data.Token;
            const userData = data.user || data.User;

            if (!token) {
                throw new Error("لم يتم استلام التوكن من السيرفر.");
            }

            if (!userData) {
                throw new Error("لم يتم استلام بيانات المستخدم من السيرفر.");
            }

            // تخزين التوكن
            localStorage.setItem("token", token);

            // تجهيز بيانات المستخدم للتخزين (نحولها لـ camelCase لتتوافق مع باقي التطبيق)
            const userToStore = {
                name: userData.Name || userData.name,       // من الـ API: Name
                userName: userData.UserName || userData.userName, // من الـ API: UserName
                email: userData.Email || userData.email,     // من الـ API: Email
                image: userData.Image || userData.image,     // من الـ API: Image
                roles: userData.Roles || userData.roles      // من الـ API: Roles
            };

            // تحديث الـ Context (والذي بدوره سيحدث الـ localStorage)
            updateUser(userToStore);

            // تحديث الهيدر فوراً
            AxiosConfig.defaults.headers.common["Authorization"] = `Bearer ${token}`;

            Swal.fire({
                icon: 'success',
                title: 'تم تسجيل الدخول بنجاح',
                text: `مرحباً بك يا ${userToStore.name}`,
                timer: 1500,
                showConfirmButton: false,
                background: '#fff',
                customClass: { popup: 'border-radius-xl' }
            }).then(() => {
                // استخدام navigate للتوجه للصفحة التي كان يحاول دخولها أو الرئيسية
                navigate(from, { replace: true });
            });
        } catch (err: any) {
            console.error("Login Error:", err);
            const errorMessage = err.response?.data || "اسم المستخدم أو كلمة المرور غير صحيحة";

            // مسح كلمة المرور عند الفشل
            setPassword("");

            // وضع الخطأ في حالة عامة لتظهر تحت الفورم أو في Swal
            setErrors({ general: typeof errorMessage === 'string' ? errorMessage : "فشل تسجيل الدخول، تأكد من بياناتك" });

            Swal.fire({
                icon: 'error',
                title: 'فشل تسجيل الدخول',
                text: typeof errorMessage === 'string' ? errorMessage : "اسم المستخدم أو كلمة المرور غير صحيحة",
                background: '#fff',
                confirmButtonColor: '#d81b60',
                confirmButtonText: 'موافق',
                customClass: { popup: 'border-radius-xl' }
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <main className="main-content mt-0">
                <div className="page-header align-items-start min-vh-100" style={{
                    backgroundImage: 'url("https://images.unsplash.com/photo-1497294815431-9365093b7331?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1950&q=80")',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                }}>
                    <span className="mask bg-gradient-dark opacity-6"></span>
                    <div className="container my-auto">
                        <div className="row">
                            <div className="col-lg-4 col-md-8 col-12 mx-auto">
                                <div className="card z-index-0 fadeIn3 fadeInBottom shadow-lg border-0 border-radius-xl">
                                    <div className="card-header p-0 position-relative mt-n4 mx-3 z-index-2">
                                        <div className="bg-gradient-primary shadow-primary border-radius-lg py-3 pe-1 text-center">
                                            <h4 className="text-white mb-2">تسجيل الدخول</h4>
                                            <p className="text-white text-xs mb-0 opacity-8">أهلاً بك في نظام إدارة المتجر</p>
                                        </div>
                                    </div>
                                    <div className="card-body px-4 pb-4">
                                        <form role="form" className="text-start" onSubmit={handleLogin}>
                                            <div className="input-group-custom mb-4">
                                                <label className="form-label-custom">اسم المستخدم أو البريد الإلكتروني</label>
                                                <input
                                                    type="text"
                                                    className={`form-control-custom ${errors.username ? 'error-border' : ''}`}
                                                    placeholder="Username / Email"
                                                    value={usernameOrEmail}
                                                    onChange={(e) => handleFieldChange("username", e.target.value)}
                                                />
                                                {errors.username && <span className="error-text text-xs mt-1">{errors.username}</span>}
                                            </div>
                                            <div className="input-group-custom mb-4">
                                                <label className="form-label-custom">كلمة المرور</label>
                                                <input
                                                    type="password"
                                                    className={`form-control-custom ${errors.password ? 'error-border' : ''}`}
                                                    placeholder="••••••••"
                                                    value={password}
                                                    onChange={(e) => handleFieldChange("password", e.target.value)}
                                                />
                                                {errors.password && <span className="error-text text-xs mt-1">{errors.password}</span>}
                                            </div>
                                            <div className="d-flex align-items-center mb-3">
                                                <div className="form-check form-switch p-0 m-0">
                                                    <input className="form-check-input ms-auto  " type="checkbox" id="rememberMe" style={{ cursor: 'pointer' }} />
                                                </div>
                                                <label className="form-check-label mb-0 ms-2 text-dark text-sm mx-3" htmlFor="rememberMe" style={{ cursor: 'pointer' }}>تذكرني على هذا الجهاز</label>
                                            </div>

                                            <div className="text-center">
                                                <button
                                                    type="submit"
                                                    className="btn btn-login-primary w-100 my-4 mb-2"
                                                    disabled={loading}
                                                >
                                                    {loading ? (
                                                        <div className="d-flex align-items-center justify-content-center">
                                                            <span className="spinner-border spinner-border-sm ms-2" role="status" aria-hidden="true"></span>
                                                            جاري الدخول...
                                                        </div>
                                                    ) : "دخول للنظام"}
                                                </button>
                                            </div>
                                            <p className="mt-4 text-sm text-center text-secondary">
                                                نسيت كلمة المرور؟
                                                <Link to="/forgot-password" className="text-primary text-gradient font-weight-bold ms-1">استعادة كلمة المرور</Link>
                                            </p>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <footer className="footer position-absolute bottom-2 py-2 w-100">
                        <div className="container">
                            <div className="row align-items-center justify-content-center">
                                <div className="col-12 col-md-6 text-center">
                                    <div className="copyright text-sm text-white">
                                        © {new Date().getFullYear()}, جميع الحقوق محفوظة لـ
                                        <span className="font-weight-bold ms-1">متجر ريأكت</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </footer>
                </div>
            </main>
            <style>{`
                .login-page {
                    direction: rtl;
                    width: 100vw;
                    min-height: 100vh;
                    margin: 0;
                    padding: 0;
                    overflow-x: hidden;
                    position: relative;
                }
                /* توحيد الخط في كل الصفحة ليكون مثل الزر وباقي العناصر */
                .login-page,
                .login-page h4,
                .login-page p,
                .login-page span,
                .login-page button,
                .login-page label,
                .login-page input {
                    font-family: inherit !important;
                }
                .login-page h4 {
                    font-weight: 700 !important;
                    letter-spacing: 0 !important;
                    text-transform: none !important;
                }
                /* الغاء الهامش الجانبي الذي يفرضه القالب في الملفات العالمية */
                .g-sidenav-show.rtl .main-content {
                    margin-right: 0 !important;
                }
                .main-content {
                    margin-right: 0 !important;
                    margin-left: 0 !important;
                    width: 100% !important;
                    max-width: 100% !important;
                }
                .page-header {
                    width: 100% !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    min-height: 100vh !important;
                }
                .bg-gradient-primary {
                    background-image: linear-gradient(195deg, #EC407A 0%, #D81B60 100%);
                }
                .shadow-primary {
                    box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.14), 0 7px 10px -5px rgba(233, 30, 99, 0.4);
                }
                .card {
                    background: rgba(255, 255, 255, 0.85);
                    backdrop-filter: blur(15px);
                    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                    border: 1px solid rgba(255, 255, 255, 0.3);
                }
                .card:hover {
                    background: rgba(255, 255, 255, 0.95);
                    transform: translateY(-5px);
                    box-shadow: 0 20px 27px 0 rgba(0, 0, 0, 0.05) !important;
                }
                .border-radius-xl {
                    border-radius: 1.25rem !important;
                }
                .input-group-custom {
                    display: flex;
                    flex-direction: column;
                    text-align: right;
                }
                .form-label-custom {
                    font-size: 0.9rem;
                    font-weight: 600;
                    margin-bottom: 0.5rem;
                    color: #344767;
                    transition: all 0.2s ease;
                    padding-right: 4px;
                }
                .input-group-custom:focus-within .form-label-custom {
                    color: #D81B60;
                }
                .form-control-custom {
                    padding: 0.8rem 1rem;
                    font-size: 0.9rem;
                    font-weight: 400;
                    line-height: 1.4rem;
                    color: #495057;
                    background-color: #f8f9fa;
                    border: 1px solid #d2d6da;
                    border-radius: 0.75rem;
                    transition: all 0.3s ease;
                    text-align: right;
                }
                .form-control-custom:focus {
                    background-color: #fff;
                    border-color: #D81B60;
                    outline: 0;
                    box-shadow: 0 0 0 3px rgba(216, 27, 96, 0.1);
                }
                .btn-login-primary {
                    color: #fff;
                    background-image: linear-gradient(195deg, #EC407A 0%, #D81B60 100%);
                    border: 0;
                    border-radius: 0.75rem;
                    padding: 0.9rem 1.5rem;
                    font-size: 1.1rem;
                    font-weight: 700;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.11), 0 1px 3px rgba(0,0,0,0.08);
                    transition: all 0.3s ease;
                    cursor: pointer;
                    margin-top: 20px;
                }
                .btn-login-primary:hover {
                    box-shadow: 0 7px 14px rgba(233, 30, 99, 0.25), 0 3px 6px rgba(233, 30, 99, 0.22);
                    transform: translateY(-2px);
                    filter: brightness(1.05);
                }
                .btn-login-primary:active {
                    transform: translateY(0);
                }
                .form-switch .form-check-input {
                    width: 2.5rem;
                    height: 1.25rem;
                    margin-right: 0;
                    float: right;
                    cursor: pointer;
                    background-color: #d2d6da;
                    border-color: #d2d6da;
                    transition: background-color 0.25s ease, border-color 0.25s ease, background-position 0.15s ease-in-out;
                }
                .form-switch .form-check-input:checked {
                    background-color: #D81B60;
                    border-color: #D81B60;
                }
                .text-gradient {
                    background-clip: text;
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                .text-gradient.text-primary {
                    background-image: linear-gradient(195deg, #EC407A 0%, #D81B60 100%);
                }
                .mask {
                    z-index: 1;
                }
                .error-text { color: #f44336; font-weight: 700; text-align: right; display: block; margin-top: 5px; }
                .error-border { border-color: #f44336 !important; background-color: #fff5f5; }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
