import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import * as AuthApi from "../api/AuthApi";
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function ResetPasswordPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    // استخراج التوكن والإيميل من الرابط
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    const [passwords, setPasswords] = useState({
        newPassword: '',
        confirmPassword: ''
    });

    const [passwordVisible, setPasswordVisible] = useState({
        new: false,
        confirm: false
    });

    const [errors, setErrors] = useState<any>({});
    const [loading, setLoading] = useState(false);
    const [isValidLink, setIsValidLink] = useState(true);

    useEffect(() => {
        if (!token || !email) {
            setIsValidLink(false);
            Swal.fire({
                icon: 'error',
                title: 'رابط غير صالح',
                text: 'الرابط المستخدم غير مكتمل أو منتهي الصلاحية.',
                confirmButtonColor: '#d81b60',
                confirmButtonText: 'العودة لتسجيل الدخول'
            }).then(() => {
                navigate('/login');
            });
        }
    }, [token, email, navigate]);

    const handleResetRequest = async (e: React.FormEvent) => {
        e.preventDefault();

        // التحقق من صحة النموذج
        const validationErrors: any = {};
        const passwordStrengthRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

        if (!passwords.newPassword) {
            validationErrors.newPassword = "يرجى إدخال كلمة المرور الجديدة";
        } else if (!passwordStrengthRegex.test(passwords.newPassword)) {
            validationErrors.newPassword = "كلمة المرور غير مطابقة للشروط";
        }

        if (passwords.newPassword !== passwords.confirmPassword) {
            validationErrors.confirmPassword = "كلمة المرور غير متطابقة";
        }

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setLoading(true);
        try {
            await AuthApi.resetPassword({
                email: email,
                token: token,
                newPassword: passwords.newPassword,
                confirmPassword: passwords.confirmPassword
            });

            Swal.fire({
                icon: 'success',
                title: 'تم تغيير كلمة المرور',
                text: 'يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة',
                confirmButtonColor: '#d81b60',
                customClass: { popup: 'border-radius-xl' }
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate("/login");
                }
            });
        } catch (err: any) {
            const msg = err.response?.data?.message || err.response?.data || "حدث خطأ ما";
            const apiErrors = err.response?.data?.errors;

            let errorText = typeof msg === 'string' ? msg : JSON.stringify(msg);
            if (apiErrors) {
                errorText += '\n' + (Array.isArray(apiErrors) ? apiErrors.join('\n') : apiErrors);
            }

            Swal.fire({
                icon: 'error',
                title: 'فشل تغيير كلمة المرور',
                text: errorText,
                confirmButtonColor: '#d81b60',
                customClass: { popup: 'border-radius-xl' }
            });
        } finally {
            setLoading(false);
        }
    };

    const togglePasswordVisibility = (field: 'new' | 'confirm') => {
        setPasswordVisible(prev => ({ ...prev, [field]: !prev[field] }));
    };

    if (!isValidLink) return null;

    return (
        <div className="login-page forgot-password-wrapper">
            <main className="main-content mt-0">
                <div className="page-header align-items-start min-vh-100" style={{
                    backgroundImage: 'url("https://images.unsplash.com/photo-1497294815431-9365093b7331?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80")',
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
                                            <h4 className="text-white mb-2">تعيين كلمة المرور</h4>
                                            <p className="text-white text-xs mb-0 opacity-8">أدخل كلمة مرور جديدة قوية لحسابك</p>
                                        </div>
                                    </div>
                                    <div className="card-body px-4 pb-4">
                                        <form role="form" className="text-start" onSubmit={handleResetRequest}>

                                            <div className="input-group-custom mb-3 mt-4 position-relative">
                                                <label className="form-label-custom">كلمة المرور الجديدة</label>
                                                <div className="position-relative">
                                                    <input
                                                        type={passwordVisible.new ? "text" : "password"}
                                                        className={`form-control-custom ${errors.newPassword ? 'error-border' : ''}`}
                                                        placeholder="********"
                                                        value={passwords.newPassword}
                                                        onChange={(e) => {
                                                            setPasswords({ ...passwords, newPassword: e.target.value });
                                                            if (errors.newPassword) setErrors({ ...errors, newPassword: '' });
                                                        }}
                                                    />
                                                    <div
                                                        className="password-toggle-icon"
                                                        onClick={() => togglePasswordVisibility('new')}
                                                    >
                                                        {passwordVisible.new ? <EyeOff size={18} /> : <Eye size={18} />}
                                                    </div>
                                                </div>

                                                {/* Dynamic Validation List */}
                                                {passwords.newPassword && (
                                                    <ul className="validation-list" style={{ direction: 'rtl' }}>
                                                        {!/.{8,}/.test(passwords.newPassword) && <li className="text-danger"><AlertCircle size={10} /> الحد الأدنى 8 أحرف</li>}
                                                        {!/[A-Z]/.test(passwords.newPassword) && <li className="text-danger"><AlertCircle size={10} /> حرف كبير (A-Z)</li>}
                                                        {!/[a-z]/.test(passwords.newPassword) && <li className="text-danger"><AlertCircle size={10} /> حرف صغير (a-z)</li>}
                                                        {!/\d/.test(passwords.newPassword) && <li className="text-danger"><AlertCircle size={10} /> رقم (0-9)</li>}
                                                        {!/[\W_]/.test(passwords.newPassword) && <li className="text-danger"><AlertCircle size={10} /> رمز خاص (@, #, !, ...)</li>}
                                                    </ul>
                                                )}
                                                {errors.newPassword && !passwords.newPassword && <span className="error-text text-xs mt-1">{errors.newPassword}</span>}
                                            </div>

                                            <div className="input-group-custom mb-3 position-relative">
                                                <label className="form-label-custom">تأكيد كلمة المرور</label>
                                                <div className="position-relative">
                                                    <input
                                                        type={passwordVisible.confirm ? "text" : "password"}
                                                        className={`form-control-custom ${errors.confirmPassword ? 'error-border' : ''}`}
                                                        placeholder="********"
                                                        value={passwords.confirmPassword}
                                                        onChange={(e) => {
                                                            setPasswords({ ...passwords, confirmPassword: e.target.value });
                                                            if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                                                        }}
                                                    />
                                                    <div
                                                        className="password-toggle-icon"
                                                        onClick={() => togglePasswordVisibility('confirm')}
                                                    >
                                                        {passwordVisible.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                                    </div>
                                                </div>
                                                {errors.confirmPassword && <span className="error-text text-xs mt-1">{errors.confirmPassword}</span>}
                                            </div>

                                            <div className="text-center">
                                                <button
                                                    type="submit"
                                                    className="btn btn-login-primary w-100 my-4 mb-2"
                                                    disabled={loading}
                                                >
                                                    {loading ? "جاري الحفظ..." : "حفظ كلمة المرور"}
                                                </button>
                                            </div>
                                            <p className="mt-4 text-sm text-center text-secondary">
                                                تذكرت كلمة المرور؟
                                                <Link to="/login" className="text-primary text-gradient font-weight-bold ms-1">تسجيل الدخول</Link>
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
                /* حل مشكلة الفراغ اليمين (السايد بار) */
                body, .g-sidenav-show { overflow-x: hidden !important; }
                .g-sidenav-show.rtl .main-content, 
                .g-sidenav-show .main-content { 
                    margin-right: 0 !important; 
                    margin-left: 0 !important; 
                    width: 100% !important; 
                    max-width: 100% !important;
                }

                .login-page { direction: rtl; width: 100vw; min-height: 100vh; margin: 0; padding: 0; position: relative; }
                .login-page, .login-page h4, .login-page p, .login-page button, .login-page label, .login-page input { font-family: inherit !important; }
                
                .page-header { width: 100% !important; min-height: 100vh !important; margin: 0 !important; }
                
                .bg-gradient-primary { background-image: linear-gradient(195deg, #EC407A 0%, #D81B60 100%); }
                .shadow-primary { box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.14), 0 7px 10px -5px rgba(233, 30, 99, 0.4); }
                
                .card { background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(15px); border-radius: 1.25rem !important; border: 1px solid rgba(255, 255, 255, 0.3); }
                
                .input-group-custom { display: flex; flex-direction: column; text-align: right; }
                .form-label-custom { font-size: 0.9rem; font-weight: 600; margin-bottom: 0.5rem; color: #344767; }
                
                .form-control-custom { 
                    padding: 0.8rem 1rem; 
                    padding-left: 40px; /* Space for eye icon */
                    font-size: 0.9rem; 
                    background-color: #f8f9fa; 
                    border: 1px solid #d2d6da; 
                    border-radius: 0.75rem; 
                    text-align: right; 
                    width: 100%;
                }
                .form-control-custom:focus { border-color: #D81B60; outline: 0; box-shadow: 0 0 0 3px rgba(216, 27, 96, 0.1); background-color: #fff; }
                
                .btn-login-primary { 
                    color: #fff; 
                    background-image: linear-gradient(195deg, #EC407A 0%, #D81B60 100%); 
                    border: 0; 
                    border-radius: 0.75rem; 
                    padding: 0.9rem 1.5rem; 
                    font-size: 1.1rem; 
                    font-weight: 700; 
                    cursor: pointer; 
                }
                .text-gradient.text-primary { background-image: linear-gradient(195deg, #EC407A 0%, #D81B60 100%); background-clip: text; -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
                .error-text { color: #f44336; font-size: 0.75rem; display: block; margin-top: 5px; }
                .error-border { border-color: #f44336 !important; }
                
                .password-toggle-icon {
                    position: absolute;
                    left: 10px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #aaa;
                    cursor: pointer;
                    z-index: 10;
                }
                .password-toggle-icon:hover { color: #D81B60; }
                
                .validation-list { list-style: none; padding: 0; margin-top: 8px; font-size: 0.75rem; padding-right: 5px; }
                .validation-list li { margin-bottom: 2px; display: flex; align-items: center; gap: 4px; }
            `}</style>
        </div>
    );
}
