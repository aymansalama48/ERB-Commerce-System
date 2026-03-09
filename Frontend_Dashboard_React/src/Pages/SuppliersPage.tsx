import { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import * as SupplierApi from "../api/SupplierApi";
import Swal from "sweetalert2";
import {
    Edit2,
    Trash2,
    ArrowRight,
    RefreshCw,
    Search,
    Plus,
    Truck,
    Mail,
    Phone,
    MapPin,
    RotateCw
} from 'lucide-react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import ChipLoader from "../components/ChipLoader";

// ============================================
// Interfaces & Schema
// ============================================
interface Supplier {
    id: number;
    name: string;
    phone?: string;
    email?: string;
    address?: string;
    isActive: boolean;
    // Audit fields from VmSupplierDetails
    createdAt?: string;
    createdBy?: string;
    createdById?: string;
    lastModifiedAt?: string | null;
    lastModifiedBy?: string | null;
    lastModifiedById?: string | null;
}

const supplierSchema = z.object({
    name: z.string().trim().min(1, "اسم المورد مطلوب").max(100, "الاسم طويل جداً"),
    phone: z.string().trim().max(15, "رقم الهاتف طويل جداً").optional().nullable().or(z.literal("")),
    email: z.string().trim().optional().nullable().or(z.literal("")).refine(val => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), "صيغة البريد الإلكتروني غير صحيحة"),
    address: z.string().trim().max(200, "العنوان طويل جداً").optional().nullable().or(z.literal("")),
    isActive: z.boolean(),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;

// ============================================
// Main Page Component
// ============================================

export default function SuppliersPage() {
    const navigate = useNavigate();

    // States
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [showModal, setShowModal] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

    // Pagination & Search
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize] = useState(10);

    const totalPages = Math.ceil(totalCount / pageSize);

    // Form
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<SupplierFormValues>({
        resolver: zodResolver(supplierSchema),
        defaultValues: {
            name: '',
            phone: '',
            email: '',
            address: '',
            isActive: true
        }
    });

    // Fetching Data
    const fetchSuppliers = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const params = {
                search: searchQuery,
                pageNumber: currentPage,
                pageSize: pageSize
            };
            const data = await SupplierApi.getSuppliers(params);
            setSuppliers(data.data || []);
            setTotalCount(data.totalCount || 0);
        } catch (err) {
            console.error("Error fetching suppliers:", err);
            setError("تعذر تحميل قائمة الموردين، تأكد من الاتصال بالسيرفر");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchSuppliers();
        },);
        return () => clearTimeout(timer);
    }, [searchQuery, currentPage, pageSize]);

    // Actions
    const openModal = async (supplier: Supplier | null = null) => {
        if (supplier) {
            setIsLoading(true);
            try {
                const fullData = await SupplierApi.getSupplierById(supplier.id);
                setEditingSupplier(fullData);
                reset({
                    name: fullData.name,
                    phone: fullData.phone || '',
                    email: fullData.email || '',
                    address: fullData.address || '',
                    isActive: fullData.isActive
                });
                setShowModal(true);
            } catch (err) {
                Swal.fire("خطأ", "تعذر جلب تفاصيل المورد", "error");
            } finally {
                setIsLoading(false);
            }
        } else {
            setEditingSupplier(null);
            reset({
                name: '',
                phone: '',
                email: '',
                address: '',
                isActive: true
            });
            setShowModal(true);
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingSupplier(null);
    };

    const onSubmit = async (values: SupplierFormValues) => {
        try {
            const model = {
                id: editingSupplier ? editingSupplier.id : 0,
                ...values
            };

            const response = await SupplierApi.saveSupplier(model);

            Swal.fire({
                title: editingSupplier ? "تم التحديث!" : "تمت الإضافة!",
                text: response.message || "تمت العملية بنجاح",
                icon: "success",
                timer: 2000,
                showConfirmButton: false
            });
            fetchSuppliers();
            closeModal();
        } catch (error: any) {
            const errorMsg = error.response?.data?.message || error.response?.data || "حدث خطأ أثناء حفظ البيانات";
            Swal.fire("خطأ!", errorMsg, "error");
        }
    };

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'هل أنت متأكد؟',
            text: "سيتم حذف هذا المورد نهائياً من النظام.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#f43f5e',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'نعم، احذف!',
            cancelButtonText: 'إلغاء'
        });

        if (result.isConfirmed) {
            try {
                await SupplierApi.deleteSupplier(id);
                Swal.fire({
                    title: 'تم الحذف!',
                    text: 'تم حذف المورد بنجاح.',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });
                fetchSuppliers();
            } catch (error: any) {
                Swal.fire('خطأ', 'لم يتم الحذف: ' + (error.response?.data?.message || ""), 'error');
            }
        }
    };

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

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
                    background: #e0f2fe; /* light blue */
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

                /* Search & Actions Area */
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

                .add-entity-btn {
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
                .add-entity-btn:hover {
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

                /* Table Styling */
                .entity-table-box {
                    background: white;
                    border-radius: 28px;
                    border: 1px solid #f1f5f9;
                    overflow: hidden;
                    box-shadow: 0 10px 40px -20px rgba(0,0,0,0.05);
                }
                .entity-table-box thead th {
                    background: #f9fafb;
                    padding: 1.25rem 1rem;
                    color: #475569;
                    font-weight: 800;
                    font-size: 0.95rem;
                    border-bottom: 2px solid #f1f5f9;
                    text-align: center;
                }
                .entity-table-box tbody td {
                    padding: 1.25rem 1rem;
                    vertical-align: middle;
                    border-bottom: 1px solid #f8fafc;
                    color: #1e293b;
                    font-weight: 600;
                    text-align: center;
                }

                /* Contact Info Styling */
                .contact-badge {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    align-items: center;
                }
                .contact-item {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 0.8rem;
                    color: #64748b;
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

                /* Modal Styling */
                .modal-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(15, 23, 42, 0.4);
                    display: flex; align-items: center; justify-content: center;
                    z-index: 1050; backdrop-filter: blur(10px);
                }
                .modal-glass {
                    background: #ffffff;
                    padding: 1.75rem;
                    border-radius: 32px;
                    width: 95%; 
                    max-width: 650px;
                    box-shadow: 0 40px 100px -20px rgba(0,0,0,0.25);
                    position: relative;
                    max-height: 95vh;
                    overflow-y: auto;
                    scrollbar-width: thin;
                    scrollbar-color: #cbd5e1 transparent;
                }

                .modal-glass::-webkit-scrollbar {
                    width: 6px;
                }
                .modal-glass::-webkit-scrollbar-track {
                    background: transparent;
                }
                .modal-glass::-webkit-scrollbar-thumb {
                    background: #cbd5e1;
                    border-radius: 10px;
                }
                .modal-glass::-webkit-scrollbar-thumb:hover {
                    background: #94a3b8;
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
                    padding: 0.7rem 1.1rem !important;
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
                    border-radius: 18px;
                    padding: 0.85rem;
                    font-size: 0.75rem;
                    color: #475569;
                    margin-top: 1rem;
                    border: 1px solid #f1f5f9;
                }
                .audit-link {
                    cursor: pointer;
                    text-decoration: none;
                    transition: all 0.2s ease;
                    font-weight: 800;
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
                    border-radius: 18px;
                    padding: 0.85rem 2rem;
                    font-weight: 800;
                    font-size: 1.05rem;
                    transition: all 0.3s ease;
                    box-shadow: 0 10px 25px -5px rgba(244, 63, 94, 0.4);
                    width: 100%;
                }
                .btn-save-premium:hover:not(:disabled) {
                    background: #e11d48;
                    transform: translateY(-2px);
                    box-shadow: 0 15px 30px -5px rgba(244, 63, 94, 0.5);
                }

                .btn-cancel-premium {
                    background: #f1f5f9;
                    color: #475569;
                    border: none;
                    border-radius: 16px;
                    padding: 0.85rem 1.5rem;
                    font-weight: 700;
                    transition: all 0.2s ease;
                    width: 100%;
                    margin-top: 0.5rem;
                }
                .btn-cancel-premium:hover {
                    background: #e2e8f0;
                }
            `}</style>

            {/* Hub Header */}
            <div className="management-header">
                <div className="header-info-side">
                    <div className="header-icon-box">
                        <Truck size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="sub-title">إدارة الموردين</h2>
                        <p className="sub-subtitle">تحكم في بيانات الموردين وجهات الاتصال والمواقع</p>
                    </div>
                </div>

                <div className="header-actions-side">
                    <a className="action-btn-hub" onClick={() => fetchSuppliers()}>
                        <span className="text-nowrap">تحديث البيانات</span>
                        <RefreshCw size={17} className={isLoading ? 'fa-spin' : ''} />
                    </a>
                    <a className="action-btn-hub" onClick={() => navigate('/')}>
                        <span className="text-nowrap">رجوع للرئيسية</span>
                        <ArrowRight size={18} />
                    </a>
                </div>
            </div>

            {/* Search & Actions Area */}
            <div className="search-area-card mb-5">
                <div className="search-input-box">
                    <Search className="search-icon-pos" size={18} />
                    <input
                        type="text"
                        placeholder="البحث باسم المورد، الهاتف أو البريد الإلكتروني..."
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                    />
                </div>

                <div className="d-flex align-items-center">
                    <div className="text-secondary fw-bold text-nowrap me-3" style={{ fontSize: '0.9rem' }}>
                        إجمالي: <span className="text-dark">{totalCount}</span> مورد
                    </div>
                    <button className="add-entity-btn" onClick={() => openModal()}>
                        <Plus size={20} />
                        إضافة مورد
                    </button>
                    <div className="refresh-circle-btn" onClick={() => fetchSuppliers()}>
                        <RefreshCw size={18} className={isLoading ? 'fa-spin' : ''} />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="entity-table-box table-responsive">
                <table className="table mb-0">
                    <thead>
                        <tr>
                            <th>اسم المورد</th>
                            <th>معلومات الاتصال</th>
                            <th>العنوان</th>
                            <th>الحالة</th>
                            <th style={{ width: '150px' }}>الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading && suppliers.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-5">
                                    <ChipLoader visible={isLoading} pageName="الموردين" />
                                </td>
                            </tr>
                        ) : error && suppliers.length === 0 ? (
                            <tr>
                                <td colSpan={5}>
                                    <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '30vh' }}>
                                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                                        <h6 className="text-secondary">{error}</h6>
                                        <button className="btn btn-primary btn-sm mt-3" onClick={() => fetchSuppliers()}>حاول مرة أخرى</button>
                                    </div>
                                </td>
                            </tr>
                        ) : suppliers.length > 0 ? (
                            suppliers.map(s => (
                                <tr key={s.id}>
                                    <td>
                                        <div className="d-flex align-items-center justify-content-center gap-3">
                                            <div className="avatar-sm bg-gradient-info text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                                                {s.name.charAt(0)}
                                            </div>
                                            <span className="fw-bold">{s.name}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <div className="contact-badge">
                                            {s.phone && (
                                                <span className="contact-item"><Phone size={12} className="text-info" /> {s.phone}</span>
                                            )}
                                            {s.email && (
                                                <span className="contact-item"><Mail size={12} className="text-info" /> {s.email}</span>
                                            )}
                                            {!s.phone && !s.email && <span className="text-muted text-xs">لا يوجد بيانات</span>}
                                        </div>
                                    </td>
                                    <td>
                                        {s.address ? (
                                            <div className="d-inline-flex align-items-center gap-2 text-secondary text-sm">
                                                <MapPin size={14} className="text-danger opacity-75" />
                                                <span className="text-truncate" style={{ maxWidth: '180px' }}>{s.address}</span>
                                            </div>
                                        ) : '---'}
                                    </td>
                                    <td>
                                        <span className={s.isActive ? 'active-tag' : 'inactive-tag'}>
                                            {s.isActive ? 'نشط' : 'معطل'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="d-flex justify-content-center gap-2">
                                            <button className="btn btn-link text-info p-0 mb-0" onClick={() => openModal(s)}>
                                                <Edit2 size={18} />
                                            </button>
                                            <button className="btn btn-link text-danger p-0 mb-0" onClick={() => handleDelete(s.id)}>
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="py-5 text-center text-muted fw-bold">
                                    لا توجد نتائج تطابق بحثك
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-4 px-3">
                    <div className="text-secondary text-sm fw-bold">
                        عرض الصفحة {currentPage} من {totalPages}
                    </div>
                    <nav>
                        <ul className="pagination pagination-danger mb-0 gap-1">
                            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                <button className="page-link rounded-circle border-0 shadow-none p-2" onClick={() => handlePageChange(currentPage - 1)}>
                                    <ArrowRight size={18} style={{ transform: 'rotate(180deg)' }} />
                                </button>
                            </li>
                            {[...Array(totalPages)].map((_, i) => (
                                <li key={i + 1} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                                    <button className="page-link rounded-circle border-0 shadow-sm mx-1 fw-bold" onClick={() => handlePageChange(i + 1)}>
                                        {i + 1}
                                    </button>
                                </li>
                            ))}
                            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                <button className="page-link rounded-circle border-0 shadow-none p-2" onClick={() => handlePageChange(currentPage + 1)}>
                                    <ArrowRight size={18} />
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-glass animate__animated animate__fadeInUp animate__faster">
                        <div className="d-flex align-items-center gap-3 mb-3 justify-content-start">
                            <div className="bg-gradient-info text-white p-2 rounded-3" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 15px -3px rgba(14, 165, 233, 0.3)' }}>
                                <Truck size={22} />
                            </div>
                            <div>
                                <h5 className="fw-bold mb-0 text-dark" style={{ fontSize: '1.2rem' }}>{editingSupplier ? 'تعديل بيانات المورد' : 'إضافة مورد جديد'}</h5>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="row g-3">
                                <div className="col-md-6 text-end">
                                    <label className="form-label-premium">اسم المورد</label>
                                    <input
                                        type="text"
                                        {...register('name')}
                                        className={`form-control form-control-premium w-100 ${errors.name ? 'is-invalid border-danger' : ''}`}
                                        placeholder="اسم الشركة أو المورد"
                                    />
                                    {errors.name && <div className="invalid-feedback d-block fw-bold mt-1">{errors.name.message}</div>}
                                </div>

                                <div className="col-md-6 text-end">
                                    <label className="form-label-premium">رقم الهاتف</label>
                                    <input
                                        type="text"
                                        {...register('phone')}
                                        className={`form-control form-control-premium w-100 ${errors.phone ? 'is-invalid border-danger' : ''}`}
                                        placeholder="01xxxxxxxxx"
                                    />
                                    {errors.phone && <div className="invalid-feedback d-block fw-bold mt-1">{errors.phone.message}</div>}
                                </div>

                                <div className="col-md-6 text-end">
                                    <label className="form-label-premium">البريد الإلكتروني</label>
                                    <input
                                        type="email"
                                        {...register('email')}
                                        className={`form-control form-control-premium w-100 ${errors.email ? 'is-invalid border-danger' : ''}`}
                                        placeholder="example@domain.com"
                                    />
                                    {errors.email && <div className="invalid-feedback d-block fw-bold mt-1">{errors.email.message}</div>}
                                </div>

                                <div className="col-md-6 text-end">
                                    <label className="form-label-premium">العنوان</label>
                                    <input
                                        type="text"
                                        {...register('address')}
                                        className={`form-control form-control-premium w-100 ${errors.address ? 'is-invalid border-danger' : ''}`}
                                        placeholder="المحافظة، المدينة، الشارع"
                                    />
                                    {errors.address && <div className="invalid-feedback d-block fw-bold mt-1">{errors.address.message}</div>}
                                </div>

                                <div className="col-12 mt-2">
                                    <div className="form-check form-switch ps-0 d-flex justify-content-start align-items-center">
                                        <input className="form-check-input ms-0 me-3 mt-0" type="checkbox" id="supplierActive" {...register('isActive')} />
                                        <label className="form-check-label font-weight-bold text-dark me-3 mt-1 text-sm" htmlFor="supplierActive">تفعيل حساب المورد</label>
                                    </div>
                                </div>
                            </div>

                            {editingSupplier && (
                                <div className="audit-box mt-3">
                                    <div className="row g-2 text-center">
                                        <div className="col-6 border-end">
                                            <div className="text-secondary mb-1">انشئ بواسطة</div>
                                            <div className="text-dark">
                                                {editingSupplier.createdById ? (
                                                    <span className="audit-link" onClick={() => navigate(`/users-management/users-list/${editingSupplier.createdById}`)}>
                                                        {editingSupplier.createdBy || 'غير معروف'}
                                                    </span>
                                                ) : (editingSupplier.createdBy || '---')}
                                            </div>
                                            <div className="text-muted opacity-75 mt-1">
                                                {editingSupplier.createdAt ? new Date(editingSupplier.createdAt).toLocaleDateString('ar-EG') : ''}
                                            </div>
                                        </div>
                                        <div className="col-6">
                                            <div className="text-secondary mb-1">آخر تعديل</div>
                                            <div className="text-dark">
                                                {editingSupplier.lastModifiedById ? (
                                                    <span className="audit-link" onClick={() => navigate(`/users-management/users-list/${editingSupplier.lastModifiedById}`)}>
                                                        {editingSupplier.lastModifiedBy || '---'}
                                                    </span>
                                                ) : (editingSupplier.lastModifiedBy || '---')}
                                            </div>
                                            <div className="text-muted opacity-75 mt-1">
                                                {editingSupplier.lastModifiedAt ? new Date(editingSupplier.lastModifiedAt).toLocaleDateString('ar-EG') : ''}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="mt-4">
                                <button type="submit" className="btn-save-premium" disabled={isSubmitting}>
                                    <div className="d-flex align-items-center justify-content-center gap-2">
                                        {isSubmitting ? <RotateCw size={18} className="fa-spin" /> : null}
                                        <span>{editingSupplier ? 'تحديث المورد' : 'حفظ المورد'}</span>
                                    </div>
                                </button>
                                <button type="button" className="btn-cancel-premium text-sm" onClick={closeModal}>إلغاء وإغلاق</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
