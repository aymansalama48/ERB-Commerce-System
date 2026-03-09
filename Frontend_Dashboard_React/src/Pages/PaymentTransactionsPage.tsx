import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
    ArrowRight,
    Search,
    RefreshCw,
    Calendar,
    CreditCard,
    Banknote,
    Wallet,
    ChevronRight,
    ChevronLeft,
    CheckCircle2,
    Clock,
    XCircle,
    RotateCcw,
    DollarSign,
    Eye,
    X,
    Hash,
    UserCircle,
    Activity,
    Landmark
} from 'lucide-react';
import * as PaymentApi from "../api/PaymentTransactionApi";
import type { VmPaymentTransaction, PaymentStatus } from "../api/PaymentTransactionApi";
import ChipLoader from "../components/ChipLoader";
import Swal from "sweetalert2";

export default function PaymentTransactionsPage() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const [transactions, setTransactions] = useState<VmPaymentTransaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isDetailLoading, setIsDetailLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Selected Transaction for Detail Modal
    const [selectedTransaction, setSelectedTransaction] = useState<VmPaymentTransaction | null>(null);
    const [showModal, setShowModal] = useState(false);

    // Filter states
    const [search, setSearch] = useState(searchParams.get("search") || "");
    const [debouncedSearch, setDebouncedSearch] = useState(search);
    const [status, setStatus] = useState<PaymentStatus | "all">(() => {
        const s = searchParams.get("status");
        return s !== null ? parseInt(s) as PaymentStatus : "all";
    });
    const [isCash, setIsCash] = useState<boolean | "all">(() => {
        const c = searchParams.get("isCash");
        return c !== null ? c === "true" : "all";
    });

    // Pagination states
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalCount, setTotalCount] = useState(0);

    const fetchTransactions = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams();
            if (search) params.append("search", search);
            if (status !== "all") params.append("status", status.toString());
            if (isCash !== "all") params.append("isCash", isCash.toString());
            params.append("pageNumber", pageNumber.toString());
            params.append("pageSize", pageSize.toString());

            const result = await PaymentApi.getPaymentTransactions(params);
            setTransactions(result.data || []);
            setTotalCount(result.totalCount || 0);
        } catch (err: any) {
            console.error("Error fetching transactions:", err);
            setError("حدث خطأ أثناء تحميل المعاملات المالية");
            setTransactions([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    useEffect(() => {
        fetchTransactions();
    }, [pageNumber, pageSize, status, isCash, debouncedSearch]);

    // Update URL Search Params when local states change
    useEffect(() => {
        const timer = setTimeout(() => {
            const newParams = new URLSearchParams(searchParams);
            if (search) newParams.set("search", search);
            else newParams.delete("search");

            if (status !== "all") newParams.set("status", status.toString());
            else newParams.delete("status");

            if (isCash !== "all") newParams.set("isCash", isCash.toString());
            else newParams.delete("isCash");

            setSearchParams(newParams);
        }, 500);
        return () => clearTimeout(timer);
    }, [search, status, isCash]);

    const resetFilters = () => {
        setSearch("");
        setStatus("all");
        setIsCash("all");
        setPageNumber(1);
        setSearchParams({});
    };

    const handleViewDetail = async (id: number) => {
        setIsDetailLoading(true);
        try {
            const data = await PaymentApi.getPaymentTransactionById(id);
            setSelectedTransaction(data);
            setShowModal(true);
        } catch (err) {
            console.error("Error fetching transaction details:", err);
            Swal.fire("خطأ", "تعذر جلب تفاصيل المعاملة المالية", "error");
        } finally {
            setIsDetailLoading(false);
        }
    };

    const getStatusBadge = (status: number) => {
        switch (status) {
            case 1: // Paid
                return (
                    <span className="status-badge-premium bg-success-soft text-success">
                        <CheckCircle2 size={14} className="ms-1" />
                        تم الدفع
                    </span>
                );
            case 0: // Unpaid / Pending
                return (
                    <span className="status-badge-premium bg-warning-soft text-warning-dark">
                        <Clock size={14} className="ms-1" />
                        قيد الانتظار
                    </span>
                );
            case 2: // Failed
                return (
                    <span className="status-badge-premium bg-danger-soft text-danger">
                        <XCircle size={14} className="ms-1" />
                        فشلت
                    </span>
                );
            case 3: // Refunded
                return (
                    <span className="status-badge-premium bg-info-soft text-info-dark">
                        <RotateCcw size={14} className="ms-1" />
                        مستردة
                    </span>
                );
            default:
                return <span className="status-badge-premium bg-light text-secondary">غير معروف</span>;
        }
    };

    const totalPages = Math.ceil(totalCount / pageSize);

    return (
        <div className="container-fluid py-4" style={{ direction: 'rtl', minHeight: '100vh', fontFamily: "'Amiri', serif" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');
                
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

                /* Search Area */
                .search-area-card {
                    background: white;
                    border-radius: 40px;
                    padding: 0.5rem 1.5rem;
                    box-shadow: 0 10px 30px -10px rgba(0,0,0,0.05);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border: 1px solid #f1f5f9;
                    flex-wrap: wrap;
                    gap: 1rem;
                }

                .search-input-box {
                    flex-grow: 1;
                    position: relative;
                    min-width: 250px;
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

                .filter-select-premium {
                    background: #f8fafc;
                    border: 1px solid #e2e8f0;
                    border-radius: 20px;
                    padding: 0.5rem 1rem;
                    font-weight: 700;
                    font-size: 0.85rem;
                    color: #475569;
                    outline: none;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .filter-select-premium:focus {
                    border-color: #f43f5e;
                    background: white;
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
                    padding: 1.25rem 1rem;
                    vertical-align: middle;
                    border-bottom: 1px solid #f8fafc;
                    color: #1e293b;
                    font-weight: 600;
                    text-align: center;
                }
                .rate-table-box tbody tr:hover {
                    background: #fff1f211;
                }

                .invoice-tag {
                    color: #f43f5e;
                    font-weight: 800;
                    font-size: 1.05rem;
                }

                .amount-tag {
                    background: #fff1f2;
                    color: #be123c;
                    padding: 0.4rem 0.8rem;
                    border-radius: 12px;
                    font-weight: 800;
                    font-size: 1rem;
                }

                .status-badge-premium {
                    display: inline-flex;
                    align-items: center;
                    padding: 0.4rem 0.8rem;
                    border-radius: 12px;
                    font-weight: 700;
                    font-size: 0.85rem;
                }

                .bg-success-soft { background: #dcfce7; }
                .text-success { color: #15803d !important; }
                .bg-warning-soft { background: #fef9c3; }
                .text-warning-dark { color: #a16207 !important; }
                .bg-danger-soft { background: #fee2e2; }
                .text-danger { color: #b91c1c !important; }
                .bg-info-soft { background: #e0f2fe; }
                .text-info-dark { color: #0369a1 !important; }

                /* Pagination */
                .pagination-area {
                    padding: 1.5rem;
                    background: #f9fafb;
                    border-top: 1px solid #f1f5f9;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .page-btn {
                    width: 38px;
                    height: 38px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 1px solid #e2e8f0;
                    background: white;
                    color: #475569;
                    transition: all 0.2s;
                    cursor: pointer;
                    font-weight: 800;
                }
                .page-btn:hover:not(:disabled) {
                    background: #fff1f2;
                    border-color: #f43f5e;
                    color: #be123c;
                }
                .page-btn.active {
                    background: #f43f5e;
                    color: white;
                    border-color: #f43f5e;
                }
                .page-btn:disabled {
                    opacity: 0.4;
                    cursor: not-allowed;
                }

                /* Modal Styling */
                .modal-overlay {
                    position: fixed;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(15, 23, 42, 0.4);
                    display: flex; align-items: center; justify-content: center;
                    z-index: 2000; backdrop-filter: blur(8px);
                }
                .modal-content-glass {
                    background: white;
                    border-radius: 30px;
                    width: 95%;
                    max-width: 550px;
                    box-shadow: 0 40px 100px -20px rgba(0,0,0,0.3);
                    overflow: hidden;
                    animation: modalEntry 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
                }
                @keyframes modalEntry {
                    from { opacity: 0; transform: scale(0.9) translateY(40px); }
                    to { opacity: 1; transform: scale(1) translateY(0); }
                }

                .modal-header-premium {
                    background: linear-gradient(135deg, #1e293b, #475569);
                    padding: 1.5rem 2rem;
                    color: white;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .detail-info-row {
                    display: flex;
                    align-items: center;
                    padding: 1rem 2rem;
                    border-bottom: 1px solid #f1f5f9;
                    gap: 1.5rem;
                }
                .detail-label {
                    width: 120px;
                    color: #64748b;
                    font-weight: 700;
                    font-size: 0.9rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                .detail-value {
                    color: #1e293b;
                    font-weight: 800;
                    font-size: 1rem;
                }

                /* Filter Indicator */
                .filter-indicator {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: #f8fafc;
                    padding: 0.4rem 1rem;
                    border-radius: 50px;
                    border: 1px solid #e2e8f0;
                    color: #475569;
                    font-weight: 700;
                    font-size: 0.8rem;
                    margin-bottom: 0.5rem;
                    animation: fadeIn 0.3s;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .fa-spin {
                    animation: fa-spin 1s linear infinite;
                }
                @keyframes fa-spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                .btn-light-info {
                    background: #ecfdf5;
                    color: #059669;
                    transition: all 0.2s;
                }
                .btn-light-info:hover {
                    background: #059669;
                    color: white;
                }

                .cursor-pointer { cursor: pointer; }

                @media (max-width: 768px) {
                    .management-header { flex-direction: column; gap: 1rem; text-align: center; }
                    .header-info-side { flex-direction: column; }
                    .search-area-card { border-radius: 20px; }
                }
            `}</style>

            {/* Header */}
            <div className="management-header">
                <div className="header-info-side">
                    <div className="header-icon-box">
                        <Wallet size={24} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="sub-title">سجل المعاملات المالية</h2>
                        <p className="sub-subtitle">متابعة كافة التحصيلات والمدفوعات البنكية والنقدية</p>
                    </div>
                </div>

                <div className="header-actions-side">
                    <a className="action-btn-hub" onClick={fetchTransactions}>
                        <span className="text-nowrap">تحديث البيانات</span>
                        <RefreshCw size={17} className={isLoading ? 'fa-spin' : ''} />
                    </a>
                    <a className="action-btn-hub" onClick={() => navigate('/payments')}>
                        <span className="text-nowrap">رجوع للمركز</span>
                        <ArrowRight size={18} />
                    </a>
                </div>
            </div>

            {/* Filter Indicators Section */}
            {(search || status !== "all" || isCash !== "all") && (
                <div className="d-flex flex-wrap gap-2 mb-3 px-3">
                    <span className="fw-bold text-secondary small align-self-center me-2">الفلاتر النشطة:</span>
                    {search && (
                        <div className="filter-indicator">
                            <Search size={14} />
                            <span>بحث: {search}</span>
                            <X size={14} className="cursor-pointer" onClick={() => setSearch("")} />
                        </div>
                    )}
                    {status !== "all" && (
                        <div className="filter-indicator" style={{ borderColor: '#fef3c7', background: '#fffbeb', color: '#92400e' }}>
                            <Activity size={14} />
                            <span>الحالة: {status === 1 ? 'تم الدفع' : status === 0 ? 'قيد الانتظار' : status === 2 ? 'فشلت' : 'مستردة'}</span>
                            <X size={14} className="cursor-pointer" onClick={() => { setStatus("all"); setPageNumber(1); }} />
                        </div>
                    )}
                    {isCash !== "all" && (
                        <div className="filter-indicator" style={{ borderColor: '#dcfce7', background: '#f0fdf4', color: '#166534' }}>
                            {isCash ? <Banknote size={14} /> : <CreditCard size={14} />}
                            <span>النوع: {isCash ? 'نقدي (كاش)' : 'أونلاين (دفع إلكتروني)'}</span>
                            <X size={14} className="cursor-pointer" onClick={() => { setIsCash("all"); setPageNumber(1); }} />
                        </div>
                    )}
                    <button className="btn btn-link btn-sm text-danger fw-bold text-decoration-none" onClick={resetFilters}>مسح الكل</button>
                </div>
            )}

            {/* Search & Filter Bar */}
            <div className="search-area-card mb-4">
                <div className="search-input-box">
                    <Search className="search-icon-pos" size={18} />
                    <input
                        type="text"
                        placeholder="البحث برقم الفاتورة أو اسم العميل..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="d-flex align-items-center gap-3 flex-wrap">
                    <div className="d-flex align-items-center gap-2">
                        <span className="fw-bold text-secondary text-xs">الحالة:</span>
                        <select
                            className="filter-select-premium"
                            value={status}
                            onChange={(e) => {
                                const val = e.target.value;
                                setStatus(val === "all" ? "all" : parseInt(val) as PaymentStatus);
                                setPageNumber(1);
                            }}
                        >
                            <option value="all">الكل</option>
                            <option value="1">تم الدفع</option>
                            <option value="0">قيد الانتظار</option>
                            <option value="2">فشلت</option>
                            <option value="3">مستردة</option>
                        </select>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <span className="fw-bold text-secondary text-xs">النوع:</span>
                        <select
                            className="filter-select-premium"
                            value={isCash.toString()}
                            onChange={(e) => {
                                const val = e.target.value;
                                setIsCash(val === "all" ? "all" : val === "true");
                                setPageNumber(1);
                            }}
                        >
                            <option value="all">الكل</option>
                            <option value="true">كاش (نقدًا)</option>
                            <option value="false">أونلاين</option>
                        </select>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <span className="fw-bold text-secondary text-xs">العدد:</span>
                        <select
                            className="filter-select-premium"
                            value={pageSize}
                            onChange={(e) => {
                                setPageSize(parseInt(e.target.value));
                                setPageNumber(1);
                            }}
                        >
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="20">20</option>
                            <option value="50">50</option>
                        </select>
                    </div>

                    <div className="refresh-circle-btn" onClick={resetFilters} title="تفريغ الفلاتر">
                        <RefreshCw size={18} />
                    </div>
                </div>
            </div>

            {/* Transactions Table */}
            <div className="rate-table-box table-responsive">
                <table className="table mb-0">
                    <thead>
                        <tr>
                            <th>رقم الفاتورة</th>
                            <th>العميل</th>
                            <th>المبلغ</th>
                            <th>طريقة الدفع</th>
                            <th>حالة الدفع</th>
                            <th>تاريخ العملية</th>
                            <th>الإجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading && transactions.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="py-5 text-center">
                                    <ChipLoader visible={isLoading} pageName="المعاملات المالية" />
                                </td>
                            </tr>
                        ) : error && transactions.length === 0 ? (
                            <tr>
                                <td colSpan={7}>
                                    <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '30vh' }}>
                                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                                        <h6 className="text-secondary">{error}</h6>
                                        <button className="btn btn-primary btn-sm mt-3" onClick={fetchTransactions}>إعادة المحاولة</button>
                                    </div>
                                </td>
                            </tr>
                        ) : transactions.length > 0 ? (
                            transactions.map(t => (
                                <tr key={t.id}>
                                    <td>
                                        <span className="invoice-tag">#{t.invoiceNumber}</span>
                                    </td>
                                    <td>
                                        <div className="fw-bold text-dark">{t.customerName}</div>
                                    </td>
                                    <td>
                                        <span className="amount-tag">{t.amount.toLocaleString()} {t.currency || 'ج.م'}</span>
                                    </td>
                                    <td>
                                        <div className="d-flex align-items-center justify-content-center gap-2">
                                            {t.providerCode === "CASH" ? <Banknote size={16} className="text-success" /> : <CreditCard size={16} className="text-primary" />}
                                            <span>{t.paymentMethod}</span>
                                        </div>
                                    </td>
                                    <td>
                                        {getStatusBadge(t.status)}
                                    </td>
                                    <td>
                                        <div className="text-muted small fw-bold">
                                            <Calendar size={13} className="ms-1" />
                                            {t.createdAt ? new Date(t.createdAt).toLocaleDateString('ar-EG') : '---'}
                                        </div>
                                    </td>
                                    <td>
                                        <button
                                            className="btn btn-sm btn-light-info p-2 rounded-3 border-0"
                                            onClick={() => handleViewDetail(t.id)}
                                            disabled={isDetailLoading}
                                            title="عرض التفاصيل"
                                        >
                                            <Eye size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={7}>
                                    <div className="text-center py-5">
                                        <div className="text-secondary opacity-25 mb-4 d-flex justify-content-center">
                                            <Wallet size={80} strokeWidth={1} />
                                        </div>
                                        <p className="fw-bold text-dark fs-5 mb-1">لا توجد معاملات ماليّة</p>
                                        <p className="text-muted fw-bold opacity-75">جرب تعديل خيارات البحث والفلترة</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Pagination */}
                {!isLoading && totalPages > 1 && (
                    <div className="pagination-area">
                        <div className="text-muted fw-bold small">
                            عرض الصفحة {pageNumber} من {totalPages} (إجمالي {totalCount} معاملة)
                        </div>
                        <div className="d-flex gap-2">
                            <button
                                className="page-btn"
                                disabled={pageNumber === 1}
                                onClick={() => setPageNumber(p => p - 1)}
                            >
                                <ChevronRight size={18} />
                            </button>

                            <div className="d-flex gap-2">
                                {[...Array(totalPages)].map((_, i) => {
                                    const page = i + 1;
                                    if (totalPages > 5) {
                                        if (page === 1 || page === totalPages || (page >= pageNumber - 1 && page <= pageNumber + 1)) {
                                            return (
                                                <button
                                                    key={page}
                                                    className={`page-btn ${page === pageNumber ? 'active' : ''}`}
                                                    onClick={() => setPageNumber(page)}
                                                >
                                                    {page}
                                                </button>
                                            );
                                        } else if (page === pageNumber - 2 || page === pageNumber + 2) {
                                            return <span key={page} className="text-muted px-1">...</span>;
                                        }
                                        return null;
                                    }
                                    return (
                                        <button
                                            key={page}
                                            className={`page-btn ${page === pageNumber ? 'active' : ''}`}
                                            onClick={() => setPageNumber(page)}
                                        >
                                            {page}
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                className="page-btn"
                                disabled={pageNumber === totalPages}
                                onClick={() => setPageNumber(p => p + 1)}
                            >
                                <ChevronLeft size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Transaction Detail Modal */}
            {showModal && selectedTransaction && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content-glass" onClick={e => e.stopPropagation()}>
                        <div className="modal-header-premium">
                            <div className="d-flex align-items-center gap-3">
                                <Activity size={24} />
                                <h5 className="mb-0 fw-bold">تفاصيـل المعـاملـة المـاليـة</h5>
                            </div>
                            <X size={24} className="cursor-pointer" onClick={() => setShowModal(false)} />
                        </div>

                        <div className="py-2">
                            <div className="detail-info-row">
                                <div className="detail-label"><Hash size={16} /> رقم الفاتورة</div>
                                <div className="detail-value text-pink font-weight-bolder" style={{ color: '#f43f5e' }}>#{selectedTransaction.invoiceNumber}</div>
                            </div>
                            <div className="detail-info-row">
                                <div className="detail-label"><UserCircle size={16} /> اسم العميل</div>
                                <div className="detail-value">{selectedTransaction.customerName}</div>
                            </div>
                            <div className="detail-info-row">
                                <div className="detail-label"><DollarSign size={16} /> المبلغ الإجمالي</div>
                                <div className="detail-value text-success">{selectedTransaction.amount.toLocaleString()} {selectedTransaction.currency || 'ج.م'}</div>
                            </div>
                            <div className="detail-info-row">
                                <div className="detail-label"><Landmark size={16} /> طريقة الدفع</div>
                                <div className="detail-value">
                                    {selectedTransaction.paymentMethod}
                                    {selectedTransaction.providerCode === "CASH" ? ' (نقداً)' : ' (إلكتروني)'}
                                </div>
                            </div>
                            <div className="detail-info-row">
                                <div className="detail-label"><Activity size={16} /> حالة الدفع</div>
                                <div className="detail-value">{getStatusBadge(selectedTransaction.status)}</div>
                            </div>
                            <div className="detail-info-row">
                                <div className="detail-label"><Calendar size={16} /> تاريخ العملية</div>
                                <div className="detail-value">{selectedTransaction.createdAt ? new Date(selectedTransaction.createdAt).toLocaleString('ar-EG') : '---'}</div>
                            </div>
                            <div className="detail-info-row border-0">
                                <div className="detail-label"><Hash size={16} /> رقم العملية (بوابة)</div>
                                <div className="detail-value font-monospace text-secondary" style={{ fontSize: '0.85rem' }}>{selectedTransaction.gatewayTransactionId || 'غير متوفر (دفع كاش)'}</div>
                            </div>
                        </div>

                        <div className="p-4 bg-light text-center border-top">
                            <button className="btn action-btn-hub px-5" onClick={() => setShowModal(false)}>
                                إغـلاق النـافـذة
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
