import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Edit2, Trash2, ArrowLeft, RotateCw } from 'lucide-react'
import ChipLoader from "../components/ChipLoader";

import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import * as CouponApi from '../api/CouponApi'
import Swal from "sweetalert2"

// ============================================
// الواجهات (Interfaces) - متوافقة مع TbDiscountCode و API
// ============================================
interface Coupon {
    id: number
    code: string
    discountPercentage: number
    expiryDate: string
    usageLimit: number | null
    currentUsageCount: number
    isUsedOncePerUser: boolean
    isActive: boolean
    isExpired: boolean
    isExhausted: boolean
    statusDisplay: string
    createdAt: string
    // حقول الرقابة (Audit Fields)
    createdBy?: string;
    createdById?: string;
    lastModifiedBy?: string | null;
    lastModifiedById?: string | null;
    lastModifiedAt?: string | null;
}

// ============================================
// مخطط التحقق من البيانات (Validation Schema)
// ============================================
const couponSchema = z.object({
    code: z.string()
        .min(1, 'كود الخصم مطلوب.')
        .max(50, 'كود الخصم يجب أن لا يتجاوز 50 حرفاً.'),
    discountPercentage: z.any()
        .refine((val) => val !== "" && val !== null && val !== undefined, { message: "نسبة الخصم مطلوبة." })
        .transform((val) => Number(val))
        .refine((val) => !isNaN(val), { message: "يجب إدخال نسبة الخصم." })
        .refine((val) => val >= 0, "النسبة يجب أن تكون 0% على الأقل.")
        .refine((val) => val <= 100, "النسبة يجب أن تكون 100% كحد أقصى."),
    expiryDate: z.string()
        .min(1, 'يرجى تحديد تاريخ انتهاء صلاحية الكوبون.')
        .refine(val => val !== "", 'تاريخ الانتهاء مطلوب ولا يمكن تركه فارغاً.'),
    usageLimit: z.any().transform(val => (val === "" || val === null) ? null : Number(val)),
    isUsedOncePerUser: z.boolean(),
    isActive: z.boolean(),
});

type CouponFormValues = {
    code: string;
    discountPercentage: number;
    expiryDate: string;
    usageLimit: number | null;
    isUsedOncePerUser: boolean;
    isActive: boolean;
};

// ============================================
// المكون الرئيسي
// ============================================
export default function CouponsPage() {
    const navigate = useNavigate();
    // ============================================
    // الحالات (States)
    // ============================================
    const [coupons, setCoupons] = useState<Coupon[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [showModal, setShowModal] = useState(false)
    const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null)
    const [stats, setStats] = useState({ total: 0, active: 0, expired: 0 })

    // حالات الفلترة والبحث المتقدمة
    const [searchQuery, setSearchQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all') // IsActive
    const [minDiscount, setMinDiscount] = useState<string>('')
    const [maxDiscount, setMaxDiscount] = useState<string>('')
    const [expiryFilter, setExpiryFilter] = useState<'all' | 'active' | 'expired'>('all')
    const [capacityFilter, setCapacityFilter] = useState<'all' | 'available' | 'exhausted'>('all')
    const [usageFilter, setUsageFilter] = useState<'all' | 'single' | 'multi'>('all') // isSingleUse

    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [pageSize, setPageSize] = useState(10);

    const resetFilters = () => {
        setSearchQuery('')
        setStatusFilter('all')
        setMinDiscount('')
        setMaxDiscount('')
        setExpiryFilter('all')
        setCapacityFilter('all')
        setUsageFilter('all')
        setCurrentPage(1)
    }

    // ============================================
    // React Hook Form Configuration
    // ============================================
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<CouponFormValues>({
        resolver: zodResolver(couponSchema),
        defaultValues: {
            code: '',
            discountPercentage: 0,
            expiryDate: new Date().toISOString().split('T')[0],
            usageLimit: null,
            isUsedOncePerUser: false,
            isActive: true
        }
    });

    // ============================================
    // وظائف التعامل مع الـ Modal
    // ============================================
    const openModal = async (coupon: Coupon | null = null) => {
        if (coupon) {
            setIsLoading(true);
            try {
                const fullCoupon = await CouponApi.getCouponById(coupon.id);

                setEditingCoupon(fullCoupon);
                reset({
                    code: fullCoupon.code,
                    discountPercentage: fullCoupon.discountPercentage,
                    expiryDate: fullCoupon.expiryDate ? fullCoupon.expiryDate.split('T')[0] : '',
                    usageLimit: fullCoupon.usageLimit,
                    isUsedOncePerUser: fullCoupon.useOncePerCustomer ?? fullCoupon.isUsedOncePerUser,
                    isActive: fullCoupon.isActive
                });
                setShowModal(true);
            } catch (err) {
                console.error("Error fetching coupon details:", err);
                Swal.fire("خطأ", "تعذر جلب تفاصيل كود الخصم من السيرفر", "error");
            } finally {
                setIsLoading(false);
            }
        } else {
            setEditingCoupon(null);
            reset({
                code: '',
                discountPercentage: 0,
                expiryDate: new Date().toISOString().split('T')[0],
                usageLimit: null,
                isUsedOncePerUser: false,
                isActive: true
            });
            setShowModal(true);
        }
    }
    const closeModal = () => {
        setShowModal(false);
        setEditingCoupon(null);
    }

    // ============================================
    // 🔗 API: جلب البيانات (GET) مع الفلترة
    // ============================================
    const fetchCoupons = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const params: CouponApi.VmCouponParams = {
                pageNumber: currentPage,
                pageSize: pageSize
            };
            if (searchQuery) params.search = searchQuery;
            if (statusFilter !== 'all') params.isActive = (statusFilter === 'active');
            if (expiryFilter !== 'all') params.expiryStatus = expiryFilter;
            if (capacityFilter !== 'all') params.usageCapacity = capacityFilter;
            if (usageFilter === 'single') params.isSingleUse = true;
            else if (usageFilter === 'multi') params.isSingleUse = false;
            if (minDiscount) params.minDisc = minDiscount;
            if (maxDiscount) params.maxDisc = maxDiscount;

            const data = await CouponApi.getCoupons(params);
            const rawData = data.data || [];
            const mappedData = rawData.map((item: any) => ({
                id: item.id ?? item.ID,
                code: item.code ?? item.Code,
                discountPercentage: item.discountPercentage ?? item.DiscountPercentage,
                expiryDate: item.expiryDate ?? item.ExpiryDate,
                usageLimit: item.usageLimit ?? item.UsageLimit,
                currentUsageCount: item.currentUsageCount ?? item.CurrentUsageCount,
                isUsedOncePerUser: item.isUsedOncePerUser ?? item.IsUsedOncePerUser,
                isActive: item.isActive ?? item.IsActive,
                isExpired: item.isExpired ?? item.IsExpired,
                isExhausted: item.isExhausted ?? item.IsExhausted,
                statusDisplay: item.statusDisplay ?? item.StatusDisplay,
                createdAt: item.createdAt ?? item.CreatedAt
            }));
            setCoupons(mappedData);
            setTotalPages(data.totalPages || 1);
        } catch (error) {
            console.error('Error fetching coupons:', error);
            setError("تعذر تحميل قائمة الكوبونات، تأكد من الاتصال بالسيرفر");
        } finally {
            setIsLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const data = await CouponApi.getCouponStats();
            setStats(data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    // استدعاء البيانات عند تغير أي فلتر (Server-side filtering)
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchCoupons();
            fetchStats();
        },); // Debounce للبحث لتقليل الطلبات

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery, statusFilter, usageFilter, minDiscount, maxDiscount, expiryFilter, capacityFilter, currentPage, pageSize]);

    // ============================================
    // 🔗 API: حفظ الكوبون (POST / PUT)
    // ============================================
    const onSubmit = async (values: CouponFormValues) => {
        try {
            // تحويل البيانات لتناسب متطلبات الباك اند الجديدة
            const model = {
                id: editingCoupon ? editingCoupon.id : 0,
                ...values,
                isUsedOncePerUser: values.isUsedOncePerUser,
                useOncePerCustomer: values.isUsedOncePerUser
            };

            await CouponApi.saveCoupon(model);

            const successMsg = editingCoupon ? 'تم تحديث الكود بنجاح' : 'تم إضافة كود الخصم بنجاح';
            Swal.fire(editingCoupon ? 'تم التحديث' : 'تم الإضافة', successMsg, 'success');
            fetchCoupons();
            fetchStats();
            closeModal();
        } catch (error: any) {
            const errorMsg = error.response?.data || "حدث خطأ أثناء الاتصال بالسيرفر";
            Swal.fire("خطأ!", errorMsg, "error");
        }
    };

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'هل أنت متأكد؟',
            text: "لن تتمكن من استرجاع هذا الكوبون!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'نعم، احذفه!',
            cancelButtonText: 'إلغاء'
        });

        if (result.isConfirmed) {
            try {
                await CouponApi.deleteCoupon(id);
                Swal.fire('تم الحذف', 'تم حذف الكود بنجاح', 'success');
                fetchCoupons();
                fetchStats();
            } catch (error: any) {
                console.error('Error deleting coupon:', error);
                Swal.fire('خطأ', 'فشل حذف الكود: ' + (error.response?.data || ""), 'error');
            }
        }
    }

    // الفلترة تتم في السيرفر
    // ============================================
    const filteredCoupons = coupons;
    const paginatedCoupons = coupons;

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    }

    // const totalCoupons = coupons.length;
    // const activeCoupons = coupons.filter(c => c.isActive).length;
    // const expiredCoupons = coupons.filter(c => new Date(c.expiryDate) < new Date()).length;

    return (
        <div className="container-fluid py-4" style={{ direction: 'rtl', minHeight: '100vh' }}>
            <style>{`
                .custom-back-btn {
                    height: 42px;
                    padding: 0 20px;
                    background: #fff;
                    border: 1.5px solid #e2e8f0;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    color: #475569;
                    font-weight: 700;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    cursor: pointer;
                    outline: none;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
                }
                .custom-back-btn:hover {
                    background: #f8fafc;
                    border-color: #cbd5e1;
                    color: #0f172a;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }

                .refresh-hub-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.75rem;
                    color: #475569;
                    font-size: 0.95rem;
                    font-weight: 700;
                    text-decoration: none;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    cursor: pointer;
                    background: white;
                    padding: 0.6rem 1.25rem;
                    border-radius: 14px;
                    border: 1.5px solid #e2e8f0;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
                }

                .refresh-hub-btn:hover {
                    color: #0f172a;
                    transform: translateY(-2px);
                    background: #f8fafc;
                    border-color: #cbd5e1;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }

                /* Action Buttons Styling */
                .btn-action {
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: none;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    cursor: pointer;
                    background: #f8fafc;
                }

                .btn-action.edit {
                    color: #8b5cf6;
                    background: #f5f3ff;
                }

                .btn-action.edit:hover {
                    background: #8b5cf6;
                    color: white;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(139, 92, 246, 0.2);
                }

                .btn-action.delete {
                    color: #ef4444;
                    background: #fef2f2;
                }

                .btn-action.delete:hover {
                    background: #ef4444;
                    color: white;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
                }

                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');

                .management-container {
                    font-family: 'Amiri', serif;
                }
                
                .table-row-hover:hover {
                    background-color: #f8fafc !important;
                }

                .filter-chip {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    padding: 4px 12px;
                    background: #eff6ff;
                    color: #1d4ed8;
                    border: 1px solid #dbeafe;
                    border-radius: 20px;
                    font-size: 0.75rem;
                    font-weight: 700;
                }

                .filter-chip-remove {
                    cursor: pointer;
                    color: #93c5fd;
                    transition: color 0.2s;
                }

                .filter-chip-remove:hover {
                    color: #1d4ed8;
                }

                .hub-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: white;
                    padding: 1.25rem 1.75rem;
                    border-radius: 20px;
                    border: 1px solid #e2e8f0;
                    margin-bottom: 1.5rem;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
                }

                .hub-header-info {
                    display: flex;
                    align-items: center;
                    gap: 1.25rem;
                }

                .hub-header-icon {
                    width: 48px;
                    height: 48px;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: #fce7f3;
                    color: #ec4899;
                    box-shadow: 0 10px 15px -3px rgba(236,72,153,0.18);
                }

                .hub-header-title {
                    margin: 0;
                    font-size: 1.4rem;
                    font-weight: 800;
                    color: #0f172a;
                }

                .hub-header-subtitle {
                    margin: 0;
                    font-size: 0.9rem;
                    font-weight: 500;
                    color: #64748b;
                }

                .stat-card-new {
                    background: white;
                    border-radius: 20px;
                    padding: 1.25rem;
                    border: 1px solid rgba(226, 232, 240, 0.8);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    flex-direction: row;
                    direction: rtl;
                    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                    height: 100%;
                    position: relative;
                    overflow: hidden;
                    box-shadow: 0 10px 40px -10px rgba(0,0,0,0.05);
                    cursor: pointer;
                }

                .stat-card-new:hover {
                    transform: translateY(-10px) scale(1.02);
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.12);
                    border-color: var(--theme-color);
                }

                .stat-card-new::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    right: 0;
                    width: 120px;
                    height: 120px;
                    background: radial-gradient(circle at top right, var(--theme-bg), transparent 70%);
                    opacity: 0.6;
                    z-index: 0;
                }

                .stat-icon-new {
                    width: 56px;
                    height: 56px;
                    border-radius: 18px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: var(--theme-bg);
                    color: var(--theme-color);
                    box-shadow: 0 10px 20px -5px var(--theme-shadow);
                    z-index: 1;
                    transition: all 0.5s ease;
                }

                .stat-card-new:hover .stat-icon-new {
                    transform: rotate(-10deg) scale(1.15);
                    background: var(--theme-color);
                    color: white;
                }

                .stat-info-new {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    z-index: 1;
                    text-align: right;
                }

                .stat-value-new {
                    font-size: 1.4rem;
                    font-weight: 800;
                    color: #1e293b;
                    line-height: 1;
                }

                .stat-label-new {
                    font-size: 0.85rem;
                    color: #64748b;
                    font-weight: 700;
                    margin-top: 6px;
                }
            `}</style>

            <div className="row mb-3">
                <div className="col-12">
                    <div className="hub-header">
                        <div className="hub-header-info">
                            <div className="hub-header-icon">
                                <i className="material-icons-round">confirmation_number</i>
                            </div>
                            <div>
                                <h2 className="hub-header-title">مركز كوبونات الخصم</h2>
                                <p className="hub-header-subtitle">نظرة شاملة على الحملات الترويجية وأكواد الخصم</p>
                            </div>
                        </div>
                        <div className="d-flex gap-2">
                            <button
                                className="refresh-hub-btn px-3"
                                onClick={() => { fetchCoupons(); fetchStats(); }}
                                disabled={isLoading}
                            >
                                <span>تحديث البيانات</span>
                                <RotateCw size={18} className={isLoading ? 'fa-spin' : ''} />
                            </button>
                            <button
                                className="custom-back-btn"
                                onClick={() => navigate("/")}
                            >
                                <span>رجوع للرئيسية</span>
                                <ArrowLeft size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-12 col-md-4">
                    <div className="stat-card-new"
                        onClick={resetFilters}
                        style={{ '--theme-color': '#ec4899', '--theme-bg': '#fce7f3', '--theme-shadow': 'rgba(236,72,153,0.4)' } as any}>
                        <div className="stat-info-new">
                            <span className="stat-value-new">{stats.total}</span>
                            <span className="stat-label-new">إجمالي الكوبونات</span>
                        </div>
                        <div className="stat-icon-new">
                            <i className="material-icons-round">all_inclusive</i>
                        </div>
                    </div>
                </div>
                <div className="col-12 col-md-4">
                    <div className="stat-card-new"
                        onClick={() => { resetFilters(); setStatusFilter('active'); }}
                        style={{ '--theme-color': '#10b981', '--theme-bg': '#ecfdf5', '--theme-shadow': 'rgba(16,185,129,0.35)' } as any}>
                        <div className="stat-info-new">
                            <span className="stat-value-new">{stats.active}</span>
                            <span className="stat-label-new">كوبونات نشطة</span>
                        </div>
                        <div className="stat-icon-new">
                            <i className="material-icons-round">verified</i>
                        </div>
                    </div>
                </div>
                <div className="col-12 col-md-4">
                    <div className="stat-card-new"
                        onClick={() => {
                            resetFilters();
                            setExpiryFilter('expired');
                        }}
                        style={{ '--theme-color': '#ef4444', '--theme-bg': '#fef2f2', '--theme-shadow': 'rgba(239,68,68,0.35)' } as any}>
                        <div className="stat-info-new">
                            <span className="stat-value-new">{stats.expired}</span>
                            <span className="stat-label-new">منتهية الصلاحية</span>
                        </div>
                        <div className="stat-icon-new">
                            <i className="material-icons-round">schedule</i>
                        </div>
                    </div>
                </div>
            </div>
            <div className="row">
                <div className="col-12">
                    <div className="card categories-card">

                        {/* Header */}
                        <div className="card-header-professional p-3 d-flex justify-content-between align-items-center flex-wrap" style={{ background: 'linear-gradient(87deg, #e91e63 0%, #f06292 100%)', borderRadius: '15px 15px 0 0' }}>
                            <div className="d-flex align-items-center gap-3">
                                <i className="material-icons-round text-white fa-2x">confirmation_number</i>
                                <div>
                                    <h4 className="mb-0 text-white font-weight-bolder">إدارة أكواد الخصم</h4>
                                    <p className="text-white opacity-8 text-xs mb-0">إنشاء وتعديل كوبونات الخصم والتحكم في صلاحيتها واستخدامها</p>
                                </div>
                            </div>
                            <div className="d-flex align-items-center gap-2">
                                <div className="bg-white p-2 px-3 rounded-pill d-flex align-items-center gap-2 shadow-sm me-2">
                                    <span className="text-xs text-secondary font-weight-bold">إجمالي النتائج:</span>
                                    <span className="text-sm font-weight-bolder text-primary">{filteredCoupons.length}</span>
                                </div>
                                <button className="btn btn-outline-white btn-sm mb-0 rounded-pill" onClick={resetFilters}>
                                    <i className="fa fa-sync-alt ms-1"></i> إعادة تعيين
                                </button>
                                <button className="btn btn-white btn-sm mb-0 rounded-pill shadow-sm" onClick={() => openModal(null)}>
                                    <i className="fa fa-plus ms-1"></i> إضافة كود جديد
                                </button>
                            </div>
                        </div>

                        {/* Active Filters Display */}
                        {(searchQuery || statusFilter !== 'all' || usageFilter !== 'all' || minDiscount || maxDiscount || expiryFilter !== 'all') && (
                            <div className="px-4 py-3 bg-light border-bottom d-flex align-items-center gap-2 flex-wrap">
                                <div className="d-flex align-items-center gap-2 me-2">
                                    <i className="fa fa-filter text-primary text-xs"></i>
                                    <span className="text-xs font-weight-bold text-dark">الفلاتر النشطة:</span>
                                </div>

                                {searchQuery && (
                                    <div className="filter-chip">
                                        <span>البحث: {searchQuery}</span>
                                        <i className="fa fa-times-circle filter-chip-remove" onClick={() => setSearchQuery("")}></i>
                                    </div>
                                )}

                                {statusFilter !== 'all' && (
                                    <div className="filter-chip" style={{ background: statusFilter === 'active' ? '#ecfdf5' : '#fff1f2', color: statusFilter === 'active' ? '#047857' : '#be123c', borderColor: statusFilter === 'active' ? '#d1fae5' : '#ffe4e6' }}>
                                        <span>الحالة: {statusFilter === 'active' ? 'نشط' : 'متوقف'}</span>
                                        <i className="fa fa-times-circle filter-chip-remove" style={{ color: statusFilter === 'active' ? '#6ee7b7' : '#fda4af' }} onClick={() => setStatusFilter("all")}></i>
                                    </div>
                                )}

                                {expiryFilter !== 'all' && (
                                    <div className="filter-chip" style={{ background: '#f0f9ff', color: '#0369a1', borderColor: '#e0f2fe' }}>
                                        <span>الصلاحية: {
                                            expiryFilter === 'active' ? 'أكواد سارية' :
                                                expiryFilter === 'expired' ? 'أكواد منتهية' : 'نفدت الكمية'
                                        }</span>
                                        <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#7dd3fc' }} onClick={() => setExpiryFilter('all')}></i>
                                    </div>
                                )}

                                {(minDiscount || maxDiscount) && (
                                    <div className="filter-chip" style={{ background: '#fffbeb', color: '#b45309', borderColor: '#fef3c7' }}>
                                        <span>الخصم: {minDiscount || 0}% - {maxDiscount || 100}%</span>
                                        <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#fcd34d' }} onClick={() => { setMinDiscount(''); setMaxDiscount(''); }}></i>
                                    </div>
                                )}

                                {usageFilter !== 'all' && (
                                    <div className="filter-chip" style={{ background: '#f5f3ff', color: '#6d28d9', borderColor: '#ede9fe' }}>
                                        <span>النوع: {usageFilter === 'single' ? 'لمرة واحدة' : 'متعدد الاستخدام'}</span>
                                        <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#c4b5fd' }} onClick={() => setUsageFilter("all")}></i>
                                    </div>
                                )}

                                <button className="btn btn-link text-danger text-xxs mb-0 p-0 ms-auto font-weight-bold text-decoration-none" onClick={resetFilters}>
                                    إعادة تعيين الكل
                                </button>
                            </div>
                        )}

                        {/* Filters Section */}
                        <div className="card-body p-4 border-bottom bg-light-soft">
                            <div className="row g-2 align-items-end">

                                {/* 1. Search -> Over "كود الخصم" */}
                                <div className="d-flex flex-column" style={{ width: '20%' }}>
                                    <div className="filter-group text-end ps-4">
                                        <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 d-block">كود الخصم</label>
                                        <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                                            <input
                                                type="text"
                                                className="form-control border-0 bg-transparent text-end ps-2 py-2 text-sm"
                                                placeholder="بحث بالكود..."
                                                value={searchQuery}
                                                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* 2. Discount -> Over "نسبة الخصم" */}
                                <div className="d-flex flex-column" style={{ width: '14%' }}>
                                    <div className="filter-group text-end px-2">
                                        <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 d-block text-center">الخصم (%)</label>
                                        <div className="d-flex gap-1 align-items-center">
                                            <input
                                                type="number"
                                                className="form-control border rounded-3 bg-white text-center px-1"
                                                placeholder="من"
                                                value={minDiscount}
                                                onChange={(e) => { setMinDiscount(e.target.value); setCurrentPage(1); }}
                                                style={{ fontSize: '12px', height: '38px', borderColor: '#e2e8f0' }}
                                            />
                                            <span className="text-secondary">-</span>
                                            <input
                                                type="number"
                                                className="form-control border rounded-3 bg-white text-center px-1"
                                                placeholder="إلى"
                                                value={maxDiscount}
                                                onChange={(e) => { setMaxDiscount(e.target.value); setCurrentPage(1); }}
                                                style={{ fontSize: '12px', height: '38px', borderColor: '#e2e8f0' }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* 3. Usage Status -> Over "الاستخدام" (Total Count) */}
                                <div className="d-flex flex-column" style={{ width: '14%' }}>
                                    <div className="filter-group text-end px-2">
                                        <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 d-block">سعة الكود</label>
                                        <select
                                            className="form-select form-select-sm border border-radius-md text-end"
                                            value={capacityFilter}
                                            onChange={(e) => {
                                                setCapacityFilter(e.target.value as any);
                                                setCurrentPage(1);
                                            }}
                                            style={{ height: '38px', fontSize: '12px' }}
                                        >
                                            <option value="all">الكل</option>
                                            <option value="exhausted">نفدت الكمية</option>
                                            <option value="available">متاح حالياً</option>
                                        </select>
                                    </div>
                                </div>

                                {/* 4. Expiry -> Over "تاريخ الانتهاء" */}
                                <div className="d-flex flex-column" style={{ width: '14%' }}>
                                    <div className="filter-group text-end px-2">
                                        <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 d-block text-center">الصلاحية</label>
                                        <select
                                            className="form-select form-select-sm border border-radius-md text-end"
                                            value={expiryFilter}
                                            onChange={(e) => { setExpiryFilter(e.target.value as any); setCurrentPage(1); }}
                                            style={{ height: '38px', fontSize: '12px' }}
                                        >
                                            <option value="all">الكل</option>
                                            <option value="active">ساري</option>
                                            <option value="expired">منتهي التاريخ</option>
                                        </select>
                                    </div>
                                </div>

                                {/* 5. User Frequency -> Over "لمرة واحدة" */}
                                <div className="d-flex flex-column" style={{ width: '13%' }}>
                                    <div className="filter-group text-end px-2">
                                        <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 d-block">تكرار المستخدم</label>
                                        <select
                                            className="form-select form-select-sm border border-radius-md text-end"
                                            value={usageFilter}
                                            onChange={(e) => { setUsageFilter(e.target.value as any); setCurrentPage(1); }}
                                            style={{ height: '38px', fontSize: '12px' }}
                                        >
                                            <option value="all">الكل</option>
                                            <option value="single">مرة واحدة فقط</option>
                                            <option value="multi">متاح للتكرار</option>
                                        </select>
                                    </div>
                                </div>

                                {/* 6. Status -> Over "الحالة" */}
                                <div className="d-flex flex-column" style={{ width: '10%' }}>
                                    <div className="filter-group text-end px-1">
                                        <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 d-block">الحالة</label>
                                        <select
                                            className="form-select form-select-sm border border-radius-md text-end"
                                            value={statusFilter}
                                            onChange={(e) => { setStatusFilter(e.target.value as any); setCurrentPage(1); }}
                                            style={{ height: '38px', fontSize: '12px' }}
                                        >
                                            <option value="all">الكل</option>
                                            <option value="active">نشط</option>
                                            <option value="inactive">معطل</option>
                                        </select>
                                    </div>
                                </div>

                                {/* 7. Rows Page -> Over "إجراءات" */}
                                <div className="d-flex flex-column" style={{ width: '15%' }}>
                                    <div className="filter-group text-end pe-4">
                                        <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 d-block">عرض الصفحة</label>
                                        <div className="border rounded-3 bg-white px-2 py-1 shadow-none d-flex align-items-center" style={{ width: '100%', height: '38px', borderColor: '#e2e8f0' }}>
                                            <select
                                                className="form-select form-select-sm border-0 bg-transparent text-end font-weight-bold w-100"
                                                style={{ fontSize: '12px', cursor: 'pointer', boxShadow: 'none' }}
                                                value={pageSize}
                                                onChange={(e) => {
                                                    setPageSize(Number(e.target.value));
                                                    setCurrentPage(1);
                                                }}
                                            >
                                                <option value={5}>5 صف</option>
                                                <option value={10}>10 صف</option>
                                                <option value={20}>20 صف</option>
                                                <option value={50}>50 صف</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>

                        {/* Table */}
                        <div className="card-body px-0 pt-0 pb-2">
                            <div className="table-responsive p-0">
                                {isLoading ? (
                                    <div className="text-center py-3">
                                        <ChipLoader visible={isLoading} pageName="أكواد الخصم" />
                                    </div>
                                ) : error ? (
                                    <div className="text-center py-3">
                                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                                        <h6 className="text-secondary">{error}</h6>
                                        <button className="btn btn-primary btn-sm mt-3" onClick={fetchCoupons}>حاول مرة أخرى</button>
                                    </div>
                                ) : (
                                    <table className="table align-items-center mb-0 categories-table">
                                        <thead>
                                            <tr>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4" style={{ width: '20%' }}>كود الخصم</th>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2" style={{ width: '14%' }}>نسبة الخصم</th>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2" style={{ width: '14%' }}>الاستخدام</th>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2" style={{ width: '14%' }}>تاريخ الانتهاء</th>
                                                <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7" style={{ width: '13%' }}>تكرار المستخدم </th>
                                                <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7" style={{ width: '10%' }}>الحالة</th>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 text-center pe-4" style={{ width: '15%' }}>إجراءات</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {paginatedCoupons.length > 0 ? (
                                                paginatedCoupons.map((coupon: Coupon) => (
                                                    <tr key={coupon.id} className="table-row-hover">
                                                        <td className="ps-4">
                                                            <h6 className="mb-0 text-sm font-weight-bold">{coupon.code}</h6>
                                                        </td>
                                                        <td>
                                                            <span className="text-sm font-weight-bold text-primary">
                                                                {coupon.discountPercentage}%
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <div className="d-flex align-items-center">
                                                                <span className="text-xs font-weight-bold ms-2">
                                                                    {coupon.currentUsageCount} / {coupon.usageLimit || '∞'}
                                                                </span>
                                                                <div className="progress-wrapper w-50">
                                                                    <div className="progress progress-md" style={{ height: '4px' }}>
                                                                        <div
                                                                            className={`progress-bar bg-gradient-${coupon.usageLimit && (coupon.currentUsageCount / coupon.usageLimit) > 0.8 ? 'danger' : 'primary'}`}
                                                                            style={{ width: `${coupon.usageLimit ? (coupon.currentUsageCount / coupon.usageLimit) * 100 : 100}%` }}
                                                                        ></div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span className={`text-xs font-weight-bold ${new Date(coupon.expiryDate) < new Date() ? 'text-danger' : ''}`}>
                                                                {new Date(coupon.expiryDate) < new Date()
                                                                    ? 'منتهي الصلاحية'
                                                                    : new Date(coupon.expiryDate).toLocaleDateString('ar-EG')}
                                                            </span>
                                                        </td>
                                                        <td className="align-middle text-center">
                                                            <span className={`badge badge-sm ${coupon.isUsedOncePerUser ? 'bg-gradient-primary' : 'bg-gradient-dark'}`} style={{ fontSize: '10px', minWidth: '100px' }}>
                                                                {coupon.isUsedOncePerUser ? 'مرة واحدة للمستخدم' : 'متاح للتكرار'}
                                                            </span>
                                                        </td>
                                                        <td className="align-middle text-center">
                                                            <span className={`badge badge-sm bg-gradient-${coupon.isActive ? 'success' : 'secondary'}`}>
                                                                {coupon.isActive ? 'نشط' : 'متوقف'}
                                                            </span>
                                                        </td>
                                                        <td className="align-middle">
                                                            <div className="d-flex justify-content-center align-items-center gap-2">
                                                                <button
                                                                    className="btn-action edit"
                                                                    onClick={() => openModal(coupon)}
                                                                    title="تعديل الكوبون"
                                                                >
                                                                    <Edit2 size={16} strokeWidth={2.5} />
                                                                </button>
                                                                <button
                                                                    className="btn-action delete"
                                                                    onClick={() => handleDelete(coupon.id)}
                                                                    title="حذف الكوبون"
                                                                >
                                                                    <Trash2 size={16} strokeWidth={2.5} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr><td colSpan={7} className="text-center py-3 text-secondary">لا توجد أكواد خصم مطابقة لبحثك</td></tr>
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>

                            {/* Pagination - Consistent with OrdersPage Style */}
                            {totalPages > 1 && (
                                <div className="card-footer px-4 py-3 border-top bg-light-soft d-flex justify-content-between align-items-center flex-wrap gap-3">
                                    <div className="text-sm text-secondary font-weight-bold">
                                        عرض الصفحة {currentPage} من {totalPages}
                                    </div>
                                    <nav>
                                        <ul className="pagination pagination-primary mb-0 gap-1">
                                            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                                <button className="page-link rounded-circle border-0 shadow-none" onClick={() => handlePageChange(currentPage - 1)} aria-label="Previous">
                                                    <i className="fa fa-angle-right"></i>
                                                </button>
                                            </li>
                                            {[...Array(totalPages)].map((_, i) => {
                                                const pageNum = i + 1;
                                                if (totalPages > 7) {
                                                    if (pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)) {
                                                        return (
                                                            <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                                                                <button className="page-link rounded-circle border-0 shadow-sm" onClick={() => handlePageChange(pageNum)}>
                                                                    {pageNum}
                                                                </button>
                                                            </li>
                                                        );
                                                    } else if (pageNum === currentPage - 3 || pageNum === currentPage + 3) {
                                                        return <li key={pageNum} className="page-item disabled"><span className="page-link border-0">...</span></li>;
                                                    }
                                                    return null;
                                                }
                                                return (
                                                    <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                                                        <button className="page-link rounded-circle border-0 shadow-sm" onClick={() => handlePageChange(pageNum)}>
                                                            {pageNum}
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                                <button className="page-link rounded-circle border-0 shadow-none" onClick={() => handlePageChange(currentPage + 1)} aria-label="Next">
                                                    <i className="fa fa-angle-left"></i>
                                                </button>
                                            </li>
                                        </ul>
                                    </nav>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <>
                    <div className="modal-backdrop fade show" onClick={closeModal} style={{ zIndex: 1040 }}></div>
                    <div className="modal fade show d-block" style={{ zIndex: 1050 }}>
                        <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '600px' }}>
                            <div className="modal-content modal-content-professional border-0">
                                <div className="modal-header modal-header-professional">
                                    <div className="d-flex align-items-center">
                                        <div className="modal-icon-wrapper me-3">
                                            <i className="material-icons-round">add_circle</i>
                                        </div>
                                        <div>
                                            <h5 className="modal-title mb-0 text-white">
                                                {editingCoupon ? 'تعديل كود الخصم' : 'إضافة كود خصم جديد'}
                                            </h5>
                                            <p className="text-xs text-white mb-0 opacity-8">
                                                {editingCoupon ? 'قم بتعديل بيانات الكود المحدد' : 'أدخل بيانات الكود بما يتوافق مع قاعدة البيانات'}
                                            </p>
                                        </div>
                                    </div>
                                    <button type="button" className="btn-close-modal" onClick={closeModal}><i className="fa fa-times"></i></button>
                                </div>

                                <form onSubmit={handleSubmit(onSubmit)}>
                                    <div className="modal-body modal-body-professional p-4">
                                        <div className="row">
                                            {/* Code */}
                                            <div className="col-md-12 mb-3">
                                                <label className="form-label font-weight-bold">كود الخصم (Code)</label>
                                                <input
                                                    type="text"
                                                    className={`form-control ${errors.code ? 'is-invalid' : ''}`}
                                                    placeholder="مثلاً: SUMMER2024"
                                                    {...register('code')}
                                                />
                                                {errors.code && <div className="invalid-feedback">{errors.code.message}</div>}
                                            </div>

                                            {/* Discount Percentage */}
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label font-weight-bold">نسبة الخصم (%)</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    className={`form-control ${errors.discountPercentage ? 'is-invalid' : ''}`}
                                                    placeholder="0.00"
                                                    {...register('discountPercentage')}
                                                />
                                                {errors.discountPercentage && <div className="invalid-feedback d-block">{errors.discountPercentage.message as React.ReactNode}</div>}
                                            </div>

                                            {/* Expiry Date */}
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label font-weight-bold">تاريخ الانتهاء</label>
                                                <input
                                                    type="date"
                                                    className={`form-control ${errors.expiryDate ? 'is-invalid' : ''}`}
                                                    {...register('expiryDate')}
                                                />
                                                {errors.expiryDate && <div className="invalid-feedback d-block">{errors.expiryDate.message as React.ReactNode}</div>}
                                            </div>

                                            {/* Usage Limit */}
                                            <div className="col-md-6 mb-3">
                                                <label className="form-label font-weight-bold">الحد الأقصى للاستخدام</label>
                                                <input
                                                    type="number"
                                                    className={`form-control ${errors.usageLimit ? 'is-invalid' : ''}`}
                                                    placeholder="اتركه فارغاً لعدد غير محدود"
                                                    {...register('usageLimit')}
                                                />
                                                {errors.usageLimit && <div className="invalid-feedback d-block">{errors.usageLimit.message as React.ReactNode}</div>}
                                            </div>

                                            {/* Switches */}
                                            <div className="col-md-6 mb-3 d-flex flex-column justify-content-center">
                                                <div className="form-check form-switch ps-0 ms-0 mb-2">
                                                    <input className="form-check-input ms-0" type="checkbox" id="oncePerUser" {...register('isUsedOncePerUser')} />
                                                    <label className="form-check-label me-4 font-weight-bold" htmlFor="oncePerUser">استخدام مرة واحدة لكل عميل</label>
                                                </div>
                                                <div className="form-check form-switch ps-0 ms-0">
                                                    <input className="form-check-input ms-0" type="checkbox" id="couponActive" {...register('isActive')} />
                                                    <label className="form-check-label me-4 font-weight-bold" htmlFor="couponActive">تفعيل الكود</label>
                                                </div>
                                            </div>

                                            {/* Audit Box */}
                                            {editingCoupon && (
                                                <div className="col-12 mt-3">
                                                    <div className="audit-box p-3 rounded-3" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                                        <div className="row g-2 text-center text-xs fw-bold">
                                                            <div className="col-6 border-end">
                                                                <div className="text-secondary mb-1">أنشئ بواسطة</div>
                                                                <div className="d-flex align-items-center justify-content-center gap-1 text-dark">
                                                                    <i className="fa fa-user text-primary" style={{ fontSize: '10px' }}></i>
                                                                    {editingCoupon.createdById ? (
                                                                        <span
                                                                            className="cursor-pointer hover-underline"
                                                                            style={{ color: '#0f172a' }}
                                                                            onClick={() => navigate(`/users-management/users-list/${editingCoupon.createdById}`)}
                                                                        >
                                                                            {editingCoupon.createdBy || 'غير معروف'}
                                                                        </span>
                                                                    ) : (
                                                                        <span style={{ color: '#64748b' }}>
                                                                            {editingCoupon.createdBy || 'غير معروف'}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-muted opacity-75 mt-1" style={{ fontSize: '9px' }}>
                                                                    {editingCoupon.createdAt ? new Date(editingCoupon.createdAt).toLocaleString('ar-EG') : '---'}
                                                                </div>
                                                            </div>
                                                            <div className="col-6">
                                                                <div className="text-secondary mb-1">آخر تعديل</div>
                                                                <div className="d-flex align-items-center justify-content-center gap-1 text-dark">
                                                                    <i className="fa fa-edit text-primary" style={{ fontSize: '10px' }}></i>
                                                                    {editingCoupon.lastModifiedById ? (
                                                                        <span
                                                                            className="cursor-pointer hover-underline"
                                                                            style={{ color: '#0f172a' }}
                                                                            onClick={() => navigate(`/users-management/users-list/${editingCoupon.lastModifiedById}`)}
                                                                        >
                                                                            {editingCoupon.lastModifiedBy || '---'}
                                                                        </span>
                                                                    ) : (
                                                                        <span style={{ color: '#64748b' }}>
                                                                            {editingCoupon.lastModifiedBy || '---'}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-muted opacity-75 mt-1" style={{ fontSize: '9px' }}>
                                                                    {editingCoupon.lastModifiedAt ? new Date(editingCoupon.lastModifiedAt).toLocaleString('ar-EG') : '---'}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="modal-footer modal-footer-professional border-0 bg-light">
                                        <button type="button" className="btn btn-secondary btn-sm mb-0 ms-2" onClick={closeModal}>إلغاء</button>
                                        <button type="submit" className="btn btn-primary btn-sm mb-0" disabled={isSubmitting}>
                                            {isSubmitting ? 'جاري الحفظ...' : (editingCoupon ? 'تحديث البيانات' : 'حفظ كود الخصم')}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
