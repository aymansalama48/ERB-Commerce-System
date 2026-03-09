import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import * as AuthApi from "../api/AuthApi";
import { User, Mail, Lock, UserPlus, ShieldCheck, ArrowRight, Phone, Briefcase } from "lucide-react";

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        userName: "",
        email: "",
        phoneNumber: "",
        password: "",
        confirmPassword: "",
        roleName: ""
    });
    const [roles, setRoles] = useState<string[]>([]);
    const [errors, setErrors] = useState<any>({});
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRoles = async () => {
            try {
                const data = await AuthApi.getRoles();
                setRoles(data);
                if (data.length > 0) {
                    setFormData(prev => ({ ...prev, roleName: data[0] }));
                }
            } catch (err) {
                console.error("Error fetching roles:", err);
            }
        };
        fetchRoles();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (errors[name]) {
            setErrors({ ...errors, [name]: "" });
        }
    };

    const validate = () => {
        let newErrors: any = {};

        if (!formData.firstName.trim()) newErrors.firstName = "مطلوب";
        if (!formData.lastName.trim()) newErrors.lastName = "مطلوب";
        if (!formData.roleName) newErrors.roleName = "يرجى اختيار صلاحية";

        // 📌 التحقق من اسم المستخدم (مطابق لـ AllowedUserNameCharacters)
        const usernameRegex = /^[a-zA-Z0-9\-\._@+]+$/;
        if (!formData.userName.trim()) {
            newErrors.userName = "مطلوب";
        } else if (!usernameRegex.test(formData.userName)) {
            newErrors.userName = "يحتوي رموز غير مسموحة";
        }

        // 📌 التحقق من البريد الإلكتروني
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email || !emailRegex.test(formData.email)) {
            newErrors.email = "بريد غير صالح";
        }

        // 📌 التحقق من رقم الهاتف المصري
        const phoneRegex = /^01[0125][0-9]{8}$/;
        if (!formData.phoneNumber.trim()) {
            newErrors.phoneNumber = "رقم الهاتف مطلوب";
        } else if (!phoneRegex.test(formData.phoneNumber)) {
            newErrors.phoneNumber = "يجب أن يكون رقم هاتف مصري صحيح";
        }

        // 📌 التحقق من كلمة المرور (مطابق لإعدادات Identity في الباك اند)
        const password = formData.password;
        if (!password) {
            newErrors.password = "كلمة المرور مطلوبة";
        } else {
            if (password.length < 8) {
                newErrors.password = "8 أحرف على الأقل";
            } else if (!/[A-Z]/.test(password)) {
                newErrors.password = "حرف كبير واحد على الأقل";
            } else if (!/[a-z]/.test(password)) {
                newErrors.password = "حرف صغير واحد على الأقل";
            } else if (!/\d/.test(password)) {
                newErrors.password = "رقم واحد على الأقل";
            } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
                newErrors.password = "رمز خاص واحد على الأقل";
            }
        }

        if (password !== formData.confirmPassword) {
            newErrors.confirmPassword = "غير متطابقة";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        setLoading(true);
        try {
            const data = await AuthApi.register(formData);

            // عرض رسالة النجاح القادمة من الباك اند
            const successMsg = data.message || 'تم إنشاء حساب الموظف الجديد بنجاح.';

            Swal.fire({
                icon: 'success',
                title: 'رائع!',
                text: successMsg,
                timer: 2500,
                showConfirmButton: false,
                customClass: { popup: 'border-radius-xl' }
            }).then(() => navigate("/users-management/users-list"));
        } catch (err: any) {
            console.error("Register Error:", err);

            // استخراج رسالة الخطأ من الباك اند بشكل دقيق
            let errorMsg = "حدث خطأ غير متوقع، يرجى المحاولة لاحقاً.";

            if (err.response?.data) {
                if (typeof err.response.data === 'string') {
                    errorMsg = err.response.data;
                } else if (err.response.data.message) {
                    errorMsg = err.response.data.message;
                } else if (err.response.data.errors) {
                    // إذا كان هناك قائمة أخطاء (مثل أخطاء التحقق)
                    const errors = err.response.data.errors;
                    if (Array.isArray(errors)) {
                        errorMsg = errors.map((e: any) => e.description || e).join(" - ");
                    } else if (typeof errors === 'object') {
                        errorMsg = Object.values(errors).flat().join(" - ");
                    }
                }
            }

            Swal.fire({
                icon: 'error',
                title: 'فشل الإضافة',
                text: errorMsg,
                customClass: { popup: 'border-radius-xl' }
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="full-width-register p-4">
            <style>{`
                .full-width-register {
                    animation: fadeIn 0.5s ease;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .admin-form-card {
                    background: #ffffff;
                    border-radius: 20px;
                    border: 1px solid #e2e8f0;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
                    width: 100%;
                }
                .form-header-box {
                    background: linear-gradient(135deg, #e91e63 0%, #c2185b 100%);
                    padding: 30px;
                    border-radius: 20px 20px 0 0;
                    display: flex;
                    align-items: center;
                    gap: 20px;
                    color: white;
                }
                .header-icon-circle {
                    width: 60px;
                    height: 60px;
                    background: rgba(255, 255, 255, 0.2);
                    border-radius: 15px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    backdrop-filter: blur(5px);
                }
                .input-group-modern {
                    margin-bottom: 25px;
                }
                .input-group-modern label {
                    display: block;
                    font-size: 0.9rem;
                    font-weight: 700;
                    color: #334155;
                    margin-bottom: 10px;
                    padding-right: 5px;
                }
                .input-wrapper-inner {
                    position: relative;
                    display: flex;
                    align-items: center;
                }
                .input-wrapper-inner input {
                    width: 100%;
                    padding: 15px 15px 15px 50px;
                    background: #f8fafc;
                    border: 2px solid #f1f5f9;
                    border-radius: 12px;
                    font-size: 1rem;
                    transition: all 0.3s;
                    text-align: right;
                    color: #1e293b;
                }
                .input-wrapper-inner input:focus {
                    background: #ffffff;
                    border-color: #e91e63;
                    box-shadow: 0 0 0 4px rgba(233, 30, 99, 0.1);
                    outline: none;
                }
                .input-wrapper-inner select {
                    width: 100%;
                    padding: 15px 15px 15px 50px;
                    background: #f8fafc;
                    border: 2px solid #f1f5f9;
                    border-radius: 12px;
                    font-size: 1rem;
                    transition: all 0.3s;
                    text-align: right;
                    color: #1e293b;
                    appearance: none;
                    cursor: pointer;
                }
                .input-wrapper-inner select:focus {
                    background: #ffffff;
                    border-color: #e91e63;
                    box-shadow: 0 0 0 4px rgba(233, 30, 99, 0.1);
                    outline: none;
                }
                .input-wrapper-inner .field-icon {
                    position: absolute;
                    left: 20px;
                    color: #94a3b8;
                    transition: all 0.3s;
                    pointer-events: none;
                }
                .input-wrapper-inner input:focus + .field-icon,
                .input-wrapper-inner select:focus + .field-icon {
                    color: #e91e63;
                }
                .btn-add-admin {
                    background: linear-gradient(135deg, #e91e63 0%, #c2185b 100%);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    padding: 18px;
                    font-weight: 800;
                    font-size: 1.1rem;
                    width: 100%;
                    cursor: pointer;
                    transition: all 0.3s;
                    box-shadow: 0 4px 12px rgba(233, 30, 99, 0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 12px;
                }
                .btn-add-admin:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(233, 30, 99, 0.4);
                }
                .btn-add-admin:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }
                .error-hint {
                    color: #ef4444;
                    font-size: 0.8rem;
                    font-weight: 600;
                    margin-top: 6px;
                    display: block;
                }
                .form-section-head {
                    color: #e91e63;
                    font-weight: 800;
                    font-size: 1rem;
                    border-right: 4px solid #e91e63;
                    padding-right: 15px;
                    margin-bottom: 25px;
                    margin-top: 10px;
                }
            `}</style>

            <div className="admin-form-card">
                {/* Header */}
                <div className="form-header-box">
                    <div className="header-icon-circle">
                        <UserPlus size={32} />
                    </div>
                    <div>
                        <h4 className="mb-0 font-weight-bold text-white">إضافة حساب أدمن جديد</h4>
                        <p className="mb-0 opacity-80 text-sm">قم بتعبئة البيانات لمنح الموظف صلاحية الوصول التامة</p>
                    </div>
                </div>

                <div className="card-body p-4 p-lg-5">
                    <form onSubmit={handleRegister}>
                        <div className="form-section-head">المعلومات الشخصية</div>
                        <div className="row">
                            <div className="col-md-6">
                                <div className="input-group-modern">
                                    <label>الاسم الأول</label>
                                    <div className="input-wrapper-inner">
                                        <input name="firstName" type="text" value={formData.firstName} onChange={handleChange} placeholder="الاسم الأول" />
                                        <User className="field-icon" size={20} />
                                    </div>
                                    {errors.firstName && <span className="error-hint">{errors.firstName}</span>}
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="input-group-modern">
                                    <label>الاسم الأخير</label>
                                    <div className="input-wrapper-inner">
                                        <input name="lastName" type="text" value={formData.lastName} onChange={handleChange} placeholder="الاسم الأخير" />
                                        <User className="field-icon" size={20} />
                                    </div>
                                    {errors.lastName && <span className="error-hint">{errors.lastName}</span>}
                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-md-6">
                                <div className="input-group-modern">
                                    <label>اسم المستخدم</label>
                                    <div className="input-wrapper-inner">
                                        <input name="userName" type="text" value={formData.userName} onChange={handleChange} placeholder="اسم المستخدم (Username)" />
                                        <ShieldCheck className="field-icon" size={20} />
                                    </div>
                                    {errors.userName && <span className="error-hint">{errors.userName}</span>}
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="input-group-modern">
                                    <label>البريد الإلكتروني</label>
                                    <div className="input-wrapper-inner">
                                        <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="example@admin.com" />
                                        <Mail className="field-icon" size={20} />
                                    </div>
                                    {errors.email && <span className="error-hint">{errors.email}</span>}
                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-md-6">
                                <div className="input-group-modern">
                                    <label>رقم الهاتف</label>
                                    <div className="input-wrapper-inner">
                                        <input name="phoneNumber" type="text" value={formData.phoneNumber} onChange={handleChange} placeholder="01xxxxxxxxx" />
                                        <Phone className="field-icon" size={20} />
                                    </div>
                                    {errors.phoneNumber && <span className="error-hint">{errors.phoneNumber}</span>}
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="input-group-modern">
                                    <label>نوع الصلاحية (الدور)</label>
                                    <div className="input-wrapper-inner">
                                        <select name="roleName" value={formData.roleName} onChange={handleChange}>
                                            <option value="">اختر صلاحية...</option>
                                            {roles.map(role => (
                                                <option key={role} value={role}>{role}</option>
                                            ))}
                                        </select>
                                        <Briefcase className="field-icon" size={20} />
                                    </div>
                                    {errors.roleName && <span className="error-hint">{errors.roleName}</span>}
                                </div>
                            </div>
                        </div>

                        <div className="form-section-head mt-4">إعدادات الأمان</div>
                        <div className="row">
                            <div className="col-md-6">
                                <div className="input-group-modern">
                                    <label>كلمة المرور</label>
                                    <div className="input-wrapper-inner">
                                        <input name="password" type="password" value={formData.password} onChange={handleChange} placeholder="••••••••" />
                                        <Lock className="field-icon" size={20} />
                                    </div>
                                    {errors.password && <span className="error-hint">{errors.password}</span>}
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="input-group-modern">
                                    <label>تأكيد كلمة المرور</label>
                                    <div className="input-wrapper-inner">
                                        <input name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••" />
                                        <Lock className="field-icon" size={20} />
                                    </div>
                                    {errors.confirmPassword && <span className="error-hint">{errors.confirmPassword}</span>}
                                </div>
                            </div>
                        </div>

                        <div className="mt-5">
                            <button type="submit" className="btn-add-admin" disabled={loading}>
                                {loading ? "جاري المعالجة..." : (
                                    <>
                                        إتمام عملية الإضافة
                                        <ArrowRight size={22} className="ms-2" />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
