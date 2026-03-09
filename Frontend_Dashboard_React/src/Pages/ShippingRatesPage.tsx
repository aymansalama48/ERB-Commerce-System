import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Edit2, Trash2, ArrowRight, RefreshCw, Truck, Plus, Search, DollarSign, MapPin, Coins, User, Info } from 'lucide-react';
import ChipLoader from "../components/ChipLoader";
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Swal from "sweetalert2"
import type {
    VmShippingRate,
    VmShippingRateTable,
    VmShippingRateRequest,
    VmLookup
} from '../api/ShippingApi'
import {
    getAllRates,
    getRateById,
    saveRate,
    deleteRate,
    getShippingLookups,
} from '../api/ShippingApi'

// ============================================
// مخطط التحقق من البيانات (Validation Schema)
// ============================================
const rateSchema = z.object({
    shippingMethodId: z.coerce.number().min(1, 'يرجى اختيار شركة الشحن.'),
    shippingZoneId: z.coerce.number().min(1, 'يرجى اختيار منطقة الشحن.'),
    rateCost: z.string().min(1, 'قيمة التكلفة مطلوبة.').refine((v) => !isNaN(Number(v)), 'يرجى إدخال أرقام صحيحة.').transform(Number),
    freeThreshold: z.coerce.number().min(0, 'قيمة الحد الأدنى يجب أن تكون 0 أو أكثر.').default(0),
});

type RateFormValues = z.infer<typeof rateSchema>;



export default function ShippingRatesPage() {
    const navigate = useNavigate();
    const [rates, setRates] = useState<VmShippingRateTable[]>([])
    const [methods, setMethods] = useState<VmLookup[]>([])
    const [zones, setZones] = useState<VmLookup[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingRate, setEditingRate] = useState<VmShippingRate | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [isOffline, setIsOffline] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<RateFormValues>({
        resolver: zodResolver(rateSchema) as any,
        defaultValues: {
            shippingMethodId: 0,
            shippingZoneId: 0,
            rateCost: 0,
            freeThreshold: 0,
        }
    });

    const fetchRates = async (query: string = '') => {
        setIsLoading(true);
        setIsOffline(false);
        setError(null);
        try {
            const data = await getAllRates(query);
            setRates(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching rates:', err);
            setIsOffline(true);
            setError('تعذر تحميل بيانات أسعار الشحن، تأكد من الاتصال بالسيرفر');
            setRates([]);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchSelectors = async () => {
        try {
            const data = await getShippingLookups();
            setMethods(data.methods || []);
            setZones(data.zones || []);
        } catch (err) {
            console.error('Error fetching selectors:', err);
        }
    };

    useEffect(() => {
        fetchSelectors();
    }, []);

    // تأثير البحث مع التأخير (Debounce) لتقليل الطلبات للسيرفر
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchRates(searchQuery);
        },);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const openModal = async (rate: VmShippingRateTable | null = null) => {
        if (rate) {
            try {
                setIsLoading(true);
                // جلب التفاصيل الكاملة (بما في ذلك حقول الرقابة)
                const fullRate = await getRateById(rate.id);
                setEditingRate(fullRate);
                reset({
                    shippingMethodId: fullRate.shippingMethodId,
                    shippingZoneId: fullRate.shippingZoneId,
                    rateCost: fullRate.rateCost,
                    freeThreshold: fullRate.freeThreshold || 0,
                });
            } catch (err) {
                console.error("Error fetching rate details:", err);
                Swal.fire("خطأ", "تعذر جلب تفاصيل التسعيرة", "error");
                return;
            } finally {
                setIsLoading(false);
            }
        } else {
            setEditingRate(null);
            reset({
                shippingMethodId: 0,
                shippingZoneId: 0,
                rateCost: 0,
                freeThreshold: 0,
            });
        }
        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false);
        setEditingRate(null);
    }

    const onSubmit: SubmitHandler<RateFormValues> = async (values) => {
        if (isOffline) {
            Swal.fire("تنبيه", "أنت في وضع العرض (Offline)، لا يمكن الحفظ للسيرفر.", "info");
            return;
        }
        try {
            const model: VmShippingRateRequest = {
                id: editingRate ? editingRate.id : 0,
                shippingMethodId: Number(values.shippingMethodId),
                shippingZoneId: Number(values.shippingZoneId),
                rateCost: Number(values.rateCost),
                freeThreshold: Number(values.freeThreshold),
            };
            const result = await saveRate(model);
            if (result.success) {
                Swal.fire('تم الحفظ', result.message || 'تم حفظ بيانات التسعيرة بنجاح', 'success');
                fetchRates(searchQuery);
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
        if (isOffline) return;
        const result = await Swal.fire({
            title: 'هل أنت متأكد؟',
            text: "سيتم نقل هذه التسعيرة إلى سلة المحذوفات.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#f43f5e',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'نعم، احذفها!',
            cancelButtonText: 'إلغاء'
        });

        if (result.isConfirmed) {
            try {
                const res = await deleteRate(id);
                if (res.success) {
                    Swal.fire('تم الحذف', 'تم حذف التسعيرة بنجاح', 'success');
                    fetchRates(searchQuery);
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


    return (
        <div className="container-fluid py-4" style={{ direction: 'rtl', minHeight: '100vh', fontFamily: "'Amiri', serif" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');
                
                body { background: #fdfdfd; }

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
                    background: #f43f5e;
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
                    box-shadow: 0 4px 15px -3px rgba(244, 63, 94, 0.4);
                }
                .add-company-btn:hover {
                    box-shadow: 0 10px 20px -5px rgba(244, 63, 94, 0.5);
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
                    color: #f43f5e;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
                }
                .refresh-circle-btn:hover {
                    background: #fff1f2;
                    transform: rotate(180deg);
                }

                .rate-table-box {
                    background: white;
                    border-radius: 28px;
                    border: 1px solid #f1f5f9;
                    overflow: hidden;
                    box-shadow: 0 10px 40px -20px rgba(0,0,0,0.05);
                }
                .rate-table-box thead th {
                    background: #f9fafb;
                    padding: 1.25rem 1rem;
                    color: #475569;
                    font-weight: 800;
                    font-size: 0.9rem;
                    border-bottom: 2px solid #f1f5f9;
                    text-align: center;
                }
                .rate-table-box tbody td {
                    padding: 1rem;
                    vertical-align: middle;
                    border-bottom: 1px solid #f8fafc;
                    color: #1e293b;
                    font-weight: 600;
                    text-align: center;
                }
                .rate-table-box tbody tr:hover {
                    background: #fff1f211;
                }

                .cost-tag {
                    background: #fff1f2;
                    color: #be123c;
                    padding: 0.4rem 0.8rem;
                    border-radius: 12px;
                    font-weight: 700;
                    font-size: 0.95rem;
                }

                .threshold-tag {
                    background: #dcfce7;
                    color: #166534;
                    padding: 0.4rem 0.8rem;
                    border-radius: 12px;
                    font-weight: 700;
                    font-size: 0.9rem;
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
                    max-width: 600px;
                    box-shadow: 0 40px 100px -20px rgba(0,0,0,0.25);
                    position: relative;
                }

                .form-label-premium {
                    color: #0f172a;
                    font-weight: 700;
                    font-size: 0.9rem;
                    margin-bottom: 0.4rem;
                    display: block;
                    text-align: right;
                    direction: rtl;
                }

                .form-control-premium {
                    background: #ffffff !important;
                    border: 2px solid #e2e8f0 !important;
                    border-radius: 14px !important;
                    padding: 0.7rem 1rem !important;
                    font-weight: 600 !important;
                    color: #1e293b !important;
                    transition: all 0.2s ease;
                    direction: rtl !important;
                    text-align: right !important;
                }

                .form-control-premium:focus {
                    border-color: #f43f5e !important;
                    box-shadow: 0 0 0 4px rgba(244, 63, 94, 0.1) !important;
                    outline: none;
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
                    color: #f43f5e !important;
                    text-decoration: underline;
                }

                .btn-save-premium {
                    background: #f43f5e;
                    color: white;
                    border: none;
                    border-radius: 16px;
                    padding: 0.9rem 2rem;
                    font-weight: 800;
                    font-size: 1.05rem;
                    transition: all 0.3s ease;
                    box-shadow: 0 10px 20px -5px rgba(244, 63, 94, 0.4);
                }

                .btn-save-premium:hover:not(:disabled) {
                    background: #e11d48;
                    transform: translateY(-2px);
                    box-shadow: 0 15px 25px -5px rgba(244, 63, 94, 0.5);
                }

                .btn-cancel-premium {
                    background: #f1f5f9;
                    color: #475569;
                    border: none;
                    border-radius: 14px;
                    padding: 0.9rem 1.5rem;
                    font-weight: 700;
                    transition: all 0.2s ease;
                }
            `}</style>

            <div className="management-header">
                <div className="header-info-side">
                    <div className="header-icon-box">
                        <DollarSign size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="sub-title">تسعير خدمات التوصيل</h2>
                        <p className="sub-subtitle">ربط الشركات والمناطق بقوالب سعرية</p>
                    </div>
                </div>

                <div className="header-actions-side">
                    <a className="action-btn-hub" onClick={() => fetchRates(searchQuery)}>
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
                        placeholder="البحث عن (اسم الشركة أو المنطقة)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="d-flex align-items-center">
                    <button className="add-company-btn" onClick={() => openModal()}>
                        <Plus size={20} />
                        إضافة سعر
                    </button>
                    <div className="refresh-circle-btn" onClick={() => fetchRates(searchQuery)}>
                        <RefreshCw size={18} className={isLoading ? 'fa-spin' : ''} />
                    </div>
                </div>
            </div>

            <div className="rate-table-box table-responsive">
                <table className="table mb-0">
                    <thead>
                        <tr>
                            <th>الشركة</th>
                            <th>المنطقة الجغرافية</th>
                            <th>التكلفة الأساسية للشركه</th>
                            <th>تكلفة المنطقة</th>
                            <th>الإجمالي</th>
                            <th>شحن مجاني من مبلغ</th>
                            <th>الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading && rates.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="py-5">
                                    <ChipLoader visible={isLoading} pageName="أسعار الشحن" />
                                </td>
                            </tr>
                        ) : isOffline && rates.length === 0 ? (
                            <tr>
                                <td colSpan={7}>
                                    <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '30vh' }}>
                                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                                        <h6 className="text-secondary">{error}</h6>
                                        <button className="btn btn-primary btn-sm mt-3" onClick={() => fetchRates(searchQuery)}>حاول مرة أخرى</button>
                                    </div>
                                </td>
                            </tr>
                        ) : rates.length > 0 ? (
                            rates.map(rate => (
                                <tr key={rate.id}>
                                    <td>
                                        <div className="d-flex align-items-center justify-content-center gap-2">
                                            <Truck size={16} className="text-pink" />
                                            <span className="fw-bold">{rate.methodName}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="d-flex align-items-center justify-content-center gap-2">
                                            <MapPin size={16} className="text-secondary" />
                                            <span>{rate.zoneName}</span>
                                        </div>
                                    </td>
                                    <td><span className="text-muted fw-bold">{(rate.baseCost || 0).toLocaleString()} ج.م</span></td>
                                    <td><span className="text-primary fw-bold">{(rate.rateCost || 0).toLocaleString()} ج.م</span></td>
                                    <td><span className="cost-tag">{(rate.totalCost || 0).toLocaleString()} ج.م</span></td>
                                    <td>
                                        {rate.freeThreshold && rate.freeThreshold > 0 ? (
                                            <span className="threshold-tag">{rate.freeThreshold.toLocaleString()} ج.م</span>
                                        ) : (
                                            <span className="text-muted opacity-50">غير مفعل</span>
                                        )}
                                    </td>
                                    <td>
                                        <div className="d-flex justify-content-center gap-2">
                                            <button className="btn btn-light-warning btn-sm p-2 rounded-3" onClick={() => openModal(rate)}>
                                                <Edit2 size={16} />
                                            </button>
                                            <button className="btn btn-light-danger btn-sm p-2 rounded-3" onClick={() => handleDelete(rate.id)}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={7}>
                                    <div className="text-center py-5 animate__animated animate__fadeIn">
                                        <div className="text-secondary opacity-25 mb-4 d-flex justify-content-center">
                                            <Coins size={80} strokeWidth={1} />
                                        </div>
                                        <p className="fw-bold text-dark fs-5 mb-1">لا يوجد تسعيرة بهذا البحث</p>
                                        <p className="text-muted fw-bold opacity-75">جرب البحث بكلمات أخرى أو أضف سعر جديد</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-glass animate__animated animate__fadeInUp animate__faster text-start">
                        <div className="d-flex align-items-center gap-3 mb-4">
                            <div className="bg-pink text-white p-2 rounded-3" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <DollarSign size={22} />
                            </div>
                            <h5 className="fw-bold mb-0 text-dark">إدارة تسعيرة الشحن</h5>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="row g-3 text-end">
                                <div className="col-md-6" style={{ direction: 'rtl' }}>
                                    <label className="form-label-premium">اختر شركة الشحن</label>
                                    <select
                                        {...register('shippingMethodId')}
                                        className={`form-select form-control-premium ${errors.shippingMethodId ? 'is-invalid border-danger' : ''}`}
                                    >
                                        <option value={0}>اختر الشركة...</option>
                                        {methods.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                                    </select>
                                    {errors.shippingMethodId && <div className="invalid-feedback d-block fw-bold mt-1 text-end">{errors.shippingMethodId.message}</div>}
                                </div>
                                <div className="col-md-6" style={{ direction: 'rtl' }}>
                                    <label className="form-label-premium">اختر منطقة الشحن</label>
                                    <select
                                        {...register('shippingZoneId')}
                                        className={`form-select form-control-premium ${errors.shippingZoneId ? 'is-invalid border-danger' : ''}`}
                                    >
                                        <option value={0}>اختر المنطقة...</option>
                                        {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                                    </select>
                                    {errors.shippingZoneId && <div className="invalid-feedback d-block fw-bold mt-1 text-end">{errors.shippingZoneId.message}</div>}
                                </div>
                                <div className="col-12" style={{ direction: 'rtl' }}>
                                    <label className="form-label-premium">قيمة التكلفة للمنطقة(ج.م)</label>
                                    <input
                                        type="number"
                                        {...register('rateCost')}
                                        className={`form-control form-control-premium ${errors.rateCost ? 'is-invalid border-danger' : ''}`}
                                        placeholder="مثلاً: 35"
                                    />
                                    {errors.rateCost && <div className="invalid-feedback d-block fw-bold mt-1 text-end">{errors.rateCost.message}</div>}
                                </div>
                                <div className="col-12" style={{ direction: 'rtl' }}>
                                    <label className="form-label-premium">شحن مجاني عند طلب بمبلغ (ج.م)</label>
                                    <input
                                        type="number"
                                        {...register('freeThreshold')}
                                        className={`form-control form-control-premium ${errors.freeThreshold ? 'is-invalid border-danger' : ''}`}
                                        placeholder="مثلاً: 1000 (0 إذا كان غير مفعل)"
                                    />
                                    {errors.freeThreshold && <div className="invalid-feedback d-block fw-bold mt-1 text-end">{errors.freeThreshold.message}</div>}
                                    <small className="text-secondary mt-1 d-block opacity-75 text-end">
                                        <Info size={12} className="ms-1" />
                                        أدخل اصفراً إذا كنت لا ترغب في توفير شحن مجاني لهذه الشركة والمنطقة.
                                    </small>
                                </div>
                            </div>

                            {editingRate && (
                                <div className="audit-box mt-3">
                                    <div className="row g-2 text-center smaller fw-600">
                                        <div className="col-6 border-end">
                                            <div className="text-secondary mb-1">انشئ بواسطة</div>
                                            <div className="d-flex align-items-center justify-content-center gap-1 text-dark">
                                                <User size={12} className="text-pink" />
                                                {editingRate.createdById ? (
                                                    <span
                                                        className="audit-link"
                                                        onClick={() => navigate(`/users-management/users-list/${editingRate.createdById}`)}
                                                        title="التوجه لبروفايل المستخدم"
                                                    >
                                                        {editingRate.createdBy || 'غير معروف'}
                                                    </span>
                                                ) : (
                                                    <span style={{ color: '#64748b' }}>
                                                        {editingRate.createdBy || 'غير معروف'}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-muted smaller">
                                                {editingRate.createdAt ? new Date(editingRate.createdAt).toLocaleDateString('ar-EG') : ''}
                                            </div>
                                        </div>
                                        <div className="col-6">
                                            <div className="text-secondary mb-1">آخر تعديل</div>
                                            <div className="d-flex align-items-center justify-content-center gap-1 text-dark">
                                                <Edit2 size={12} className="text-pink" />
                                                {editingRate.lastModifiedById ? (
                                                    <span
                                                        className="audit-link"
                                                        onClick={() => navigate(`/users-management/users-list/${editingRate.lastModifiedById}`)}
                                                        title="التوجه لبروفايل المستخدم"
                                                    >
                                                        {editingRate.lastModifiedBy || '---'}
                                                    </span>
                                                ) : (
                                                    <span style={{ color: '#64748b' }}>
                                                        {editingRate.lastModifiedBy || '---'}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-muted smaller">
                                                {editingRate.lastModifiedAt ? new Date(editingRate.lastModifiedAt).toLocaleDateString('ar-EG') : ''}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="d-flex gap-2 mt-4">
                                <button type="submit" className="btn-save-premium flex-grow-1" disabled={isSubmitting}>
                                    {isSubmitting ? 'جاري الحفظ...' : 'حفظ بيانات التسعيرة'}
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
