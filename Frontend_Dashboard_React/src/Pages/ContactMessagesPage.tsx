import { useState, useEffect } from "react";
import * as ContactApi from "../api/ContactApi";
import Swal from "sweetalert2";
import ChipLoader from "../components/ChipLoader";


interface TbContactMessage {
    id: number;
    name: string;
    email: string;
    phoneNumber: string;
    subject: string;
    message: string;
    createdAt: string;
    isRead: boolean;
    adminNotes: string; // This holds the reply
}

export default function ContactMessagesPage() {
    const [messages, setMessages] = useState<TbContactMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedMessage, setSelectedMessage] = useState<TbContactMessage | null>(null);

    const [replyBody, setReplyBody] = useState("");
    const [validationError, setValidationError] = useState("");
    const [stats, setStats] = useState({ totalMessages: 0, pendingMessages: 0, repliedMessages: 0 });

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [totalResults, setTotalResults] = useState(0);

    // Filters
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<boolean | "all">("all");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");

    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        },);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        fetchMessages();
        fetchStats();
    }, [statusFilter, dateFrom, dateTo, debouncedSearchTerm, currentPage, pageSize]);

    // Clear validation error when user starts typing
    useEffect(() => {
        if (replyBody && replyBody.trim().length > 0) {
            setValidationError("");
        }
    }, [replyBody]);

    const fetchMessages = async () => {
        setLoading(true);
        setError(null);

        try {
            const params: ContactApi.VmContactMessageParams = {
                searchTerm: debouncedSearchTerm || undefined,
                isRead: statusFilter === "all" ? undefined : statusFilter,
                dateFrom: dateFrom || undefined,
                dateTo: dateTo || undefined,
                pageNumber: currentPage,
                pageSize: pageSize
            };

            const data = await ContactApi.getContactMessages(params);
            setMessages(data.data || []);
            setTotalPages(data.totalPages || 1);
            setTotalResults(data.totalCount || 0);
        } catch (err) {
            console.error("Error fetching messages:", err);
            setError("تعذر تحميل قائمة الرسائل، تأكد من الاتصال بالسيرفر");

        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const data = await ContactApi.getContactStats();
            setStats(data);
        } catch (err) {
            console.error("Error fetching contact stats:", err);
        }
    };

    const resetFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");
        setDateFrom("");
        setDateTo("");
        setCurrentPage(1);
    };

    const handleReply = async () => {
        if (!selectedMessage) return;

        if (!replyBody || replyBody.trim().length === 0) {
            setValidationError("يرجى كتابة نص الرد أولاً");
            return;
        }

        try {
            const res = await ContactApi.replyToMessage({
                messageId: selectedMessage.id,
                replyBody: replyBody
            });
            if (res.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'تم الرد!',
                    text: 'تم إرسال الرد بنجاح وتحديث حالة الرسالة.',
                    confirmButtonColor: '#cb0c9f'
                });
                setReplyBody("");
                setValidationError("");
                setSelectedMessage(null);
                fetchMessages();
                fetchStats();
            }
        } catch (err: any) {
            Swal.fire("خطأ", err.response?.data?.message || "فشل إرسال الرد", "error");
        }
    };

    // const totalMessages = messages.length;
    // const repliedCount = messages.filter(m => m.isRead).length;
    // const pendingCount = totalMessages - repliedCount;

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    }

    return (
        <div className="container-fluid py-4" style={{ direction: 'rtl', minHeight: '100vh' }}>
            <div className="row">
                <div className="col-12">
                    <div className="card shadow-sm border-radius-lg overflow-hidden border-0">
                        {/* Header Section */}
                        <div className="card-header p-4 bg-gradient-primary d-flex justify-content-between align-items-center flex-wrap" style={{ borderRadius: '15px 15px 0 0' }}>
                            <div className="d-flex align-items-center gap-3">
                                <div className="bg-white p-2 rounded-3 shadow-info">
                                    <i className="fa fa-envelope-open-text text-primary fa-lg"></i>
                                </div>
                                <div>
                                    <h4 className="mb-0 text-white font-weight-bolder">مركز رسائل العملاء</h4>
                                    <p className="text-white opacity-8 text-xs mb-0">نظرة عامة على شكاوى واستفسارات العملاء والردود عليها</p>
                                </div>
                            </div>
                            <div className="bg-white p-2 px-3 rounded-pill d-flex align-items-center gap-2 shadow-sm">
                                <span className="text-xs text-secondary font-weight-bold">
                                    {(debouncedSearchTerm || statusFilter !== "all" || dateFrom || dateTo) ? "إجمالي نتائج البحث:" : "إجمالي الرسائل:"}
                                </span>
                                <span className="text-sm font-weight-bolder text-primary">{totalResults}</span>
                            </div>
                        </div>

                        {/* Hub style stats row */}
                        <div className="px-4 pt-3 pb-4 bg-white border-bottom">
                            <div className="row g-3">
                                <div className="px-4 pt-3 pb-4 bg-white border-bottom">
                                    <div className="row g-3">
                                        <div className="col-12 col-md-4">
                                            <div className="stat-card-new"
                                                onClick={() => setStatusFilter("all")}
                                                style={{ '--theme-color': '#3b82f6', '--theme-bg': '#eff6ff', '--theme-shadow': 'rgba(59,130,246,0.35)' } as any}>
                                                <div className="stat-info-new">
                                                    <span className="stat-value-new">{stats.totalMessages}</span>
                                                    <span className="stat-label-new">كل الرسائل</span>
                                                </div>
                                                <div className="stat-icon-new" style={{ background: '#3b82f6' }}>
                                                    <i className="fa fa-inbox"></i>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-12 col-md-4">
                                            <div className="stat-card-new"
                                                onClick={() => setStatusFilter(false)}
                                                style={{ '--theme-color': '#f59e0b', '--theme-bg': '#fffbeb', '--theme-shadow': 'rgba(245,158,11,0.35)' } as any}>
                                                <div className="stat-info-new">
                                                    <span className="stat-value-new">{stats.pendingMessages}</span>
                                                    <span className="stat-label-new">بانتظار الرد</span>
                                                </div>
                                                <div className="stat-icon-new" style={{ background: '#f59e0b' }}>
                                                    <i className="fa fa-clock"></i>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-12 col-md-4">
                                            <div className="stat-card-new"
                                                onClick={() => setStatusFilter(true)}
                                                style={{ '--theme-color': '#10b981', '--theme-bg': '#ecfdf5', '--theme-shadow': 'rgba(16,185,129,0.35)' } as any}>
                                                <div className="stat-info-new">
                                                    <span className="stat-value-new">{stats.repliedMessages}</span>
                                                    <span className="stat-label-new">تم الرد</span>
                                                </div>
                                                <div className="stat-icon-new" style={{ background: '#10b981' }}>
                                                    <i className="fa fa-check-circle"></i>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Active Filters Display */}
                        {(searchTerm || statusFilter !== 'all' || dateFrom || dateTo) && (
                            <div className="px-4 py-3 bg-light border-bottom d-flex align-items-center gap-2 flex-wrap">
                                <div className="d-flex align-items-center gap-2 me-2">
                                    <i className="fa fa-filter text-primary text-xs"></i>
                                    <span className="text-xs font-weight-bold text-dark">الفلاتر النشطة:</span>
                                </div>

                                {searchTerm && (
                                    <div className="filter-chip">
                                        <span>البحث: {searchTerm}</span>
                                        <i className="fa fa-times-circle filter-chip-remove" onClick={() => setSearchTerm("")}></i>
                                    </div>
                                )}

                                {statusFilter !== 'all' && (
                                    <div className="filter-chip" style={{
                                        background: statusFilter === true ? '#ecfdf5' : '#fffbeb',
                                        color: statusFilter === true ? '#047857' : '#b45309',
                                        borderColor: statusFilter === true ? '#d1fae5' : '#fef3c7'
                                    }}>
                                        <span>الحالة: {statusFilter === true ? 'تم الرد' : 'بانتظار الرد'}</span>
                                        <i className="fa fa-times-circle filter-chip-remove" style={{
                                            color: statusFilter === true ? '#6ee7b7' : '#fcd34d'
                                        }} onClick={() => setStatusFilter("all")}></i>
                                    </div>
                                )}

                                {(dateFrom || dateTo) && (
                                    <div className="filter-chip" style={{ background: '#f5f3ff', color: '#6d28d9', borderColor: '#ede9fe' }}>
                                        <span>التاريخ: {dateFrom || '---'} إلى {dateTo || '---'}</span>
                                        <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#c4b5fd' }} onClick={() => { setDateFrom(""); setDateTo(""); }}></i>
                                    </div>
                                )}

                                <button className="btn btn-link text-danger text-xxs mb-0 p-0 ms-auto font-weight-bold text-decoration-none" onClick={resetFilters}>
                                    إعادة تعيين الكل
                                </button>
                            </div>
                        )}

                        {/* Search & Filters Section - MATCHING OrdersPage STYLE */}
                        <div className="card-body p-4 border-bottom bg-light-soft">
                            <div className="row g-3 align-items-center">
                                {/* Search Bar */}
                                <div className="col-lg-4 col-12">
                                    <div className="input-group input-group-outline bg-white border rounded-3 shadow-sm">
                                        <input
                                            type="text"
                                            className="form-control border-0 px-3 py-2"
                                            placeholder="ابحث بالاسم، الإيميل، أو الموضوع..."
                                            value={searchTerm}
                                            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                            style={{ height: '46px' }}
                                        />
                                    </div>
                                </div>

                                {/* From Date */}
                                <div className="col-lg-2 col-6">
                                    <div className="d-flex flex-column bg-white border rounded-3 shadow-sm px-2 py-1" style={{ height: '46px' }}>
                                        <label className="text-xxs font-weight-bold mb-0 opacity-7" style={{ fontSize: '10px', color: '#7b809a' }}>من تاريخ</label>
                                        <input
                                            type="date"
                                            className="form-control border-0 p-0"
                                            value={dateFrom}
                                            onChange={(e) => { setDateFrom(e.target.value); setCurrentPage(1); }}
                                            style={{ height: '22px', fontSize: '13px', backgroundColor: 'transparent', boxShadow: 'none' }}
                                        />
                                    </div>
                                </div>

                                {/* To Date */}
                                <div className="col-lg-2 col-6">
                                    <div className="d-flex flex-column bg-white border rounded-3 shadow-sm px-2 py-1" style={{ height: '46px' }}>
                                        <label className="text-xxs font-weight-bold mb-0 opacity-7" style={{ fontSize: '10px', color: '#7b809a' }}>إلى تاريخ</label>
                                        <input
                                            type="date"
                                            className="form-control border-0 p-0"
                                            value={dateTo}
                                            onChange={(e) => { setDateTo(e.target.value); setCurrentPage(1); }}
                                            style={{ height: '22px', fontSize: '13px', backgroundColor: 'transparent', boxShadow: 'none' }}
                                        />
                                    </div>
                                </div>

                                <div className="col-lg-1 col-6">
                                    <button className="btn bg-gradient-dark w-100 mb-0 d-flex align-items-center justify-content-center gap-2 shadow-sm rounded-3 px-1" style={{ height: '46px' }} onClick={fetchMessages}>
                                        <i className="fa fa-sync-alt rotate-icon text-sm"></i>
                                        <span className="font-weight-bold">تحديث</span>
                                    </button>
                                </div>

                                <div className="col-lg-1 col-6">
                                    <button className="btn btn-outline-secondary w-100 mb-0 d-flex align-items-center justify-content-center gap-2 rounded-3 px-1" style={{ height: '46px', borderStyle: 'dashed' }} onClick={resetFilters}>
                                        <i className="fa fa-trash-alt text-sm"></i>
                                        <span className="font-weight-bold">تفريغ</span>
                                    </button>
                                </div>

                                {/* Rows Per Page */}
                                <div className="col-lg-2 col-12">
                                    <div className="d-flex flex-column align-items-center justify-content-center h-100">
                                        <div className="border rounded-3 bg-white px-2 py-1  d-flex align-items-center" style={{ width: '100%', borderColor: '#e2e8f0', height: '46px' }}>
                                            <select
                                                className="border-0 bg-transparent p-0 text-center font-weight-bold w-100"
                                                style={{ fontSize: '13px', cursor: 'pointer', boxShadow: 'none', appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none', outline: 'none' }}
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

                                {/* Status Toggle Row */}
                                <div className="col-12">
                                    <div className="p-2 bg-white border border-radius-lg shadow-soft mt-1 text-center">
                                        <div className="d-flex align-items-center justify-content-center gap-2 flex-wrap" style={{ direction: 'rtl' }}>
                                            <button
                                                className={`btn btn-sm mb-0 px-4 rounded-pill transition-all border ${statusFilter === "all" ? 'bg-gradient-primary text-white border-0 shadow-primary scale-105' : 'bg-transparent text-dark'}`}
                                                style={{ height: '36px', minWidth: '120px', fontWeight: 'bold' }}
                                                onClick={() => setStatusFilter("all")}
                                            >
                                                الكل
                                            </button>
                                            <button
                                                className={`btn btn-sm mb-0 px-4 rounded-pill transition-all border ${statusFilter === false ? 'bg-gradient-warning text-white border-0 shadow-warning scale-105' : 'bg-transparent text-dark'}`}
                                                style={{ height: '36px', minWidth: '120px', fontWeight: 'bold' }}
                                                onClick={() => setStatusFilter(false)}
                                            >
                                                بانتظار الرد
                                            </button>
                                            <button
                                                className={`btn btn-sm mb-0 px-4 rounded-pill transition-all border ${statusFilter === true ? 'bg-gradient-success text-white border-0 shadow-success scale-105' : 'bg-transparent text-dark'}`}
                                                style={{ height: '36px', minWidth: '120px', fontWeight: 'bold' }}
                                                onClick={() => setStatusFilter(true)}
                                            >
                                                تم الرد
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Table Section */}
                        <div className="card-body px-0 pt-0 pb-2">
                            <div className="table-responsive p-0">
                                {loading ? (
                                    <div className="text-center py-5">
                                        <ChipLoader visible={loading} pageName="رسائل العملاء" />
                                    </div>
                                ) : error ? (
                                    <div className="text-center py-5">
                                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                                        <h6 className="text-secondary">{error}</h6>
                                        <button className="btn btn-primary btn-sm mt-3" onClick={fetchMessages}>حاول مرة أخرى</button>
                                    </div>
                                ) : (
                                    <table className="table align-items-center mb-0">
                                        <thead>
                                            <tr>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">بيانات المرسل</th>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2">الموضوع والرسالة</th>
                                                <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">الحالة</th>
                                                <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">التاريخ</th>
                                                <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 pe-4">الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {messages.length > 0 ? (
                                                messages.map((m) => (
                                                    <tr key={m.id} className="table-row-hover transition-all">
                                                        <td className="ps-4">
                                                            <div className="d-flex flex-column">
                                                                <span className="mb-0 text-sm font-weight-bold text-dark">{m.name}</span>
                                                                <span className="text-xxs text-secondary opacity-8">{m.email}</span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="d-flex flex-column">
                                                                <span className="text-xs font-weight-bold text-dark">{m.subject}</span>
                                                                <span className="text-xxs text-secondary text-truncate" style={{ maxWidth: '250px' }}>{m.message}</span>
                                                            </div>
                                                        </td>
                                                        <td className="align-middle text-center">
                                                            {m.isRead ? (
                                                                <span className="badge badge-sm bg-gradient-success rounded-pill px-3">
                                                                    <i className="fa fa-check-circle me-1"></i> تم الرد
                                                                </span>
                                                            ) : (
                                                                <span className="badge badge-sm bg-gradient-warning rounded-pill px-3">
                                                                    <i className="fa fa-clock me-1"></i> بانتظار الرد
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="align-middle text-center">
                                                            <div className="d-flex flex-column">
                                                                <span className="text-secondary text-xs font-weight-bold">
                                                                    {new Date(m.createdAt).toLocaleDateString('ar-EG')}
                                                                </span>
                                                                <span className="text-xxs text-muted">
                                                                    {new Date(m.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="align-middle text-center pe-4">
                                                            <button
                                                                className="btn btn-icon-only btn-rounded btn-outline-info mb-0 d-inline-flex align-items-center justify-content-center"
                                                                title="عرض والرد"
                                                                onClick={() => {
                                                                    setSelectedMessage(m);
                                                                    setReplyBody(m.adminNotes || ""); // Pre-fill if already replied
                                                                }}
                                                            >
                                                                <i className="fa fa-reply"></i>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={5} className="text-center py-5">
                                                        <div className="py-4">
                                                            <i className="fa fa-envelope-open fa-3x text-light mb-3"></i>
                                                            <h6 className="text-secondary font-weight-normal">لا توجد رسائل مطابقة حالياً</h6>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                )}
                            </div>

                            {/* Pagination Controls - MATCHING OrdersPage STYLE */}
                            {!loading && totalPages > 1 && (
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

            {/* View/Reply Modal */}
            {selectedMessage && (
                <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', direction: 'rtl' }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content border-radius-xl border-0 shadow-lg animate__animated animate__fadeInUp">
                            {/* Modal Header */}
                            <div className="modal-header bg-gradient-primary border-radius-top-xl p-4 d-flex align-items-center justify-content-between">
                                <div className="text-end">
                                    <h5 className="modal-title font-weight-bolder text-white mb-0">تفاصيل تذكرة الدعم</h5>
                                    <p className="text-white opacity-8 text-xs mb-0">تذكرة رقم #{selectedMessage.id}</p>
                                </div>
                                <button
                                    type="button"
                                    className="btn btn-link text-white p-0 mb-0"
                                    onClick={() => setSelectedMessage(null)}
                                    style={{ fontSize: '1.2rem', opacity: '0.8' }}
                                >
                                    <i className="fa fa-times"></i>
                                </button>
                            </div>

                            <div className="modal-body p-4 text-end custom-modal-body bg-gray-100">
                                {/* Info Cards */}
                                <div className="row g-3 mb-4">
                                    <div className="col-md-6">
                                        <div className="p-3 bg-white border-radius-lg shadow-sm d-flex align-items-center gap-3">
                                            <div className="icon icon-shape icon-sm bg-gradient-primary shadow text-center border-radius-md" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <i className="fa fa-user text-white opacity-10"></i>
                                            </div>
                                            <div>
                                                <p className="text-xxs font-weight-bold mb-0 text-secondary">الاسم بالكامل</p>
                                                <h6 className="text-sm font-weight-bold mb-0 text-dark">{selectedMessage.name}</h6>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="p-3 bg-white border-radius-lg shadow-sm d-flex align-items-center gap-3">
                                            <div className="icon icon-shape icon-sm bg-gradient-info shadow text-center border-radius-md" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <i className="fa fa-envelope text-white opacity-10"></i>
                                            </div>
                                            <div>
                                                <p className="text-xxs font-weight-bold mb-0 text-secondary">البريد الإلكتروني</p>
                                                <h6 className="text-sm font-weight-bold mb-0 text-dark">{selectedMessage.email}</h6>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Message Conversation Area */}
                                <div className="message-thread p-3 bg-white border-radius-lg border mb-4">
                                    <h6 className="text-xs text-uppercase text-secondary font-weight-black border-bottom pb-2 mb-3">سجل المراسلات</h6>

                                    {/* User Message Bubble */}
                                    <div className="user-message mb-4">
                                        <div className="d-flex align-items-center gap-2 mb-2">
                                            <span className="badge bg-light text-dark border px-3 rounded-pill text-xxs font-weight-black">العميل</span>
                                            <span className="text-xxs text-muted">{new Date(selectedMessage.createdAt).toLocaleString('ar-EG')}</span>
                                        </div>
                                        <div className="p-3 border-radius-lg shadow-none position-relative" style={{ backgroundColor: '#f0f2f5', borderRight: '4px solid #cb0c9f' }}>
                                            <h6 className="text-sm font-weight-black text-dark mb-2">الموضوع: {selectedMessage.subject}</h6>
                                            <p className="text-sm text-dark mb-0 whitespace-pre-wrap">{selectedMessage.message}</p>
                                        </div>
                                    </div>

                                    {/* Admin Reply Bubble */}
                                    {selectedMessage.isRead && selectedMessage.adminNotes && (
                                        <div className="admin-message mb-4 animate__animated animate__fadeIn">
                                            <div className="d-flex align-items-center gap-2 mb-2 justify-content-start">
                                                <span className="badge bg-gradient-success px-3 rounded-pill text-xxs">رد الإدارة</span>
                                                <span className="text-xxs text-muted">تم الرد</span>
                                            </div>
                                            <div className="p-3 border-radius-lg border shadow-sm" style={{ backgroundColor: '#f8fff9', borderRight: '4px solid #82d616' }}>
                                                <p className="text-sm text-dark mb-0 whitespace-pre-wrap">{selectedMessage.adminNotes}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Reply Action Area */}
                                <div className="reply-form pt-4">
                                    <div className="d-flex align-items-center gap-2 mb-3">
                                        <div className="bg-gradient-primary rounded-circle p-2 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                                            <i className="fa fa-reply text-white text-xs"></i>
                                        </div>
                                        <h6 className="mb-0 font-weight-bolder text-dark">كتابة رد جديد أو تعديل الرد</h6>
                                    </div>
                                    <div className={`input-group input-group-outline bg-white ${validationError ? 'is-invalid' : ''}`}>
                                        <textarea
                                            className={`form-control border p-3 rounded-3 ${validationError ? 'border-danger' : ''}`}
                                            rows={4}
                                            placeholder="أهلاً بك، بخصوص استفسارك..."
                                            value={replyBody}
                                            onChange={(e) => {
                                                setReplyBody(e.target.value);
                                                if (validationError) setValidationError("");
                                            }}
                                            style={{ fontSize: '14px', lineHeight: '1.6' }}
                                        ></textarea>
                                    </div>
                                    {validationError && (
                                        <div className="text-danger text-xs mt-1 font-weight-bold animate__animated animate__fadeIn">
                                            <i className="fa fa-exclamation-circle me-1"></i> {validationError}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="modal-footer border-0 p-4 pt-0 bg-gray-100 border-radius-bottom-xl gap-2 justify-content-start">
                                <button type="button" className="btn btn-secondary px-4 py-2 rounded-pill mb-0" onClick={() => { setSelectedMessage(null); setValidationError(""); }}>إغلاق</button>
                                <button type="button" className="btn bg-gradient-primary px-5 py-2 rounded-pill mb-0 shadow-primary" onClick={handleReply}>
                                    <i className="fa fa-paper-plane me-2 text-xs"></i> {selectedMessage.isRead ? "تحديث الرد" : "إرسال الرد للعميل"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .table-row-hover:hover { background-color: #f8f9fa !important; }
                .transition-all { transition: all 0.2s ease-in-out; }
                .bg-light-soft { background-color: #fbfbfb; }
                .bg-success-soft { background-color: #f0fff4; }
                .border-success-light { border-color: #c6f6d5 !important; }
                .badge-sm { text-transform: none; font-weight: 600; padding: 0.5em 0.8em; border-radius: 50px; }
                .shadow-primary { box-shadow: 0 4px 10px 0 rgba(203, 12, 159, 0.4); }
                .shadow-warning { box-shadow: 0 4px 10px 0 rgba(251, 207, 51, 0.4); }
                .shadow-success { box-shadow: 0 4px 10px 0 rgba(102, 212, 50, 0.4); }
                .shadow-soft { box-shadow: inset 0 1px 2px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.02); }
                .btn-rounded { width: 36px; height: 36px; border-radius: 50% !important; }
                .rotate-icon:hover { transform: rotate(180deg); transition: transform 0.4s; }
                .scale-105 { transform: scale(1.05); }
                .whitespace-pre-wrap { white-space: pre-wrap; }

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
                    color: white;
                    box-shadow: 0 10px 20px -5px var(--theme-shadow);
                    z-index: 1;
                    transition: all 0.5s ease;
                }

                .stat-card-new:hover .stat-icon-new {
                    transform: rotate(-10deg) scale(1.15);
                    opacity: 0.9;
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
        </div>
    );
}
