import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as PurchaseInvoiceApi from '../api/PurchaseInvoiceApi';
import * as LookupApi from '../api/LookupApi';
import Swal from "sweetalert2";
import { Eye, Trash2, ArrowLeft } from 'lucide-react';
import ChipLoader from "../components/ChipLoader";


// ============================================
// Interfaces — تطابق VmPurchaseInvoiceTable في الباك اند
// ============================================
interface VmPurchaseInvoiceTable {
    id: number;
    invoiceNumber: string;
    supplierName: string;
    purchaseDate: string;
    totalAmount: number;
    itemsCount: number;
}

interface TbSupplier {
    id: number;
    name: string;
}

// ============================================
// Main Page Component
// ============================================

export default function PurchaseInvoicesPage() {
    const navigate = useNavigate();
    const [invoices, setInvoices] = useState<VmPurchaseInvoiceTable[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filters
    const [searchQuery, setSearchQuery] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [supplierFilter, setSupplierFilter] = useState<number | "all">("all");
    const [suppliers, setSuppliers] = useState<TbSupplier[]>([]);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    const fetchInvoices = useCallback(async () => {
        setLoading(true);
        try {
            const params: PurchaseInvoiceApi.VmPurchaseInvoiceParams = {
                pageNumber: currentPage,
                pageSize: pageSize,
                searchTerm: searchQuery,
                supplierId: supplierFilter === "all" ? undefined : supplierFilter,
                fromDate: startDate,
                toDate: endDate
            };

            const paged = await PurchaseInvoiceApi.getPurchaseInvoices(params);
            setInvoices(paged.data || []);
            setTotalItems(paged.totalCount || 0);
            setTotalPages(paged.totalPages || Math.ceil((paged.totalCount || 0) / pageSize));
            setError(null);
        } catch (err) {
            console.error("Error fetching invoices:", err);
            setError("فشل في تحميل فواتير المشتريات.");
        } finally {
            setLoading(false);
        }
    }, [searchQuery, supplierFilter, startDate, endDate, currentPage, pageSize]);

    useEffect(() => {
        fetchInvoices();
    }, [fetchInvoices]);

    useEffect(() => {
        const fetchSuppliers = async () => {
            try {
                const res = await LookupApi.getSuppliersLookup("");
                setSuppliers(res || []);
            } catch {
                // suppliers filter optional
            }
        };
        fetchSuppliers();
    }, []);

    const resetFilters = () => {
        setSearchQuery("");
        setStartDate("");
        setEndDate("");
        setSupplierFilter("all");
        setCurrentPage(1);
    };

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) setCurrentPage(page);
    };

    const deleteInvoice = async (id: number) => {
        const result = await Swal.fire({
            title: "هل أنت متأكد؟",
            text: "سيتم حذف الفاتورة وقد يؤثر ذلك على أرصدة المخزن!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "نعم، احذف!",
            cancelButtonText: "إلغاء",
        });

        if (result.isConfirmed) {
            try {
                await PurchaseInvoiceApi.deletePurchaseInvoice(id);
                setInvoices(invoices.filter(inv => inv.id !== id));
                setTotalItems(prev => prev - 1);
                Swal.fire("تم الحذف!", "تم حذف الفاتورة بنجاح.", "success");
            } catch (error: any) {
                const errorMessage = typeof error.response?.data === "string"
                    ? error.response.data
                    : error.response?.data?.message || "فشل في حذف الفاتورة.";
                Swal.fire("خطأ!", errorMessage, "error");
            }
        }
    };

    return (
        <div className="container-fluid py-4">
            <style>{`
                .custom-back-btn {
                    height: 38px;
                    padding: 0 16px;
                    background: #f8fafc;
                    border: 1.5px solid #e2e8f0;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    color: #64748b;
                    transition: all 0.2s ease;
                    cursor: pointer;
                    outline: none;
                }
                .custom-back-btn:hover {
                    background: #f1f5f9;
                    border-color: #cbd5e1;
                    color: #334155;
                    transform: translateX(3px);
                }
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
                }
                .btn-action.view { color: #0ea5e9; background: #f0f9ff; }
                .btn-action.view:hover { background: #0ea5e9; color: white; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(14,165,233,0.2); }
                .btn-action.delete { color: #ef4444; background: #fef2f2; }
                .btn-action.delete:hover { background: #ef4444; color: white; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(239,68,68,0.2); }
                .table-row-hover:hover { background-color: #f8fafc !important; }
                .filter-chip { display: flex; align-items: center; gap: 6px; padding: 4px 12px; background: #eff6ff; color: #1d4ed8; border: 1px solid #dbeafe; border-radius: 20px; font-size: 0.75rem; font-weight: 700; }
                .filter-chip-remove { cursor: pointer; color: #93c5fd; transition: color 0.2s; }
                .filter-chip-remove:hover { color: #1d4ed8; }
                .bg-light-soft { background-color: #fbfbfb; }
            `}</style>

            {/* Page Title */}
            <div className="row mb-3">
                <div className="col-12 d-flex align-items-center justify-content-between">
                    <div>
                        <h5 className="mb-0 font-weight-bolder text-dark">إدارة المشتريات</h5>
                        <p className="text-xs text-secondary mb-0">تحكم في فواتير الشراء ومدفوعات الموردين</p>
                    </div>
                    <button className="custom-back-btn" onClick={() => navigate("/inventory-hub")} title="العودة">
                        <ArrowLeft size={18} />
                        <span className="font-weight-bold text-sm">العودة</span>
                    </button>
                </div>
            </div>

            <div className="row">
                <div className="col-12">
                    <div className="card shadow-sm border-radius-lg">

                        {/* Card Header */}
                        <div className="card-header p-3 d-flex justify-content-between align-items-center flex-wrap"
                            style={{ background: 'linear-gradient(195deg, #747b8a 0%, #495361 100%)', borderRadius: '15px 15px 0 0' }}>
                            <div className="d-flex align-items-center gap-3">
                                <i className="fa fa-file-invoice-dollar text-white fa-2x"></i>
                                <div>
                                    <div className="d-flex align-items-center gap-2">
                                        <h4 className="mb-0 text-white font-weight-bolder">فواتير المشتريات</h4>
                                        <span className="badge bg-white text-dark rounded-pill px-3 py-2 ms-2 font-weight-bolder" style={{ fontSize: '0.7rem' }}>
                                            {totalItems} فاتورة
                                        </span>
                                    </div>
                                    <p className="text-white opacity-8 text-xs mb-0">إدارة ومتابعة كافة المشتريات وتكاليف المخزون</p>
                                </div>
                            </div>
                            <Link to="/purchase-add" className="btn btn-white mb-0 rounded-pill shadow-sm">
                                <i className="fa fa-plus ms-1"></i> إضافة فاتورة جديدة
                            </Link>
                        </div>

                        {/* Active Filters */}
                        {(searchQuery || supplierFilter !== 'all' || startDate || endDate) && (
                            <div className="px-4 py-3 bg-light border-bottom d-flex align-items-center gap-2 flex-wrap">
                                <div className="d-flex align-items-center gap-2 me-2">
                                    <i className="fa fa-filter text-primary text-xs"></i>
                                    <span className="text-xs font-weight-bold text-dark">الفلاتر النشطة:</span>
                                </div>
                                {searchQuery && (
                                    <div className="filter-chip">
                                        <span>البحث: {searchQuery}</span>
                                        <i className="fa fa-times-circle filter-chip-remove" onClick={() => { setSearchQuery(""); setCurrentPage(1); }}></i>
                                    </div>
                                )}
                                {supplierFilter !== 'all' && (
                                    <div className="filter-chip" style={{ background: '#f5f3ff', color: '#6d28d9', borderColor: '#ede9fe' }}>
                                        <span>المورد: {suppliers.find(s => s.id === supplierFilter)?.name || 'محدد'}</span>
                                        <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#c4b5fd' }} onClick={() => { setSupplierFilter("all"); setCurrentPage(1); }}></i>
                                    </div>
                                )}
                                {(startDate || endDate) && (
                                    <div className="filter-chip" style={{ background: '#f0f9ff', color: '#0369a1', borderColor: '#e0f2fe' }}>
                                        <span>التاريخ: {startDate || '---'} إلى {endDate || '---'}</span>
                                        <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#7dd3fc' }} onClick={() => { setStartDate(''); setEndDate(''); setCurrentPage(1); }}></i>
                                    </div>
                                )}
                                <button className="btn btn-link text-danger text-xxs mb-0 p-0 ms-auto font-weight-bold text-decoration-none" onClick={resetFilters}>
                                    إعادة تعيين الكل
                                </button>
                            </div>
                        )}

                        {/* Filters */}
                        <div className="card-body p-4 bg-light-soft border-bottom">
                            <div className="row g-3 align-items-end">
                                <div className="col-md-3">
                                    <label className="form-label text-xs font-weight-bold text-secondary">بحث (رقم الفاتورة / المورد)</label>
                                    <div className="input-group input-group-outline bg-white border rounded-3">
                                        <input
                                            type="text"
                                            className="form-control border-0"
                                            placeholder="ابحث هنا..."
                                            value={searchQuery}
                                            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                        />
                                    </div>
                                </div>
                                <div className="col-md-2">
                                    <label className="form-label text-xs font-weight-bold text-secondary">المورد</label>
                                    <select
                                        className="form-select form-select-sm border border-radius-md"
                                        value={supplierFilter}
                                        onChange={(e) => { setSupplierFilter(e.target.value === "all" ? "all" : Number(e.target.value)); setCurrentPage(1); }}
                                    >
                                        <option value="all">كل الموردين</option>
                                        {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                                <div className="col-md-4">
                                    <label className="form-label text-xs font-weight-bold text-secondary">الفترة الزمنية</label>
                                    <div className="d-flex gap-2">
                                        <input type="date" className="form-control form-control-sm border" value={startDate} onChange={(e) => { setStartDate(e.target.value); setCurrentPage(1); }} />
                                        <span className="align-self-center">-</span>
                                        <input type="date" className="form-control form-control-sm border" value={endDate} onChange={(e) => { setEndDate(e.target.value); setCurrentPage(1); }} />
                                    </div>
                                </div>
                                <div className="col-md-1">
                                    <select
                                        className="form-select form-select-sm border border-radius-md"
                                        value={pageSize}
                                        onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                                    >
                                        <option value={5}>5 صف</option>
                                        <option value={10}>10 صف</option>
                                        <option value={20}>20 صف</option>
                                        <option value={50}>50 صف</option>
                                    </select>
                                </div>
                                <div className="col-md-2 d-flex gap-2">
                                    <button className="btn bg-gradient-dark btn-sm mb-0 w-100 rounded-pill" onClick={fetchInvoices}>
                                        <i className="fa fa-sync-alt ms-1"></i> تحديث
                                    </button>
                                    <button className="btn btn-outline-secondary btn-sm mb-0 w-100 rounded-pill" onClick={resetFilters}>
                                        <i className="fa fa-trash-alt ms-1"></i> تفريغ
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="card-body px-0 pt-0 pb-2">
                            <div className="table-responsive p-0">
                                {loading ? (
                                    <div className="text-center py-5">
                                        <ChipLoader visible={loading} pageName="فواتير المشتريات" />
                                    </div>
                                ) : error ? (
                                    <div className="text-center py-5">
                                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                                        <h6 className="text-secondary">{error}</h6>
                                        <button className="btn btn-primary btn-sm mt-3" onClick={fetchInvoices}>حاول مرة أخرى</button>
                                    </div>
                                ) : (
                                    <table className="table align-items-center mb-0">
                                        <thead className="bg-light">
                                            <tr>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">رقم الفاتورة</th>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2">المورد</th>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 text-center">التاريخ</th>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 text-center">إجمالي المبلغ</th>
                                                <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">عدد الأصناف</th>
                                                <th className="text-secondary opacity-7"></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {invoices.length > 0 ? (
                                                invoices.map((inv) => (
                                                    <tr key={inv.id} className="table-row-hover">
                                                        <td className="ps-4">
                                                            <div className="d-flex align-items-center gap-2">
                                                                <div className="icon icon-sm icon-shape bg-gradient-info shadow-none text-center border-radius-sm d-flex align-items-center justify-content-center" style={{ width: '28px', height: '28px' }}>
                                                                    <i className="fa fa-file-invoice text-white opacity-10" style={{ fontSize: '12px' }}></i>
                                                                </div>
                                                                <span className="text-sm font-weight-bold text-dark">{inv.invoiceNumber}</span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <p className="text-sm font-weight-bold mb-0 text-dark">{inv.supplierName || "مورد غير معروف"}</p>
                                                        </td>
                                                        <td className="align-middle text-center">
                                                            <span className="text-secondary text-xs font-weight-bold">
                                                                {new Date(inv.purchaseDate).toLocaleDateString('ar-EG')}
                                                            </span>
                                                        </td>
                                                        <td className="align-middle text-center">
                                                            <span className="text-sm font-weight-bolder text-success">
                                                                {inv.totalAmount?.toLocaleString()} ج.م
                                                            </span>
                                                        </td>
                                                        <td className="align-middle text-center text-sm">
                                                            <span className="badge badge-sm bg-gradient-light text-dark shadow-none border">
                                                                {inv.itemsCount} صنف
                                                            </span>
                                                        </td>
                                                        <td className="align-middle">
                                                            <div className="d-flex justify-content-center align-items-center gap-2">
                                                                <button
                                                                    className="btn-action view"
                                                                    onClick={() => navigate(`/purchase-view/${inv.id}`)}
                                                                    title="عرض الفاتورة"
                                                                >
                                                                    <Eye size={16} strokeWidth={2.5} />
                                                                </button>
                                                                <button
                                                                    className="btn-action delete"
                                                                    onClick={() => deleteInvoice(inv.id)}
                                                                    title="حذف الفاتورة"
                                                                >
                                                                    <Trash2 size={16} strokeWidth={2.5} />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={6} className="text-center py-5">
                                                        <i className="fa fa-file-invoice fa-3x text-secondary opacity-3 mb-3"></i>
                                                        <h6 className="text-secondary">لا توجد فواتير مطابقة لبحثك</h6>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>

                        {/* Pagination */}
                        {!loading && totalPages > 1 && (
                            <div className="card-footer px-4 py-3 border-top bg-light-soft d-flex justify-content-between align-items-center flex-wrap gap-3">
                                <div className="text-sm text-secondary font-weight-bold">
                                    عرض الصفحة {currentPage} من {totalPages} (إجمالي {totalItems} فاتورة)
                                </div>
                                <nav>
                                    <ul className="pagination pagination-primary mb-0 gap-1">
                                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                            <button className="page-link rounded-circle border-0 shadow-none" onClick={() => handlePageChange(currentPage - 1)}>
                                                <i className="fa fa-angle-right"></i>
                                            </button>
                                        </li>
                                        {[...Array(totalPages)].map((_, i) => {
                                            const pageNum = i + 1;
                                            if (totalPages > 7) {
                                                if (pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)) {
                                                    return (
                                                        <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                                                            <button className="page-link rounded-circle border-0 shadow-sm" onClick={() => handlePageChange(pageNum)}>{pageNum}</button>
                                                        </li>
                                                    );
                                                } else if (pageNum === currentPage - 3 || pageNum === currentPage + 3) {
                                                    return <li key={pageNum} className="page-item disabled"><span className="page-link border-0">...</span></li>;
                                                }
                                                return null;
                                            }
                                            return (
                                                <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                                                    <button className="page-link rounded-circle border-0 shadow-sm" onClick={() => handlePageChange(pageNum)}>{pageNum}</button>
                                                </li>
                                            );
                                        })}
                                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                            <button className="page-link rounded-circle border-0 shadow-none" onClick={() => handlePageChange(currentPage + 1)}>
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
    );
}
