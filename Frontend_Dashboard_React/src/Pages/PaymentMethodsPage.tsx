import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Edit2, RefreshCw, Plus, Search, DollarSign, User, CreditCard, Code, Image as ImageIcon, XCircle, ArrowLeft } from 'lucide-react';
import ChipLoader from "../components/ChipLoader";
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Swal from "sweetalert2"
import { BASE_URL } from '../api/ApiConfig';
import * as PaymentMethodApi from '../api/PaymentMethodApi';
import type { VmPaymentMethodTable, VmPaymentMethod } from '../api/PaymentMethodApi';

// ============================================
// مخطط التحقق من البيانات (Validation Schema)
// ============================================
const paymentMethodSchema = z.object({
    nameAr: z.string().min(1, 'الاسم العربي مطلوب.'),
    nameEn: z.string().min(1, 'الاسم الإنجليزي مطلوب.'),
    providerCode: z.string().min(1, 'كود المزود مطلوب.'),
    additionalFees: z.coerce.number().min(0, 'الرسوم الإضافية يجب أن تكون 0 أو أكثر.'),
    isActive: z.boolean().optional(),
});

type PaymentMethodFormValues = z.infer<typeof paymentMethodSchema>;

export default function PaymentMethodsPage() {
    const navigate = useNavigate();
    const [methods, setMethods] = useState<VmPaymentMethodTable[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingMethod, setEditingMethod] = useState<VmPaymentMethod | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<PaymentMethodFormValues>({
        resolver: zodResolver(paymentMethodSchema) as any,
        defaultValues: {
            nameAr: '',
            nameEn: '',
            providerCode: '',
            additionalFees: 0,
            isActive: true,
        }
    });

    const fetchMethods = async (search: string = '') => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await PaymentMethodApi.getAll(false, search);
            setMethods(data);
        } catch (err) {
            console.error('Error fetching payment methods:', err);
            setError('تعذر تحميل بيانات طرق الدفع، تأكد من الاتصال بالسيرفر');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchMethods(searchQuery);
        },);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const openModal = async (method: VmPaymentMethodTable | null = null) => {
        setSelectedImage(null);
        setImagePreview(null);

        if (method) {
            try {
                setIsLoading(true);
                const fullMethod = await PaymentMethodApi.getById(method.id);
                setEditingMethod(fullMethod);
                reset({
                    nameAr: fullMethod.nameAr,
                    nameEn: fullMethod.nameEn,
                    providerCode: fullMethod.providerCode,
                    additionalFees: fullMethod.additionalFees,
                    isActive: fullMethod.isActive,
                });
                if (fullMethod.iconPath) {
                    const fullUrl = fullMethod.iconPath.startsWith('http') ? fullMethod.iconPath : BASE_URL + fullMethod.iconPath;
                    setImagePreview(fullUrl);
                }
            } catch (error) {
                console.error("Error fetching payment method details:", error);
                Swal.fire("خطأ", "تعذر جلب تفاصيل وسيلة الدفع", "error");
                return;
            } finally {
                setIsLoading(false);
            }
        } else {
            setEditingMethod(null);
            reset({
                nameAr: '',
                nameEn: '',
                providerCode: '',
                additionalFees: 0,
                isActive: true,
            });
        }
        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false);
        setEditingMethod(null);
    }

    const onSubmit: SubmitHandler<PaymentMethodFormValues> = async (values) => {
        try {
            const formData = new FormData();
            formData.append('id', (editingMethod ? editingMethod.id : 0).toString());
            formData.append('nameAr', values.nameAr);
            formData.append('nameEn', values.nameEn);
            formData.append('providerCode', values.providerCode);
            formData.append('additionalFees', values.additionalFees.toString());

            if (selectedImage) {
                formData.append('imageFile', selectedImage);
            }

            const result = await PaymentMethodApi.save(formData);
            if (result.success) {
                Swal.fire({
                    title: 'تم الحفظ',
                    text: result.message || 'تم حفظ البيانات بنجاح',
                    icon: 'success',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000
                });
                fetchMethods();
                closeModal();
            } else {
                Swal.fire('خطأ', result.message || 'حدث خطأ أثناء الحفظ', 'error');
            }
        } catch (error: any) {
            console.error("Save error:", error);
            const serverMessage = error?.response?.data;
            const message = typeof serverMessage === 'string' ? serverMessage : (serverMessage?.message || "حدث خطأ غير متوقع");
            Swal.fire("خطأ", message, "error");
        }
    };

    const handleToggleStatus = async (id: number) => {
        try {
            const result = await PaymentMethodApi.toggleStatus(id);
            if (result.success) {
                Swal.fire({
                    title: result.message || 'تم تحديث الحالة',
                    icon: 'success',
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2000
                });
                fetchMethods();
            } else {
                Swal.fire('خطأ', result.message || 'تعذر تحديث الحالة', 'error');
            }
        } catch (error: any) {
            console.error("Toggle error:", error);
            Swal.fire('خطأ', "حدث خطأ أثناء تحديث الحالة", 'error');
        }
    }

    return (
        <div className="container-fluid py-4" style={{ direction: 'rtl', minHeight: '100vh', fontFamily: "'Amiri', serif" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');
                
                body { background: #f8fafc; }
                
                .management-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: white;
                    padding: 1.5rem 2rem;
                    border-radius: 24px;
                    border: 1px solid #f1f5f9;
                    margin-bottom: 2rem;
                    box-shadow: 0 10px 30px -5px rgba(0,0,0,0.03);
                }

                .header-info-side {
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                }

                .header-icon-box {
                    width: 60px;
                    height: 60px;
                    background: linear-gradient(135deg, #1e293b, #334155);
                    color: white;
                    border-radius: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 12px 20px -8px rgba(30, 41, 59, 0.3);
                }

                .sub-title {
                    color: #0f172a;
                    font-weight: 800;
                    font-size: 1.4rem;
                    margin: 0;
                }

                .sub-subtitle {
                    color: #64748b;
                    font-size: 0.9rem;
                    font-weight: 600;
                    margin: 0;
                }

                .action-btn-hub {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.6rem;
                    color: #475569;
                    font-size: 0.95rem;
                    font-weight: 700;
                    text-decoration: none;
                    transition: all 0.2s ease;
                    cursor: pointer;
                    background: #f8fafc;
                    padding: 0.7rem 1.4rem;
                    border-radius: 16px;
                    border: 1.5px solid #f1f5f9;
                }

                .action-btn-hub:hover {
                    background: #f1f5f9;
                    color: #0f172a;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }
                
                .search-area-card {
                    background: white;
                    border-radius: 40px;
                    padding: 0.6rem 2rem;
                    box-shadow: 0 10px 30px -10px rgba(0,0,0,0.05);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border: 1px solid #f1f5f9;
                }

                .search-input-box {
                    flex-grow: 1;
                    position: relative;
                }
                .search-input-box input {
                    border: none;
                    width: 100%;
                    padding: 0.8rem 1rem 0.8rem 3.5rem;
                    border-radius: 30px;
                    outline: none;
                    font-size: 1rem;
                    background: transparent;
                }
                .search-icon-pos {
                    position: absolute;
                    left: 1.25rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #94a3b8;
                }

                .add-method-btn {
                    background: #e91e63;
                    color: white;
                    border-radius: 30px;
                    padding: 0.8rem 1.8rem;
                    font-weight: 700;
                    border: none;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    gap: 0.6rem;
                    box-shadow: 0 8px 20px -6px rgba(233, 30, 99, 0.4);
                }
                .add-method-btn:hover {
                    box-shadow: 0 12px 25px -5px rgba(233, 30, 99, 0.5);
                    transform: translateY(-3px);
                }

                .method-card-premium {
                    background: white;
                    border-radius: 28px;
                    border: 1px solid #f1f5f9;
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    height: 100%;
                    padding: 1.75rem;
                    box-shadow: 0 6px 20px -10px rgba(0,0,0,0.05);
                    display: flex;
                    flex-direction: column;
                }
                .method-card-premium:hover {
                    transform: translateY(-10px);
                    box-shadow: 0 25px 50px -20px rgba(0,0,0,0.1);
                    border-color: #ec489933;
                }

                .method-icon-ring {
                    width: 80px;
                    height: 80px;
                    background: #f8fafc;
                    border-radius: 22px;
                    padding: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1.5px solid #f1f5f9;
                    box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
                }

                .badge-premium {
                    padding: 0.45rem 1rem;
                    border-radius: 14px;
                    font-size: 0.8rem;
                    font-weight: 700;
                }
                .status-active { background: #dcfce7; color: #166534; }
                .status-inactive { background: #fee2e2; color: #991b1b; }

                .fees-display {
                    background: #f0f9ff;
                    color: #0369a1;
                    padding: 0.85rem 1.25rem;
                    border-radius: 18px;
                    font-weight: 700;
                    font-size: 1.15rem;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }

                .toggle-switch {
                    position: relative;
                    display: inline-block;
                    width: 52px;
                    height: 28px;
                }
                .toggle-switch input { opacity: 0; width: 0; height: 0; }
                .slider {
                    position: absolute; cursor: pointer;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background-color: #cbd5e1;
                    transition: .4s; border-radius: 34px;
                }
                .slider:before {
                    position: absolute; content: "";
                    height: 20px; width: 20px;
                    left: 4px; bottom: 4px;
                    background-color: white;
                    transition: .4s; border-radius: 50%;
                }
                input:checked + .slider { background-color: #10b981; }
                input:checked + .slider:before { transform: translateX(24px); }

                .modal-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(15, 23, 42, 0.4);
                    display: flex; align-items: center; justify-content: center;
                    z-index: 2000; backdrop-filter: blur(10px);
                }
                .modal-glass {
                    background: #ffffff;
                    padding: 1.75rem;
                    border-radius: 32px;
                    width: 95%; 
                    max-width: 600px;
                    box-shadow: 0 50px 120px -30px rgba(0,0,0,0.3);
                    position: relative;
                }

                .form-label-premium {
                    color: #334155;
                    font-weight: 700;
                    font-size: 0.95rem;
                    margin-bottom: 0.6rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .form-control-premium {
                    background: #f8fafc !important;
                    border: 2px solid #e2e8f0 !important;
                    border-radius: 16px !important;
                    padding: 0.9rem 1.2rem !important;
                    font-weight: 600 !important;
                    color: #1e293b !important;
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .form-control-premium:focus {
                    border-color: #ec4899 !important;
                    background: #ffffff !important;
                    box-shadow: 0 0 0 4px rgba(236, 72, 153, 0.1) !important;
                    outline: none;
                }

                .image-upload-area {
                    border: 2.5px dashed #cbd5e1;
                    border-radius: 20px;
                    padding: 1rem;
                    text-align: center;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    background: #f8fafc;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 0.5rem;
                }

                .image-upload-area:hover {
                    border-color: #ec4899;
                    background: #fff1f2;
                    transform: scale(1.01);
                }

                .image-preview-lg {
                    width: 100px;
                    height: 100px;
                    border-radius: 18px;
                    object-fit: contain;
                    background: white;
                    padding: 8px;
                    box-shadow: 0 8px 16px rgba(0,0,0,0.08);
                }

                .btn-save-premium {
                    background: linear-gradient(135deg, #ec4899, #db2777);
                    color: white;
                    border: none;
                    border-radius: 20px;
                    padding: 1.1rem 2.5rem;
                    font-weight: 800;
                    font-size: 1.1rem;
                    transition: all 0.3s ease;
                    box-shadow: 0 10px 25px -5px rgba(236, 72, 153, 0.4);
                    width: 100%;
                }

                .btn-save-premium:hover:not(:disabled) {
                    transform: translateY(-3px);
                    box-shadow: 0 15px 30px -5px rgba(236, 72, 153, 0.5);
                }

                .audit-box {
                    background: #f1f5f9;
                    border-radius: 20px;
                    padding: 1rem;
                    border: 1px solid #e2e8f0;
                }
                .audit-item {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 4px;
                }
                .audit-label { color: #64748b; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
                .audit-value { color: #1e293b; font-size: 0.9rem; font-weight: 700; }
                .audit-date { color: #94a3b8; font-size: 0.8rem; }

                @media (max-width: 576px) {
                    .management-header {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 1rem;
                        padding: 1rem;
                    }
                    .header-actions-side {
                        width: 100%;
                        justify-content: flex-start;
                    }
                    .search-area-card {
                        flex-direction: column;
                        align-items: stretch;
                        border-radius: 20px;
                        padding: 1rem;
                        gap: 0.75rem;
                    }
                    .add-method-btn {
                        width: 100%;
                        justify-content: center;
                    }
                    .modal-overlay {
                        align-items: flex-end;
                    }
                    .modal-glass {
                        border-radius: 28px 28px 0 0;
                        max-height: 92vh;
                        overflow-y: auto;
                        padding: 1.25rem;
                    }
                    .image-upload-area {
                        padding: 0.75rem;
                    }
                    .image-preview-lg {
                        width: 70px;
                        height: 70px;
                    }
                    .form-control-premium {
                        padding: 0.7rem 0.9rem !important;
                        font-size: 0.9rem !important;
                    }
                    .method-card-premium {
                        padding: 1.25rem;
                    }
                }
            `}</style>

            <div className="management-header animate__animated animate__fadeInDown">
                <div className="header-info-side">
                    <div className="header-icon-box">
                        <CreditCard size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="sub-title">إدارة طرق الدفع</h2>
                        <p className="sub-subtitle">تحكم في خيارات الدفع المتاحة في متجرك</p>
                    </div>
                </div>

                <div className="header-actions-side d-flex gap-2">
                    <button className="action-btn-hub" onClick={() => fetchMethods()}>
                        <RefreshCw size={18} className={isLoading ? 'fa-spin' : ''} />
                    </button>
                    <button className="action-btn-hub" onClick={() => navigate('/payments')}>
                        <span>الرجوع للمركز</span>
                        <ArrowLeft size={18} />
                    </button>
                </div>
            </div>

            <div className="search-area-card mb-5 animate__animated animate__fadeInUp">
                <div className="search-input-box">
                    <Search className="search-icon-pos" size={20} />
                    <input
                        type="text"
                        placeholder="ابحث بالاسم أو كود المزود..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="d-flex align-items-center gap-3">
                    <button className="add-method-btn" onClick={() => openModal()}>
                        <Plus size={22} />
                        إضافة وسيلة دفع
                    </button>
                </div>
            </div>

            {isLoading && methods.length === 0 ? (
                <div className="py-5">
                    <ChipLoader visible={isLoading} pageName="طرق الدفع" />
                </div>
            ) : error ? (
                <div className="text-center py-5">
                    <XCircle size={60} className="text-danger mb-3" />
                    <h5 className="text-secondary">{error}</h5>
                    <button className="btn btn-primary mt-3" onClick={() => fetchMethods()}>إعادة المحاولة</button>
                </div>
            ) : (
                <div className="row g-4 animate__animated animate__fadeIn">
                    {methods.map((method) => (
                        <div key={method.id} className="col-12 col-md-6 col-lg-4">
                            <div className="method-card-premium">
                                <div className="d-flex justify-content-between align-items-start mb-4">
                                    <div className="method-icon-ring">
                                        {method.iconPath ? (
                                            <img
                                                src={method.iconPath.startsWith('http') ? method.iconPath : BASE_URL + method.iconPath}
                                                alt={method.nameAr}
                                                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                            />
                                        ) : (
                                            <CreditCard size={36} className="text-secondary opacity-30" />
                                        )}
                                    </div>
                                    <div className="d-flex flex-column align-items-end gap-2">
                                        <label className="toggle-switch">
                                            <input
                                                type="checkbox"
                                                checked={method.isActive}
                                                onChange={() => handleToggleStatus(method.id)}
                                            />
                                            <span className="slider"></span>
                                        </label>
                                        <span className={`badge-premium ${method.isActive ? 'status-active' : 'status-inactive'}`}>
                                            {method.isActive ? 'مفعل' : 'معطل'}
                                        </span>
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <h5 className="fw-bold mb-1 text-dark">{method.nameAr}</h5>
                                    <p className="text-secondary small mb-0 fw-bold">{method.nameEn}</p>
                                </div>

                                <div className="d-flex align-items-center gap-2 text-muted small mb-4">
                                    <Code size={16} className="text-primary" />
                                    <span className="fw-bold">كود المزود: {method.providerCode}</span>
                                </div>

                                <div className="mt-auto">
                                    <div className="fees-display d-flex justify-content-between align-items-center mb-4">
                                        <div className="d-flex align-items-center gap-2">
                                            <DollarSign size={20} />
                                            <span>رسوم إضافية:</span>
                                        </div>
                                        <span>{method.additionalFees.toLocaleString()} ج.م</span>
                                    </div>

                                    <button
                                        className="btn btn-light w-100 rounded-4 fw-800 text-dark py-2 shadow-sm border"
                                        onClick={() => openModal(method)}
                                    >
                                        <Edit2 size={18} className="me-2" />
                                        تعديل التفاصيل
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}

                    {methods.length === 0 && (
                        <div className="col-12 text-center py-5">
                            <CreditCard size={100} className="text-light mb-4" />
                            <h4 className="text-secondary fw-bold">لا يوجد طرق دفع متاحة</h4>
                            <p className="text-muted">ابدأ بإضافة أول وسيلة دفع لمتجرك الآن</p>
                        </div>
                    )}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-glass animate__animated animate__zoomIn animate__faster">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div className="d-flex align-items-center gap-3">
                                <div className="bg-pink text-white p-2 rounded-3" style={{ width: '45px', height: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <CreditCard size={24} />
                                </div>
                                <h4 className="fw-bold mb-0">{editingMethod ? 'تعديل وسيلة الدفع' : 'إضافة وسيلة دفع جديدة'}</h4>
                            </div>
                            <button className="btn-close" onClick={closeModal}></button>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="row g-4">
                                <div className="col-12 text-center">
                                    <label className="form-label-premium"><ImageIcon size={18} /> أيقونة وسيلة الدفع</label>
                                    <div className="image-upload-area" onClick={() => document.getElementById('iconInput')?.click()}>
                                        {imagePreview ? (
                                            <img src={imagePreview} alt="Preview" className="image-preview-lg" />
                                        ) : (
                                            <>
                                                <div className="bg-white p-3 rounded-circle shadow-sm">
                                                    <Plus size={32} className="text-pink" />
                                                </div>
                                                <div className="text-center">
                                                    <p className="mb-0 fw-bold text-dark">اضغط لرفع الصورة</p>
                                                    <p className="mb-0 smaller text-secondary">PNG, JPG, SVG (Max 2MB)</p>
                                                </div>
                                            </>
                                        )}
                                        <input
                                            type="file" id="iconInput" className="d-none" accept="image/*"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    setSelectedImage(file);
                                                    const reader = new FileReader();
                                                    reader.onloadend = () => setImagePreview(reader.result as string);
                                                    reader.readAsDataURL(file);
                                                }
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label-premium">الاسم (بالعربي)</label>
                                    <input
                                        {...register('nameAr')}
                                        className={`form-control form-control-premium ${errors.nameAr ? 'is-invalid' : ''}`}
                                        placeholder="مثل: فودافون كاش"
                                    />
                                    {errors.nameAr && <div className="invalid-feedback fw-bold">{errors.nameAr.message}</div>}
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label-premium">الاسم (English)</label>
                                    <input
                                        {...register('nameEn')}
                                        className={`form-control form-control-premium ${errors.nameEn ? 'is-invalid' : ''}`}
                                        placeholder="e.g. Vodafone Cash"
                                    />
                                    {errors.nameEn && <div className="invalid-feedback fw-bold">{errors.nameEn.message}</div>}
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label-premium"><Code size={18} /> كود المزود</label>
                                    <input
                                        {...register('providerCode')}
                                        className={`form-control form-control-premium ${errors.providerCode ? 'is-invalid' : ''}`}
                                        placeholder="PROVIDER_CODE"
                                    />
                                    {errors.providerCode && <div className="invalid-feedback fw-bold">{errors.providerCode.message}</div>}
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label-premium"><DollarSign size={18} /> رسوم إضافية (ج.م)</label>
                                    <input
                                        type="number"
                                        {...register('additionalFees')}
                                        className={`form-control form-control-premium ${errors.additionalFees ? 'is-invalid' : ''}`}
                                        placeholder="0"
                                    />
                                    {errors.additionalFees && <div className="invalid-feedback fw-bold">{errors.additionalFees.message}</div>}
                                </div>

                                {/* Audit info shown BEFORE the buttons in edit mode */}
                                {editingMethod && (
                                    <div className="col-12">
                                        <div className="audit-box animate__animated animate__fadeIn">
                                            <div className="row g-3">
                                                <div className="col-6 text-center border-end">
                                                    <div className="audit-label">انشئ بواسطة</div>
                                                    <div
                                                        className="audit-value"
                                                        style={{ cursor: editingMethod.createdById ? 'pointer' : 'default' }}
                                                        onClick={() => editingMethod.createdById && navigate(`/users-management/users-list/${editingMethod.createdById}`)}
                                                    >
                                                        <User size={14} className="text-pink me-1" /> {editingMethod.createdBy || '---'}
                                                    </div>
                                                    <div className="audit-date">{editingMethod.createdAt ? new Date(editingMethod.createdAt).toLocaleString('ar-EG') : ''}</div>
                                                </div>
                                                <div className="col-6 text-center">
                                                    <div className="audit-label">آخر تعديل</div>
                                                    <div
                                                        className="audit-value"
                                                        style={{ cursor: editingMethod.lastModifiedById ? 'pointer' : 'default' }}
                                                        onClick={() => editingMethod.lastModifiedById && navigate(`/users-management/users-list/${editingMethod.lastModifiedById}`)}
                                                    >
                                                        <Edit2 size={14} className="text-pink me-1" /> {editingMethod.lastModifiedBy || '---'}
                                                    </div>
                                                    <div className="audit-date">{editingMethod.lastModifiedAt ? new Date(editingMethod.lastModifiedAt).toLocaleString('ar-EG') : ''}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="col-12 mt-2">
                                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'stretch' }}>
                                        <button type="submit" className="btn-save-premium" style={{ flex: 1, borderRadius: '16px', padding: '0.9rem 1.5rem', fontSize: '1rem' }} disabled={isSubmitting}>
                                            {isSubmitting ? <RefreshCw size={18} className="fa-spin me-2" /> : null}
                                            {editingMethod ? 'حفظ التغييرات' : 'إضافة الوسيلة'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            style={{
                                                background: '#f1f5f9',
                                                color: '#64748b',
                                                border: 'none',
                                                borderRadius: '16px',
                                                padding: '0.9rem 1.5rem',
                                                fontWeight: 700,
                                                fontSize: '0.95rem',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s ease',
                                                whiteSpace: 'nowrap'
                                            }}
                                            onMouseEnter={e => (e.currentTarget.style.background = '#e2e8f0')}
                                            onMouseLeave={e => (e.currentTarget.style.background = '#f1f5f9')}
                                        >
                                            إلغاء
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
