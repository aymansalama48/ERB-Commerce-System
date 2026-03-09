import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Edit2, Trash2, ArrowRight, RefreshCw, MapPin, Plus, Search, Globe, Info, User, Layers } from 'lucide-react'
import ChipLoader from "../components/ChipLoader";
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Swal from "sweetalert2"
import type {
    VmShippingZone,
    VmShippingZoneTable,
    VmShippingZoneRequest
} from '../api/ShippingApi'
import {
    getAllZones,
    getZoneById,
    saveZone,
    deleteZone,
} from '../api/ShippingApi'

// ============================================
// مخطط التحقق من البيانات (Validation Schema)
// ============================================
const zoneSchema = z.object({
    zoneName: z.string().min(1, 'اسم منطقة الشحن مطلوب.'),
    description: z.string().optional().nullable(),
    isActive: z.boolean(),
});

type ZoneFormValues = z.infer<typeof zoneSchema>;



export default function ShippingZonesPage() {
    const navigate = useNavigate();
    const [zones, setZones] = useState<VmShippingZoneTable[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingZone, setEditingZone] = useState<VmShippingZone | null>(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [isOffline, setIsOffline] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<ZoneFormValues>({
        resolver: zodResolver(zoneSchema) as any,
        defaultValues: {
            zoneName: '',
            description: '',
            isActive: true,
        }
    });

    const fetchZones = async (query: string = '') => {
        setIsLoading(true);
        setIsOffline(false);
        setError(null);
        try {
            const data = await getAllZones(query);
            setZones(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching zones:', err);
            setIsOffline(true);
            setError('تعذر تحميل بيانات مناطق الشحن، تأكد من الاتصال بالسيرفر');
            setZones([]);
        } finally {
            setIsLoading(false);
        }
    };

    // تأثير البحث مع التأخير (Debounce) لتقليل الطلبات للسيرفر
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchZones(searchQuery);
        },);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const openModal = async (zone: VmShippingZoneTable | null = null) => {
        if (zone) {
            try {
                setIsLoading(true);
                // جلب التفاصيل الكاملة (بما في ذلك حقول الرقابة والوصف الكامل)
                const fullZone = await getZoneById(zone.id);
                setEditingZone(fullZone);
                reset({
                    zoneName: fullZone.zoneName,
                    description: fullZone.description || '',
                    isActive: fullZone.isActive,
                });
            } catch (err) {
                console.error("Error fetching zone details:", err);
                Swal.fire("خطأ", "تعذر جلب تفاصيل المنطقة", "error");
                return;
            } finally {
                setIsLoading(false);
            }
        } else {
            setEditingZone(null);
            reset({
                zoneName: '',
                description: '',
                isActive: true,
            });
        }
        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false);
        setEditingZone(null);
    }

    const onSubmit: SubmitHandler<ZoneFormValues> = async (values) => {
        if (isOffline) {
            Swal.fire("تنبيه", "أنت في وضع العرض، لا يمكن الحفظ للسيرفر.", "info");
            return;
        }
        try {
            const model: VmShippingZoneRequest = {
                id: editingZone ? editingZone.id : 0,
                zoneName: values.zoneName,
                description: values.description,
                isActive: values.isActive,
            };
            const result = await saveZone(model);
            if (result.success) {
                Swal.fire('تم الحفظ', result.message || 'تم حفظ المنطقة بنجاح', 'success');
                fetchZones(searchQuery);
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
            Swal.fire("تنبيه", "أنت في وضع العرض، لا يمكن الحذف من السيرفر.", "info");
            return;
        }
        const result = await Swal.fire({
            title: 'هل أنت متأكد؟',
            text: "تأكد أنه لا يمكن حذف منطقة مرتبطة بعناوين عملاء.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#f43f5e',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'نعم، احذفها!',
            cancelButtonText: 'إلغاء'
        });

        if (result.isConfirmed) {
            try {
                const res = await deleteZone(id);
                if (res.success) {
                    Swal.fire('تم الحذف', 'تم حذف المنطقة بنجاح', 'success');
                    fetchZones(searchQuery);
                } else {
                    Swal.fire('تحذير', res.message || 'تعذر الحذف', 'warning');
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

                .zone-card-premium {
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
                .zone-card-premium:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 20px 40px -20px rgba(0,0,0,0.1);
                    border-color: #f43f5e33;
                }

                .zone-icon-box {
                    width: 60px;
                    height: 60px;
                    background: #fff1f2;
                    border-radius: 18px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #f43f5e;
                    margin-bottom: 1.25rem;
                }

                .badge-premium {
                    padding: 0.35rem 0.8rem;
                    border-radius: 12px;
                    font-size: 0.75rem;
                    font-weight: 700;
                }
                .status-online { background: #dcfce7; color: #166534; }
                .status-offline { background: #fee2e2; color: #991b1b; }

                .stats-display-mini {
                    background: #f8fafc;
                    padding: 0.75rem 1rem;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    font-size: 0.9rem;
                    color: #475569;
                    border: 1px solid #f1f5f9;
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

                .form-label-premium {
                    color: #0f172a;
                    font-weight: 700;
                    font-size: 0.9rem;
                    margin-bottom: 0.4rem;
                    display: block;
                }

                .form-control-premium {
                    background: #ffffff !important;
                    border: 2px solid #e2e8f0 !important;
                    border-radius: 14px !important;
                    padding: 0.7rem 1rem !important;
                    font-weight: 600 !important;
                    color: #1e293b !important;
                    transition: all 0.2s ease;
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
                        <Globe size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="sub-title">إدارة مناطق الشحن</h2>
                        <p className="sub-subtitle">توزيع جغرافي ذكي لخدماتك</p>
                    </div>
                </div>

                <div className="header-actions-side">
                    <a className="action-btn-hub" onClick={() => fetchZones(searchQuery)}>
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
                        placeholder="البحث عن منطقة شحن (مثلاً: القاهرة، الإسكندرية)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="d-flex align-items-center">
                    <button className="add-company-btn" onClick={() => openModal()}>
                        <Plus size={20} />
                        إضافة منطقة
                    </button>
                    <div className="refresh-circle-btn" onClick={() => fetchZones(searchQuery)}>
                        <RefreshCw size={18} className={isLoading ? 'fa-spin' : ''} />
                    </div>
                </div>
            </div>

            {isLoading && zones.length === 0 ? (
                <div className="py-5">
                    <ChipLoader visible={isLoading} pageName="مناطق الشحن" />
                </div>
            ) : isOffline && zones.length === 0 ? (
                <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '50vh' }}>
                    <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                    <h6 className="text-secondary">{error}</h6>
                    <button className="btn btn-primary btn-sm mt-3" onClick={() => fetchZones(searchQuery)}>حاول مرة أخرى</button>
                </div>
            ) : (
                <div className="row g-4">
                    {zones.map((zone) => (
                        <div key={zone.id} className="col-12 col-md-6 col-lg-4">
                            <div className="zone-card-premium">
                                <div className="d-flex justify-content-between align-items-start">
                                    <div className="zone-icon-box">
                                        <MapPin size={28} />
                                    </div>
                                    <span className={`badge-premium ${zone.isActive ? 'status-online' : 'status-offline'}`}>
                                        {zone.isActive ? 'مفعلة' : 'معطلة'}
                                    </span>
                                </div>

                                <h5 className="fw-bold mb-2">{zone.zoneName}</h5>
                                <p className="text-secondary small mb-3 line-clamp-2" style={{ height: '2.5rem', overflow: 'hidden' }}>
                                    {zone.description || 'لا يوجد وصف متاح لهذه المنطقة.'}
                                </p>

                                <div className="d-flex flex-column gap-2 mb-4">
                                    <div className="stats-display-mini">
                                        <div className="d-flex align-items-center gap-2">
                                            <Info size={14} className="text-pink" />
                                            <span>العناوين المتصلة:</span>
                                        </div>
                                        <span className="fw-bold text-dark">{zone.connectedAddresses}</span>
                                    </div>
                                    <div className="stats-display-mini">
                                        <div className="d-flex align-items-center gap-2">
                                            <Layers size={14} className="text-pink" />
                                            <span>خطط الأسعار:</span>
                                        </div>
                                        <span className="fw-bold text-dark">{zone.connectedRatesCount}</span>
                                    </div>
                                </div>

                                <div className="mt-auto d-flex justify-content-center gap-2">
                                    <button className="btn btn-light-warning btn-sm p-2 rounded-3" onClick={() => openModal(zone)}>
                                        <Edit2 size={16} />
                                    </button>
                                    <button className="btn btn-light-danger btn-sm p-2 rounded-3" onClick={() => handleDelete(zone.id)}>
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {zones.length === 0 && (
                        <div className="col-12 text-center py-5 animate__animated animate__fadeIn">
                            <div className="text-secondary opacity-25 mb-4 d-flex justify-content-center">
                                <MapPin size={120} strokeWidth={1} />
                            </div>
                            <p className="fw-bold text-dark fs-5 mb-1">لم نجد أي منطقة بهذا الاسم</p>
                            <p className="text-muted fw-bold opacity-75">تأكد من كتابة الاسم بشكل صحيح أو أضف واحدة جديدة</p>
                        </div>
                    )}
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-glass animate__animated animate__fadeInUp animate__faster">
                        <div className="d-flex align-items-center gap-3 mb-3">
                            <div className="bg-pink text-white p-2 rounded-3" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <MapPin size={22} />
                            </div>
                            <h5 className="fw-bold mb-0">{editingZone ? 'تعديل بيانات المنطقة' : 'إضافة منطقة جديدة'}</h5>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="row g-3">
                                <div className="col-12">
                                    <label className="form-label-premium">اسم المنطقة</label>
                                    <input
                                        {...register('zoneName')}
                                        className={`form-control form-control-premium ${errors.zoneName ? 'is-invalid border-danger' : ''}`}
                                        placeholder="مثل: القاهرة، الدلتا، الخليج العربي"
                                    />
                                    {errors.zoneName && <div className="invalid-feedback d-block fw-bold mt-1">{errors.zoneName.message}</div>}
                                </div>

                                <div className="col-12">
                                    <label className="form-label-premium">وصف مختصر (نبذة)</label>
                                    <textarea
                                        {...register('description')}
                                        className="form-control form-control-premium"
                                        rows={3}
                                        placeholder="اكتب وصفاً جغرافياً للمنطقة أو الملاحظات الهامة..."
                                    />
                                </div>

                                <div className="col-12 mt-2">
                                    <div className="form-check form-switch px-3 py-2 bg-white rounded-4 d-flex align-items-center justify-content-between border-2 border-dashed border-light shadow-sm">
                                        <label className="form-check-label fw-bold text-dark" htmlFor="isActiveZoneSwitch">تفعيل هذه المنطقة الآن</label>
                                        <input
                                            {...register('isActive')}
                                            className="form-check-input ms-0"
                                            type="checkbox"
                                            id="isActiveZoneSwitch"
                                            style={{ width: '50px', height: '25px', cursor: 'pointer' }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {editingZone && (
                                <div className="audit-box mt-3">
                                    <div className="row g-2 text-center smaller fw-600">
                                        <div className="col-6 border-end">
                                            <div className="text-secondary mb-1">انشئ بواسطة</div>
                                            <div className="d-flex align-items-center justify-content-center gap-1 text-dark">
                                                <User size={12} className="text-pink" />
                                                <span
                                                    className="audit-link"
                                                    onClick={() => navigate(`/users-management/users-list/${editingZone.createdById}`)}
                                                    title="التوجه لبروفايل المستخدم"
                                                >
                                                    {editingZone.createdBy || 'غير معروف'}
                                                </span>
                                            </div>
                                            <div className="text-muted smaller">
                                                {editingZone.createdAt ? new Date(editingZone.createdAt).toLocaleDateString('ar-EG') : ''}
                                            </div>
                                        </div>
                                        <div className="col-6">
                                            <div className="text-secondary mb-1">آخر تعديل</div>
                                            <div className="d-flex align-items-center justify-content-center gap-1 text-dark">
                                                <Edit2 size={12} className="text-pink" />
                                                <span
                                                    className="audit-link"
                                                    onClick={() => navigate(`/users-management/users-list/${editingZone.lastModifiedById}`)}
                                                    title="التوجه لبروفايل المستخدم"
                                                >
                                                    {editingZone.lastModifiedBy || '---'}
                                                </span>
                                            </div>
                                            <div className="text-muted smaller">
                                                {editingZone.lastModifiedAt ? new Date(editingZone.lastModifiedAt).toLocaleDateString('ar-EG') : ''}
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
