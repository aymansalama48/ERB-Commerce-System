import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Edit2, Trash2, ArrowRight, RefreshCw, Truck, Plus, Search, DollarSign, User, Clock } from 'lucide-react';
import ChipLoader from "../components/ChipLoader";
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Swal from "sweetalert2"
import type {
    VmShippingMethod,
} from '../api/ShippingApi'
import {
    getAllMethods,
    getMethodById, // إضافة استيراد GetById
    saveMethod,
    deleteMethod,
} from '../api/ShippingApi'
import { BASE_URL } from '../api/ApiConfig';

// ============================================
// مخطط التحقق من البيانات (Validation Schema)
// ============================================
const methodSchema = z.object({
    name: z.string().min(1, 'اسم الشركة مطلوب.'),
    logoUrl: z.string().optional().nullable(),
    deliveryTime: z.string().min(1, 'وقت التوصيل مطلوب.'),
    baseCost: z.coerce.number().min(0, 'التكلفة الأساسية يجب أن تكون 0 أو أكثر.'),
    isActive: z.boolean(),
});

type MethodFormValues = z.infer<typeof methodSchema>;



export default function ShippingMethodsPage() {
    const navigate = useNavigate();
    const [methods, setMethods] = useState<VmShippingMethod[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingMethod, setEditingMethod] = useState<VmShippingMethod | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [isOffline, setIsOffline] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<MethodFormValues>({
        resolver: zodResolver(methodSchema) as any,
        defaultValues: {
            name: '',
            logoUrl: '',
            deliveryTime: '',
            baseCost: 0,
            isActive: true,
        }
    });

    const fetchMethods = async (query: string = '') => {
        setIsLoading(true);
        setIsOffline(false);
        setError(null);
        try {
            const data = await getAllMethods(query);
            setMethods(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching methods:', err);
            setIsOffline(true);
            setError('تعذر تحميل بيانات شركات الشحن، تأكد من الاتصال بالسيرفر');
            setMethods([]);
        } finally {
            setIsLoading(false);
        }
    };

    // تأثير البحث مع التأخير (Debounce) لتقليل الطلبات للسيرفر
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchMethods(searchQuery);
        },); // 500ms delay

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const openModal = async (method: VmShippingMethod | null = null) => {
        setSelectedImage(null);
        setImagePreview(null);

        if (method) {
            try {
                // استدعاء الـ API لجلب التفاصيل الكاملة (بما في ذلك حقول الرقابة)
                setIsLoading(true);
                const fullMethod = await getMethodById(method.id);
                setEditingMethod(fullMethod);
                reset({
                    name: fullMethod.name,
                    logoUrl: fullMethod.logoUrl || '',
                    deliveryTime: fullMethod.deliveryTime || '',
                    baseCost: fullMethod.baseCost,
                    isActive: fullMethod.isActive,
                });
                if (fullMethod.logoUrl) {
                    const fullUrl = fullMethod.logoUrl.startsWith('http') ? fullMethod.logoUrl : BASE_URL + fullMethod.logoUrl;
                    setImagePreview(fullUrl);
                }
            } catch (error) {
                console.error("Error fetching method details:", error);
                Swal.fire("خطأ", "تعذر جلب تفاصيل شركة الشحن", "error");
                return;
            } finally {
                setIsLoading(false);
            }
        } else {
            setEditingMethod(null);
            reset({
                name: '',
                logoUrl: '',
                deliveryTime: '',
                baseCost: 0,
                isActive: true,
            });
        }
        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false);
        setEditingMethod(null);
    }

    const onSubmit: SubmitHandler<MethodFormValues> = async (values) => {
        if (isOffline) {
            Swal.fire("تنبيه", "أنت في وضع العرض (Offline)، لا يمكن حفظ البيانات في السيرفر حالياً.", "info");
            return;
        }
        try {
            const formData = new FormData();
            formData.append('id', (editingMethod ? editingMethod.id : 0).toString());
            formData.append('name', values.name);
            formData.append('logoUrl', values.logoUrl || '');
            formData.append('deliveryTime', values.deliveryTime || '');
            formData.append('baseCost', values.baseCost.toString());
            formData.append('isActive', values.isActive.toString());

            if (selectedImage) {
                formData.append('imageFile', selectedImage);
            }

            const result = await saveMethod(formData);
            if (result.success) {
                Swal.fire('تم الحفظ', result.message || 'تم حفظ البيانات بنجاح', 'success');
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

    const handleDelete = async (id: number) => {
        if (isOffline) {
            Swal.fire("تنبيه", "أنت في وضع العرض (Offline)، لا يمكن الحذف من السيرفر.", "info");
            return;
        }
        const result = await Swal.fire({
            title: 'هل أنت متأكد؟',
            text: "سيتم حذف شركة الشحن هذه نهائياً!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'نعم، احذفها!',
            cancelButtonText: 'إلغاء'
        });

        if (result.isConfirmed) {
            try {
                const res = await deleteMethod(id);
                if (res.success) {
                    Swal.fire('تم الحذف', 'تم حذف الشركة بنجاح', 'success');
                    fetchMethods();
                } else {
                    Swal.fire('خطأ', res.message || 'تعذر الحذف', 'error');
                }
            } catch (error: any) {
                console.error("Delete error:", error);
                const serverMessage = error?.response?.data;
                const message = typeof serverMessage === 'string' ? serverMessage : (serverMessage?.message || "حدث خطأ أثناء الحذف");
                Swal.fire('خطأ', message, 'error');
            }
        }
    }

    const filteredMethods = methods;


    return (
        <div className="container-fluid py-4" style={{ direction: 'rtl', minHeight: '100vh', fontFamily: "'Amiri', serif" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');
                
                body { background: #f4f7fa; }
                
                .management-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: white;
                    padding: 1.25rem 2rem;
                    border-radius: 24px;
                    border: 1px solid #f1f5f9;
                    margin-bottom: 2.5rem;
                    box-shadow: 0 15px 35px -10px rgba(0,0,0,0.05);
                    flex-wrap: nowrap;
                }

                .header-actions-side {
                    display: flex;
                    gap: 0.75rem;
                    align-items: center;
                }

                .action-btn-hub {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #475569;
                    font-size: 0.9rem;
                    font-weight: 700;
                    text-decoration: none;
                    transition: all 0.2s ease;
                    cursor: pointer;
                    background: white;
                    padding: 0.6rem 1.25rem;
                    border-radius: 14px;
                    border: 1.5px solid #f1f5f9;
                }

                .action-btn-hub:hover {
                    background: #f8fafc;
                    border-color: #e2e8f0;
                    color: #0f172a;
                    transform: translateY(-1px);
                }

                .header-info-side {
                    display: flex;
                    align-items: center;
                    gap: 1.25rem;
                    text-align: right;
                }

                .header-icon-box {
                    width: 56px;
                    height: 56px;
                    background: #1e293b;
                    color: white;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 10px 20px -5px rgba(30, 41, 59, 0.2);
                }

                .sub-title {
                    color: #0f172a;
                    font-weight: 800;
                    font-size: 1.3rem;
                    margin: 0;
                }

                .sub-subtitle {
                    color: #64748b;
                    font-size: 0.85rem;
                    font-weight: 600;
                    margin: 0;
                }

                .back-button-link:hover {
                    color: #0f172a;
                    transform: translateY(-2px);
                    background: #f8fafc;
                    border-color: #cbd5e1;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }
                
                .search-area-card {
                    background: white;
                    border-radius: 40px;
                    padding: 0.5rem 1.5rem;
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
                    padding: 0.75rem 1rem 0.75rem 3rem;
                    border-radius: 30px;
                    outline: none;
                    font-size: 0.95rem;
                    background: transparent;
                }
                .search-icon-pos {
                    position: absolute;
                    left: 1rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #94a3b8;
                }

                .add-company-btn {
                    background: #e91e63;
                    color: white;
                    border-radius: 30px;
                    padding: 0.7rem 1.5rem;
                    font-weight: 700;
                    border: none;
                    transition: all 0.3s ease;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    white-space: nowrap;
                    margin: 0 1rem;
                    box-shadow: 0 4px 15px -3px rgba(233, 30, 99, 0.4);
                }
                .add-company-btn:hover {
                    box-shadow: 0 10px 20px -5px rgba(233, 30, 99, 0.5);
                    transform: translateY(-2px);
                }

                .refresh-circle-btn {
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: white;
                    border: 1px solid #f1f5f9;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    color: #ec4899;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
                }
                .refresh-circle-btn:hover {
                    background: #fff1f2;
                    transform: rotate(180deg);
                }

                .method-card-premium {
                    background: white;
                    border-radius: 24px;
                    border: 1px solid #f1f5f9;
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    height: 100%;
                    padding: 1.5rem;
                    box-shadow: 0 5px 15px -10px rgba(0,0,0,0.05);
                    display: flex;
                    flex-direction: column;
                }
                .method-card-premium:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 20px 40px -20px rgba(0,0,0,0.1);
                    border-color: #ec489933;
                }

                .company-logo-ring {
                    width: 70px;
                    height: 70px;
                    background: #f8fafc;
                    border-radius: 20px;
                    padding: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid #f1f5f9;
                }

                .badge-premium {
                    padding: 0.35rem 0.8rem;
                    border-radius: 12px;
                    font-size: 0.75rem;
                    font-weight: 700;
                }
                .status-online { background: #dcfce7; color: #166534; }
                .status-offline { background: #fee2e2; color: #991b1b; }

                .cost-display {
                    background: #f0f9ff;
                    color: #0369a1;
                    padding: 0.75rem 1rem;
                    border-radius: 16px;
                    font-weight: 700;
                    font-size: 1.1rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .modal-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(15, 23, 42, 0.3);
                    display: flex; align-items: center; justify-content: center;
                    z-index: 1050; backdrop-filter: blur(8px);
                }
                .modal-glass {
                    background: #ffffff;
                    padding: 1.5rem;
                    border-radius: 28px;
                    width: 95%; 
                    max-width: 550px;
                    box-shadow: 0 40px 100px -20px rgba(0,0,0,0.25);
                    position: relative;
                }

                .audit-box {
                    background: #f8fafc;
                    border-radius: 12px;
                    padding: 0.75rem;
                    font-size: 0.8rem;
                    color: #475569;
                    margin-top: 1rem;
                    border: 1px solid #f1f5f9;
                }
                .smaller { font-size: 0.75rem; }
                .audit-link {
                    cursor: pointer;
                    text-decoration: none;
                    transition: all 0.2s ease;
                }
                .audit-link:hover {
                    color: #ec4899 !important;
                    text-decoration: underline;
                }

                .form-label-premium {
                    color: #0f172a;
                    font-weight: 700;
                    font-size: 0.9rem;
                    margin-bottom: 0.5rem;
                    display: block;
                }

                .form-control-premium {
                    background: #ffffff !important;
                    border: 2px solid #e2e8f0 !important;
                    border-radius: 14px !important;
                    padding: 0.8rem 1rem !important;
                    font-weight: 600 !important;
                    color: #1e293b !important;
                    transition: all 0.2s ease;
                }

                .form-control-premium:focus {
                    border-color: #ec4899 !important;
                    box-shadow: 0 0 0 4px rgba(236, 72, 153, 0.1) !important;
                    outline: none;
                }

                .image-upload-area {
                    border: 2px dashed #cbd5e1;
                    border-radius: 20px;
                    padding: 0.8rem 1.5rem;
                    text-align: right;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    background: #f8fafc;
                    position: relative;
                    overflow: hidden;
                    display: flex;
                    flex-direction: row;
                    align-items: center;
                    justify-content: center;
                    gap: 1.5rem;
                }

                .image-upload-area:hover {
                    border-color: #ec4899;
                    background: #fff1f2;
                }

                .image-preview {
                    width: 80px;
                    height: 80px;
                    border-radius: 14px;
                    object-fit: cover;
                    border: 3px solid white;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                }

                .btn-save-premium {
                    background: #ec4899;
                    color: white;
                    border: none;
                    border-radius: 16px;
                    padding: 1rem 2rem;
                    font-weight: 800;
                    font-size: 1.05rem;
                    transition: all 0.3s ease;
                    box-shadow: 0 10px 20px -5px rgba(236, 72, 153, 0.4);
                }

                .btn-save-premium:hover:not(:disabled) {
                    background: #db2777;
                    transform: translateY(-2px);
                    box-shadow: 0 15px 25px -5px rgba(236, 72, 153, 0.5);
                }

                .btn-save-premium:disabled {
                    opacity: 0.7;
                    cursor: not-allowed;
                }

                .btn-cancel-premium {
                    background: #f1f5f9;
                    color: #475569;
                    border: none;
                    border-radius: 16px;
                    padding: 1rem 1.5rem;
                    font-weight: 700;
                    transition: all 0.2s ease;
                }

                .btn-cancel-premium:hover {
                    background: #e2e8f0;
                    color: #0f172a;
                }
            `}</style>

            <div className="management-header">
                <div className="header-info-side">
                    <div className="header-icon-box">
                        <Truck size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="sub-title">إدارة شركات الشحن</h2>
                        <p className="sub-subtitle">تخصيص الخيارات المتاحة لعملائك</p>
                    </div>
                </div>

                <div className="header-actions-side">
                    <a className="action-btn-hub" onClick={() => fetchMethods()}>
                        <span className="text-nowrap">تحديث البيانات</span>
                        <RefreshCw size={17} className={isLoading ? 'fa-spin' : ''} />
                    </a>
                    <a className="action-btn-hub" onClick={() => navigate('/shipping')}>
                        <span className="text-nowrap">رجوع للرئيسية</span>
                        <ArrowRight size={18} />
                    </a>
                </div>
            </div>



            <div className="search-area-card mb-5">
                <div className="search-input-box">
                    <Search className="search-icon-pos" size={18} />
                    <input
                        type="text"
                        placeholder="البحث عن شركة شحن..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="d-flex align-items-center">
                    <button className="add-company-btn" onClick={() => openModal()}>
                        <Plus size={20} />
                        إضافة شركة شحن
                    </button>
                    <div className="refresh-circle-btn" onClick={() => fetchMethods()}>
                        <RefreshCw size={18} className={isLoading ? 'fa-spin' : ''} />
                    </div>
                </div>
            </div>

            {isLoading && methods.length === 0 ? (
                <div className="py-5">
                    <ChipLoader visible={isLoading} pageName="شركات الشحن" />
                </div>
            ) : isOffline && methods.length === 0 ? (
                <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '50vh' }}>
                    <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                    <h6 className="text-secondary">{error}</h6>
                    <button className="btn btn-primary btn-sm mt-3" onClick={() => fetchMethods()}>حاول مرة أخرى</button>
                </div>
            ) : (
                <div className="row g-4">
                    {filteredMethods.map((method) => (
                        <div key={method.id} className="col-12 col-md-6 col-lg-4">
                            <div className="method-card-premium">
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div className="company-logo-ring">
                                        {method.logoUrl ? (
                                            <img
                                                src={method.logoUrl.startsWith('http') ? method.logoUrl : BASE_URL + method.logoUrl}
                                                alt={method.name}
                                                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                            />
                                        ) : (
                                            <Truck size={30} className="text-pink opacity-50" />
                                        )}
                                    </div>
                                    <span className={`badge-premium ${method.isActive ? 'status-online' : 'status-offline'}`}>
                                        {method.isActive ? 'مفعل' : 'معطل'}
                                    </span>
                                </div>

                                <h5 className="fw-bold mb-2">{method.name}</h5>

                                <div className="mb-3">
                                    <div className="d-flex align-items-center gap-2 text-secondary small mb-1">
                                        <Clock size={14} />
                                        <span>مدة التوصيل: {method.deliveryTime || 'غير محدد'}</span>
                                    </div>
                                </div>

                                <div className="mt-auto">
                                    <div className="cost-display d-flex justify-content-between align-items-center mb-3">
                                        <div className="d-flex align-items-center gap-2">
                                            <DollarSign size={18} />
                                            <span>التكلفة الأساسية:</span>
                                        </div>
                                        <span>{method.baseCost.toLocaleString()} ج.م</span>
                                    </div>

                                    <div className="d-flex justify-content-center gap-2">
                                        <button className="btn btn-light-warning btn-sm p-2 rounded-3" onClick={() => openModal(method)}>
                                            <Edit2 size={16} />
                                        </button>
                                        <button className="btn btn-light-danger btn-sm p-2 rounded-3" onClick={() => handleDelete(method.id)}>
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {filteredMethods.length === 0 && (
                        <div className="col-12 text-center py-5 animate__animated animate__fadeIn">
                            <div className="text-secondary opacity-25 mb-4 d-flex justify-content-center">
                                <Truck size={120} strokeWidth={1} />
                            </div>
                            <p className="fw-bold text-dark fs-5 mb-2">لا يوجد نتائج لهذا البحث</p>
                            <p className="text-muted fw-bold opacity-75">جرب البحث بكلمات أخرى أو أضف شركة جديدة</p>
                        </div>
                    )}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-glass animate__animated animate__fadeInUp animate__faster">
                        <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
                            <div className="d-flex align-items-center gap-3">
                                <div className="bg-pink text-white p-2 rounded-3" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Truck size={22} />
                                </div>
                                <h5 className="fw-bold mb-0">{editingMethod ? 'تعديل بيانات الشركة' : 'إضافة شركة جديدة'}</h5>
                            </div>
                            <button className="btn-close" onClick={closeModal}></button>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="row g-3">
                                <div className="col-12 text-center mb-3">
                                    <label className="form-label-premium">شعار الشركة</label>
                                    <div
                                        className="image-upload-area"
                                        onClick={() => document.getElementById('logoInput')?.click()}
                                    >
                                        {imagePreview ? (
                                            <div className="d-flex align-items-center gap-3">
                                                <img src={imagePreview} alt="Preview" className="image-preview" />
                                                <div className="text-start">
                                                    <div className="text-pink fw-bold small">تم اختيار الصورة ✨</div>
                                                    <div className="text-secondary smaller">اضغط للتغيير</div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="bg-white p-2 rounded-circle shadow-sm">
                                                    <Plus size={24} className="text-pink" />
                                                </div>
                                                <div className="text-start">
                                                    <p className="mb-0 fw-bold text-dark small">اختر شعار الشركة</p>
                                                    <p className="mb-0 smaller text-secondary">PNG, JPG (Max 2MB)</p>
                                                </div>
                                            </div>
                                        )}
                                        <input
                                            type="file"
                                            id="logoInput"
                                            className="d-none"
                                            accept="image/*"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    setSelectedImage(file);
                                                    const reader = new FileReader();
                                                    reader.onloadend = () => {
                                                        setImagePreview(reader.result as string);
                                                    };
                                                    reader.readAsDataURL(file);
                                                }
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="col-12">
                                    <label className="form-label-premium">اسم شركة الشحن</label>
                                    <input
                                        {...register('name')}
                                        className={`form-control form-control-premium ${errors.name ? 'is-invalid border-danger' : ''}`}
                                        placeholder="مثل: Aramex, DHL"
                                    />
                                    {errors.name && <div className="invalid-feedback d-block fw-bold mt-1">{errors.name.message}</div>}
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label-premium">وقت التوصيل التقديري</label>
                                    <input
                                        {...register('deliveryTime')}
                                        className={`form-control form-control-premium ${errors.deliveryTime ? 'is-invalid border-danger' : ''}`}
                                        placeholder="مثل: 2-3 أيام"
                                    />
                                    {errors.deliveryTime && <div className="invalid-feedback d-block fw-bold mt-1">{errors.deliveryTime.message}</div>}
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label-premium">التكلفة الأساسية (ج.م)</label>
                                    <input
                                        type="number"
                                        {...register('baseCost')}
                                        className={`form-control form-control-premium ${errors.baseCost ? 'is-invalid border-danger' : ''}`}
                                        placeholder="35"
                                    />
                                    {errors.baseCost && <div className="invalid-feedback d-block fw-bold mt-1">{errors.baseCost.message}</div>}
                                </div>

                                <div className="col-12 mt-2">
                                    <div className="form-check form-switch px-3 py-2 bg-white rounded-4 d-flex align-items-center justify-content-between border-2 border-dashed border-light shadow-sm">
                                        <label className="form-check-label fw-bold text-dark" htmlFor="isActiveSwitch">تفعيل الشركة للعملاء</label>
                                        <input
                                            {...register('isActive')}
                                            className="form-check-input ms-0"
                                            type="checkbox"
                                            id="isActiveSwitch"
                                            style={{ width: '50px', height: '25px', cursor: 'pointer' }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {editingMethod && (
                                <div className="audit-box mt-3">
                                    <div className="row g-2 text-center smaller fw-600">
                                        <div className="col-6 border-end">
                                            <div className="text-secondary mb-1">انشئ بواسطة</div>
                                            <div className="d-flex align-items-center justify-content-center gap-1 text-dark">
                                                <User size={12} className="text-pink" />
                                                <span
                                                    className="audit-link"
                                                    onClick={() => navigate(`/users-management/users-list/${editingMethod.createdById}`)}
                                                    title="التوجه لبروفايل المستخدم"
                                                >
                                                    {editingMethod.createdBy || 'غير معروف'}
                                                </span>
                                            </div>
                                            <div className="text-muted smaller">
                                                {editingMethod.createdAt ? new Date(editingMethod.createdAt).toLocaleDateString('ar-EG') : ''}
                                            </div>
                                        </div>
                                        <div className="col-6">
                                            <div className="text-secondary mb-1">آخر تعديل</div>
                                            <div className="d-flex align-items-center justify-content-center gap-1 text-dark">
                                                <Edit2 size={12} className="text-pink" />
                                                <span
                                                    className="audit-link"
                                                    onClick={() => navigate(`/users-management/users-list/${editingMethod.lastModifiedById}`)}
                                                    title="التوجه لبروفايل المستخدم"
                                                >
                                                    {editingMethod.lastModifiedBy || '---'}
                                                </span>
                                            </div>
                                            <div className="text-muted smaller">
                                                {editingMethod.lastModifiedAt ? new Date(editingMethod.lastModifiedAt).toLocaleDateString('ar-EG') : ''}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="d-flex gap-2 mt-4">
                                <button type="submit" className="btn-save-premium flex-grow-1" disabled={isSubmitting}>
                                    {isSubmitting ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                                </button>
                                <button type="button" className="btn-cancel-premium px-4" onClick={closeModal}>إلغاء</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
