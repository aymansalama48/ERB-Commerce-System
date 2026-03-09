import { useState, useEffect } from 'react'
import { useNavigate } from "react-router-dom";
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import * as TaxApi from '../api/TaxApi'
import Swal from "sweetalert2"
import ChipLoader from "../components/ChipLoader";
import { Edit2, Trash2, ArrowRight, RefreshCw, Percent, Plus, Search } from 'lucide-react';

// ============================================
// الواجهات (Interfaces) - متوافقة مع VmTaxTable و VmTaxDetails
// ============================================
interface Tax {
    id: number;
    name: string;
    percentage: number;
    isActive: boolean;
    createdAt: string;
    // حقول الرقابة (Audit Fields) القادمة من VmTaxDetails
    createdBy?: string;
    createdById?: string;
    lastModifiedBy?: string | null;
    lastModifiedById?: string | null;
    lastModifiedAt?: string | null;
}

// ============================================
// مخطط التحقق من البيانات (Validation Schema)
// ============================================
const taxSchema = z.object({
    name: z.string()
        .min(1, 'اسم الضريبة مطلوب.')
        .max(100, 'اسم الضريبة يجب أن لا يتجاوز 100 حرفاً.'),
    percentage: z.any()
        .refine((val) => val !== "" && val !== null && val !== undefined, { message: "نسبة الضريبة مطلوبة." })
        .transform((val) => Number(val))
        .refine((val) => !isNaN(val), { message: "يجب إدخال نسبة الضريبة." })
        .refine((val) => val >= 0, "النسبة يجب أن تكون 0% على الأقل.")
        .refine((val) => val <= 100, "النسبة يجب أن تكون 100% كحد أقصى."),
    isActive: z.boolean(),
});

type TaxFormValues = {
    name: string;
    percentage: number;
    isActive: boolean;
};

export default function TaxesPage() {
    const navigate = useNavigate();

    // ============================================
    // الحالات (States)
    // ============================================
    const [taxes, setTaxes] = useState<Tax[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [showModal, setShowModal] = useState(false)
    const [editingTax, setEditingTax] = useState<Tax | null>(null)

    // حالات الفلترة والبحث (Server-side)
    const [searchQuery, setSearchQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')

    // ============================================
    // React Hook Form Configuration
    // ============================================
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<TaxFormValues>({
        resolver: zodResolver(taxSchema),
        defaultValues: {
            name: '',
            percentage: 0,
            isActive: true
        }
    });

    // ============================================
    // 🔗 API: جلب البيانات (GET) مع الفلترة
    // ============================================
    const fetchTaxes = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const params: any = {};
            if (searchQuery) params.searchName = searchQuery;
            if (statusFilter !== 'all') params.isActive = (statusFilter === 'active');

            const data = await TaxApi.getTaxes(params);
            const mappedData = data.map((item: any) => ({
                id: item.id ?? item.ID,
                name: item.name ?? item.Name,
                percentage: item.percentage ?? item.Percentage,
                isActive: item.isActive ?? item.IsActive,
                createdAt: item.createdAt ?? item.CreatedAt
            }));
            setTaxes(mappedData);
        } catch (error) {
            console.error('Error fetching taxes:', error);
            setError("تعذر تحميل قائمة الضرائب، تأكد من الاتصال بالسيرفر");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchTaxes();
        }, );
        return () => clearTimeout(timer);
    }, [searchQuery, statusFilter]);

    // ============================================
    // وظائف التعامل مع الـ Modal
    // ============================================
    const openModal = async (tax: Tax | null = null) => {
        if (tax) {
            setIsLoading(true);
            try {
                const fullTax = await TaxApi.getTaxById(tax.id);
                setEditingTax(fullTax);
                reset({
                    name: fullTax.name,
                    percentage: fullTax.percentage,
                    isActive: fullTax.isActive
                });
                setShowModal(true);
            } catch (err) {
                console.error("Error fetching tax details:", err);
                Swal.fire("خطأ", "تعذر جلب تفاصيل الضريبة من السيرفر", "error");
            } finally {
                setIsLoading(false);
            }
        } else {
            setEditingTax(null);
            reset({
                name: '',
                percentage: 0,
                isActive: true
            });
            setShowModal(true);
        }
    }

    const closeModal = () => {
        setShowModal(false);
        setEditingTax(null);
    }

    // ============================================
    // 🔗 API: حفظ الضريبة (POST)
    // ============================================
    const onSubmit = async (values: TaxFormValues) => {
        try {
            const model = {
                id: editingTax ? editingTax.id : 0,
                ...values
            };
            const response = await TaxApi.saveTax(model);

            Swal.fire(
                editingTax ? "تم التحديث!" : "تمت الإضافة!",
                response.message || "تمت العملية بنجاح",
                "success"
            );
            fetchTaxes();
            closeModal();
        } catch (error: any) {
            const errorMsg = error.response?.data?.message || error.response?.data || "حدث خطأ أثناء الاتصال بالسيرفر";
            Swal.fire("خطأ!", errorMsg, "error");
        }
    };

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'هل أنت متأكد؟',
            text: "سيتم نقل هذه الضريبة إلى سلة المحذوفات.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#f43f5e',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'نعم، احذفها!',
            cancelButtonText: 'إلغاء'
        });

        if (result.isConfirmed) {
            try {
                await TaxApi.deleteTax(id);
                Swal.fire('تم!', 'تم حذف الضريبة بنجاح.', 'success');
                fetchTaxes();
            } catch (error: any) {
                Swal.fire('خطأ', 'لم يتم الحذف: ' + (error.response?.data || ""), 'error');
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
                    background: #e0f2fe; /* Blue from image */
                    color: #0ea5e9;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 10px 20px -5px rgba(14, 165, 233, 0.2);
                }

                .sub-title {
                    color: #0f172a;
                    font-weight: 800;
                    font-size: 1.4rem;
                    margin: 0;
                }

                .sub-subtitle {
                    color: #64748b;
                    font-size: 0.85rem;
                    font-weight: 600;
                    margin: 0;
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
                    width: 100%;
                    padding: 0.75rem 1rem 0.75rem 3rem;
                    border-radius: 30px;
                    outline: none;
                    font-size: 0.95rem;
                    background: transparent;
                    border: none;
                    text-align: right;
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

                .tax-table-box {
                    background: white;
                    border-radius: 28px;
                    border: 1px solid #f1f5f9;
                    overflow: hidden;
                    box-shadow: 0 10px 40px -20px rgba(0,0,0,0.05);
                }
                .tax-table-box thead th {
                    background: #f9fafb;
                    padding: 1.25rem 1rem;
                    color: #475569;
                    font-weight: 800;
                    font-size: 0.95rem;
                    border-bottom: 2px solid #f1f5f9;
                    text-align: center;
                }
                .tax-table-box tbody td {
                    padding: 1.15rem;
                    vertical-align: middle;
                    border-bottom: 1px solid #f8fafc;
                    color: #1e293b;
                    font-weight: 600;
                    text-align: center;
                }

                .tax-badge {
                    background: #fff1f2;
                    color: #be123c;
                    padding: 0.4rem 0.9rem;
                    border-radius: 12px;
                    font-weight: 800;
                }

                .active-tag {
                    background: #dcfce7;
                    color: #166534;
                    padding: 0.35rem 0.8rem;
                    border-radius: 10px;
                    font-size: 0.8rem;
                }
                .inactive-tag {
                    background: #f1f5f9;
                    color: #475569;
                    padding: 0.35rem 0.8rem;
                    border-radius: 10px;
                    font-size: 0.8rem;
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
                    padding: 2rem;
                    border-radius: 28px;
                    width: 95%; 
                    max-width: 500px;
                    box-shadow: 0 40px 100px -20px rgba(0,0,0,0.25);
                    position: relative;
                }

                .form-label-premium {
                    color: #0f172a;
                    font-weight: 700;
                    font-size: 0.95rem;
                    margin-bottom: 0.5rem;
                    display: block;
                    text-align: right;
                }

                .form-control-premium {
                    background: #ffffff !important;
                    border: 2px solid #e2e8f0 !important;
                    border-radius: 14px !important;
                    padding: 0.8rem 1.25rem !important;
                    font-weight: 600 !important;
                    color: #1e293b !important;
                    transition: all 0.2s ease;
                    text-align: right !important;
                }

                .form-control-premium:focus {
                    border-color: #f43f5e !important;
                    box-shadow: 0 0 0 4px rgba(244, 63, 94, 0.1) !important;
                    outline: none;
                }

                .audit-box {
                    background: #f8fafc;
                    border-radius: 14px;
                    padding: 1rem;
                    font-size: 0.8rem;
                    color: #475569;
                    margin-top: 1.5rem;
                    border: 1px solid #f1f5f9;
                }
                .audit-link {
                    cursor: pointer;
                    text-decoration: none;
                    transition: all 0.2s ease;
                    font-weight: 700;
                    color: #0f172a;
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
                    font-size: 1.1rem;
                    transition: all 0.3s ease;
                    box-shadow: 0 10px 20px -5px rgba(244, 63, 94, 0.4);
                    width: 100%;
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
                    width: 100%;
                    margin-top: 0.75rem;
                }
                .btn-cancel-premium:hover {
                    background: #e2e8f0;
                }
            `}</style>

            <div className="management-header">
                <div className="header-info-side">
                    <div className="header-icon-box">
                        <Percent size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="sub-title">إدارة الضرائب</h2>
                        <p className="sub-subtitle">التحكم في أنواع ونسب الضرائب المطبقة في المتجر</p>
                    </div>
                </div>

                <div className="header-actions-side">
                    <a className="action-btn-hub" onClick={() => fetchTaxes()}>
                        <span className="text-nowrap">تحديث البيانات</span>
                        <RefreshCw size={17} className={isLoading ? 'fa-spin' : ''} />
                    </a>
                    <a className="action-btn-hub" onClick={() => navigate('/')}>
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
                        placeholder="البحث عن اسم الضريبة..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="d-flex align-items-center">
                    <select
                        className="form-select border-0 bg-transparent fw-bold text-secondary text-end me-3"
                        style={{ width: '150px', outline: 'none', boxShadow: 'none' }}
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as any)}
                    >
                        <option value="all">كل الحالات</option>
                        <option value="active">نشط فقط</option>
                        <option value="inactive">معطل فقط</option>
                    </select>

                    <button className="add-company-btn" onClick={() => openModal()}>
                        <Plus size={20} />
                        إضافة ضريبة
                    </button>
                    <div className="refresh-circle-btn" onClick={() => fetchTaxes()}>
                        <RefreshCw size={18} className={isLoading ? 'fa-spin' : ''} />
                    </div>
                </div>
            </div>

            <div className="tax-table-box table-responsive">
                <table className="table mb-0">
                    <thead>
                        <tr>
                            <th>اسم الضريبة</th>
                            <th>النسبة المئوية</th>
                            <th>الحالة</th>
                            <th>تاريخ الإضافة</th>
                            <th>الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading && taxes.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-5">
                                    <ChipLoader visible={isLoading} pageName="الضرائب" />
                                </td>
                            </tr>
                        ) : error && taxes.length === 0 ? (
                            <tr>
                                <td colSpan={5}>
                                    <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '30vh' }}>
                                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                                        <h6 className="text-secondary">{error}</h6>
                                        <button className="btn btn-primary btn-sm mt-3" onClick={() => fetchTaxes()}>حاول مرة أخرى</button>
                                    </div>
                                </td>
                            </tr>
                        ) : taxes.length > 0 ? (
                            taxes.map(tax => (
                                <tr key={tax.id}>
                                    <td>
                                        <div className="d-flex align-items-center justify-content-center gap-2">
                                            <Percent size={16} className="text-info opacity-50" />
                                            <span className="fw-bold">{tax.name}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <span className="tax-badge">{tax.percentage}%</span>
                                    </td>
                                    <td>
                                        <span className={tax.isActive ? 'active-tag' : 'inactive-tag'}>
                                            {tax.isActive ? 'نشطة' : 'معطلة'}
                                        </span>
                                    </td>
                                    <td>
                                        <span className="text-secondary text-sm">
                                            {new Date(tax.createdAt).toLocaleDateString('ar-EG')}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="d-flex justify-content-center gap-2">
                                            <button className="btn btn-light-warning btn-sm p-2 rounded-3" onClick={() => openModal(tax)}>
                                                <Edit2 size={16} />
                                            </button>
                                            <button className="btn btn-light-danger btn-sm p-2 rounded-3" onClick={() => handleDelete(tax.id)}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="py-5 text-center text-muted fw-bold">
                                    لا توجد ضرائب لعرضها حالياً
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-glass animate__animated animate__fadeInUp animate__faster">
                        <div className="d-flex align-items-center gap-3 mb-4 justify-content-start">
                            <div className="bg-pink text-white p-2 rounded-3" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Percent size={22} />
                            </div>
                            <h5 className="fw-bold mb-0 text-dark">{editingTax ? 'تعديل بيانات الضريبة' : 'إضافة ضريبة جديدة'}</h5>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="row g-3">
                                <div className="col-12">
                                    <label className="form-label-premium">اسم الضريبة</label>
                                    <input
                                        type="text"
                                        {...register('name')}
                                        className={`form-control form-control-premium w-100 ${errors.name ? 'is-invalid border-danger' : ''}`}
                                        placeholder="مثال: ضريبة القيمة المضافة"
                                    />
                                    {errors.name && <div className="invalid-feedback d-block fw-bold mt-1 text-end">{errors.name.message}</div>}
                                </div>
                                <div className="col-12">
                                    <label className="form-label-premium">النسبة (%)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        {...register('percentage')}
                                        className={`form-control form-control-premium w-100 ${errors.percentage ? 'is-invalid border-danger' : ''}`}
                                        placeholder="مثلاً: 14"
                                    />
                                    {errors.percentage && <div className="invalid-feedback d-block fw-bold mt-1 text-end">{errors.percentage.message as any}</div>}
                                </div>
                                <div className="col-12 mt-3">
                                    <div className="form-check form-switch ps-0 d-flex justify-content-start align-items-center">
                                        <label className="form-check-label font-weight-bold text-dark me-3 mt-2" htmlFor="taxActive">تفعيل الضريبة</label>
                                        <input className="form-check-input ms-0 me-3 mt-0" type="checkbox" id="taxActive" {...register('isActive')} />
                                    </div>
                                </div>
                            </div>

                            {editingTax && (
                                <div className="audit-box">
                                    <div className="row g-2 text-center smaller">
                                        <div className="col-6 border-end">
                                            <div className="text-secondary mb-1">انشئ بواسطة</div>
                                            <div className="text-dark">
                                                {editingTax.createdById ? (
                                                    <span className="audit-link" onClick={() => navigate(`/users-management/users-list/${editingTax.createdById}`)}>
                                                        {editingTax.createdBy || 'غير معروف'}
                                                    </span>
                                                ) : (editingTax.createdBy || '---')}
                                            </div>
                                            <div className="text-muted opacity-75 mt-1">
                                                {editingTax.createdAt ? new Date(editingTax.createdAt).toLocaleDateString('ar-EG') : ''}
                                            </div>
                                        </div>
                                        <div className="col-6">
                                            <div className="text-secondary mb-1">آخر تعديل</div>
                                            <div className="text-dark">
                                                {editingTax.lastModifiedById ? (
                                                    <span className="audit-link" onClick={() => navigate(`/users-management/users-list/${editingTax.lastModifiedById}`)}>
                                                        {editingTax.lastModifiedBy || '---'}
                                                    </span>
                                                ) : (editingTax.lastModifiedBy || '---')}
                                            </div>
                                            <div className="text-muted opacity-75 mt-1">
                                                {editingTax.lastModifiedAt ? new Date(editingTax.lastModifiedAt).toLocaleDateString('ar-EG') : ''}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="mt-4">
                                <button type="submit" className="btn-save-premium" disabled={isSubmitting}>
                                    {isSubmitting ? 'جاري الحفظ...' : 'حفظ البيانات'}
                                </button>
                                <button type="button" className="btn-cancel-premium" onClick={closeModal}>إلغاء</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
