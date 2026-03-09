import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from 'lucide-react';
import * as UserApi from "../api/UserApi";
import { BASE_URL } from "../api/ApiConfig";
import Swal from "sweetalert2";
import ChipLoader from "../components/ChipLoader";


// ============================================
// Interfaces
// ============================================
export interface UserListItem {
    id: string;
    userName: string;
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    phoneNumber: string;
    roles: string[];
    createdAt: string;
    isActive: boolean;
    imageUser: string; // 👈 إضافة مسار الصورة هنا
}

// ============================================
// Main Page Component
// ============================================

export default function UsersListPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [users, setUsers] = useState<UserListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [roleFilters, setRoleFilters] = useState<string[]>(
        searchParams.get("role") ? searchParams.get("role")!.split(',') : []
    );
    const [activeFilter, setActiveFilter] = useState<string>(searchParams.get("status") || "all");
    const [todayOnly, setTodayOnly] = useState<boolean>(searchParams.get("filter") === "today");
    const [staffOnly, setStaffOnly] = useState<boolean>(searchParams.get("role") === "staff");

    // --- ضيف دول هنا ---
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const totalPages = Math.ceil(totalCount / pageSize);

    // Sync roleFilter with searchParams if it changes from external source
    useEffect(() => {
        const role = searchParams.get("role");
        if (role === "staff") {
            setStaffOnly(true);
            setRoleFilters([]);
        } else if (role === "all") {
            setRoleFilters([]);
            setStaffOnly(false);
        } else if (role) {
            setRoleFilters(role.split(','));
            setStaffOnly(false);
        } else {
            setRoleFilters([]);
            setStaffOnly(false);
        }

        const filter = searchParams.get("filter");
        setTodayOnly(filter === "today");

        const status = searchParams.get("status");
        setActiveFilter(status || "all");
    }, [searchParams]);

    const roleOptions = [
        { value: "Admin", label: "مسؤول (Admin)" },
        { value: "ProductManager", label: "مدير منتجات" },
        { value: "Warehouse", label: "أمين مخزن" },
        { value: "Delivery", label: "مندوب توصيل" },
        { value: "OrderVerifier", label: "مراجع طلبات" },
        { value: "Customer", label: "عميل" },
    ];

    // Fetch users whenever roleFilter OR activeFilter OR searchQuery OR component mounts
    useEffect(() => {
        const delaySearch = setTimeout(() => {
            fetchUsers();
        },);
        return () => clearTimeout(delaySearch);
    }, [roleFilters, activeFilter, searchQuery, currentPage, pageSize, todayOnly, staffOnly]);

    const fetchUsers = async () => {
        setLoading(true);
        setError(null);
        try {
            const params: UserApi.VmUserParams = {
                pageNumber: currentPage,
                pageSize: pageSize
            };
            if (searchQuery) params.searchTerm = searchQuery;
            if (activeFilter === "active") params.isActive = "true";
            else if (activeFilter === "blocked") params.isActive = "false";
            if (staffOnly) params.staffOnly = "true";
            if (todayOnly) params.isToday = "true";

            if (!staffOnly && roleFilters.length > 0) {
                params.roles = roleFilters;
            }

            const data = await UserApi.getUsers(params);

            setUsers(data.data || []);
            setTotalCount(data.totalCount || 0);
        } catch (err) {
            console.error("Error fetching users:", err);
            setError("تعذر تحميل بيانات المستخدمين، تأكد من الاتصال بالسيرفر");
        } finally {
            setLoading(false);
        }
    };
    const resetFilters = () => {
        setSearchQuery("");
        setRoleFilters([]);
        setActiveFilter("all");
        setTodayOnly(false);
        setStaffOnly(false);
        setCurrentPage(1);
    };

    const toggleRoleFilter = (role: string) => {
        setCurrentPage(1);
        setStaffOnly(false); // Clear staff only when selecting specific role
        if (role === "all") {
            setRoleFilters([]);
        } else {
            setRoleFilters(prev =>
                prev.includes(role)
                    ? prev.filter(r => r !== role)
                    : [...prev, role]
            );
        }
    };

    const toggleTodayOnly = () => {
        setCurrentPage(1);
        setTodayOnly(!todayOnly);
    };

    const toggleStaffOnly = () => {
        setCurrentPage(1);
        setRoleFilters([]); // Clear specific roles when toggling staff
        setStaffOnly(!staffOnly);
    };

    const handleToggleStatus = async (userId: string) => {
        try {
            const data = await UserApi.toggleUserStatus(userId);

            setUsers(users.map(u => u.id === userId ? { ...u, isActive: data.status } : u));
            Swal.fire({
                icon: 'success',
                title: data.message || 'تم تحديث الحالة',
                timer: 1500,
                showConfirmButton: false
            });
        } catch (err: any) {
            console.error("Error toggling status:", err);
            const errorMsg = typeof err.response?.data === 'string'
                ? err.response.data
                : err.response?.data?.message || 'حدث خطأ أثناء تحديث الحالة';
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: errorMsg
            });
        }
    };



    return (
        <>
            <div className="container-fluid py-4">
                <div className="col-12 d-flex align-items-center justify-content-between mb-4">
                    <div>
                        <h5 className="mb-0 font-weight-bolder text-dark">كافة المستخدمين</h5>
                        <p className="text-xs text-secondary mb-0">إدارة ومتابعة كافة الحسابات المسجلة في النظام</p>
                    </div>
                    <button
                        className="custom-back-btn"
                        onClick={() => navigate("/users-management")}
                    >
                        <span>رجوع</span>
                        <ArrowLeft size={18} />
                    </button>
                </div>
                <div className="row">
                    <div className="col-12">
                        <div className="card shadow-sm border-radius-lg">

                            {/* Header - Same as OrdersPage */}
                            <div className="card-header p-4 bg-gradient-primary d-flex justify-content-between align-items-center flex-wrap" style={{ borderRadius: '15px 15px 0 0' }}>
                                <div className="d-flex align-items-center gap-3">
                                    <div className="bg-white p-2 rounded-3 shadow-info">
                                        <i className="fa fa-users text-primary fa-lg"></i>
                                    </div>
                                    <div>
                                        <h4 className="mb-0 text-white font-weight-bolder">إدارة المستخدمين</h4>
                                        <p className="text-white opacity-8 text-xs mb-0">متابعة حسابات الموظفين والعملاء وإدارة صلاحياتهم</p>
                                    </div>
                                </div>
                                <div className="d-flex gap-2">
                                    <div
                                        className={`p-2 px-3 rounded-pill d-flex align-items-center gap-2 shadow-sm cursor-pointer transition-all ${todayOnly ? 'bg-warning text-white' : 'bg-white'}`}
                                        onClick={toggleTodayOnly}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <i className={`fa fa-calendar-day ${todayOnly ? 'text-white' : 'text-warning'}`}></i>
                                        <span className={`text-xs font-weight-bold ${todayOnly ? 'text-white' : 'text-secondary'}`}>مضاف اليوم</span>
                                        <span className={`badge rounded-pill ${todayOnly ? 'bg-white text-warning shadow-sm' : 'bg-light text-warning'}`} style={{ fontSize: '11px', padding: '4px 8px' }}>
                                            {users.filter(u => new Date(u.createdAt).toDateString() === new Date().toDateString()).length}
                                        </span>
                                    </div>

                                    <div
                                        className={`p-2 px-3 rounded-pill d-flex align-items-center gap-2 shadow-sm cursor-pointer transition-all ${staffOnly ? 'bg-info text-white' : 'bg-white'}`}
                                        onClick={toggleStaffOnly}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        <i className={`fa fa-shield-alt ${staffOnly ? 'text-white' : 'text-info'}`}></i>
                                        <span className={`text-xs font-weight-bold ${staffOnly ? 'text-white' : 'text-secondary'}`}>طاقم العمل (Staff)</span>
                                    </div>

                                    <div className="bg-white p-2 px-3 rounded-pill d-flex align-items-center gap-2 shadow-sm">
                                        <i className="fa fa-users text-primary"></i>
                                        <span className="text-xs text-secondary font-weight-bold">إجمالي المستخدمين:</span>
                                        <span className="text-sm font-weight-bolder text-primary">{totalCount}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Active Filters Display */}
                            {(searchQuery || roleFilters.length > 0 || activeFilter !== "all" || todayOnly || staffOnly) && (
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

                                    {roleFilters.map(role => (
                                        <div key={role} className="filter-chip" style={{ background: '#f5f3ff', color: '#6d28d9', borderColor: '#ede9fe' }}>
                                            <span>الرتبة: {roleOptions.find(o => o.value === role)?.label || role}</span>
                                            <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#c4b5fd' }} onClick={() => toggleRoleFilter(role)}></i>
                                        </div>
                                    ))}

                                    {staffOnly && (
                                        <div className="filter-chip" style={{ background: '#e0f2fe', color: '#0369a1', borderColor: '#bae6fd' }}>
                                            <span>طاقم العمل (Staff)</span>
                                            <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#7dd3fc' }} onClick={toggleStaffOnly}></i>
                                        </div>
                                    )}

                                    {todayOnly && (
                                        <div className="filter-chip" style={{ background: '#fffbeb', color: '#b45309', borderColor: '#fef3c7' }}>
                                            <span>مضاف اليوم</span>
                                            <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#fcd34d' }} onClick={() => setTodayOnly(false)}></i>
                                        </div>
                                    )}

                                    {activeFilter !== "all" && (
                                        <div className="filter-chip" style={{
                                            background: activeFilter === 'active' ? '#ecfdf5' : '#fff1f2',
                                            color: activeFilter === 'active' ? '#047857' : '#be123c',
                                            borderColor: activeFilter === 'active' ? '#d1fae5' : '#ffe4e6'
                                        }}>
                                            <span>الحالة: {activeFilter === 'active' ? 'نشط' : 'محظور'}</span>
                                            <i className="fa fa-times-circle filter-chip-remove" style={{
                                                color: activeFilter === 'active' ? '#6ee7b7' : '#fda4af'
                                            }} onClick={() => setActiveFilter("all")}></i>
                                        </div>
                                    )}

                                    <button className="btn btn-link text-danger text-xxs mb-0 p-0 ms-auto font-weight-bold text-decoration-none" onClick={resetFilters}>
                                        إعادة تعيين الكل
                                    </button>
                                </div>
                            )}

                            {/* Filters Section - EXACTLY SAME AS OrdersPage */}
                            <div className="card-body p-4 border-bottom bg-light-soft">
                                <div className="row g-3 align-items-center">
                                    {/* Search Bar */}
                                    <div className="col-lg-5 col-12">
                                        <div className="input-group input-group-outline bg-white border rounded-3 shadow-sm">
                                            <input
                                                type="text"
                                                className="form-control border-0 px-3 py-2"
                                                placeholder="ابحث بالاسم، اسم المستخدم، البريد، أو رقم الهاتف..."
                                                value={searchQuery}
                                                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                                style={{ height: '46px' }}
                                            />
                                        </div>
                                    </div>

                                    <div className="col-lg-2 col-6">
                                        <select
                                            className="form-select border rounded-3 shadow-sm px-3"
                                            style={{ height: '46px', fontSize: '14px', border: '1px solid #d2d6da' }}
                                            value={activeFilter}
                                            onChange={(e) => { setActiveFilter(e.target.value); setCurrentPage(1); }}
                                        >
                                            <option value="all">كل الحالات</option>
                                            <option value="active">الحسابات النشطة</option>
                                            <option value="blocked">الحسابات المحظورة</option>
                                        </select>
                                    </div>

                                    <div className="col-lg-2 col-6">
                                        <button className="btn bg-gradient-dark w-100 mb-0 d-flex align-items-center justify-content-center gap-2 shadow-sm rounded-3 px-1" style={{ height: '46px' }} onClick={fetchUsers}>
                                            <i className="fa fa-sync-alt rotate-icon text-sm"></i>
                                            <span className="font-weight-bold">تحديث</span>
                                        </button>
                                    </div>

                                    <div className="col-lg-2 col-6">
                                        <button className="btn btn-outline-secondary w-100 mb-0 d-flex align-items-center justify-content-center gap-2 rounded-3 px-1" style={{ height: '46px', borderStyle: 'dashed' }} onClick={resetFilters}>
                                            <i className="fa fa-trash-alt text-sm"></i>
                                            <span className="font-weight-bold">تفريغ</span>
                                        </button>
                                    </div>

                                    {/* Rows Per Page */}
                                    <div className="col-lg-1 col-6">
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
                                                    <option value={100}>100 صف</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Tabs Row - Same as OrdersPage */}
                                    <div className="col-lg-12">
                                        <div className="p-3 bg-white border border-radius-lg shadow-soft mt-2 text-center">
                                            <p className="text-xxs text-secondary font-weight-black mb-3 text-uppercase opacity-7">تصفية حسب نوع الحساب (الرتبة)</p>
                                            <div className="d-flex align-items-center justify-content-center gap-2 flex-wrap" style={{ direction: 'rtl' }}>
                                                <button
                                                    className={`btn btn-sm mb-0 px-4 rounded-pill transition-all border ${(roleFilters.length === 0 && !staffOnly) ? 'bg-dark text-white shadow-dark scale-105' : 'bg-white text-secondary border-light-gray hover-bg-light'}`}
                                                    style={{ height: '38px', minWidth: '110px', fontWeight: '800', fontSize: '12px' }}
                                                    onClick={() => toggleRoleFilter("all")}
                                                >
                                                    جميع المستخدمين
                                                </button>

                                                {roleOptions.map(opt => (
                                                    <button
                                                        key={opt.value}
                                                        className={`btn btn-sm mb-0 px-4 rounded-pill transition-all border ${roleFilters.includes(opt.value) ? 'bg-gradient-primary text-white border-0 shadow-primary scale-105' : 'bg-white text-secondary border-light-gray hover-bg-light'}`}
                                                        style={{ height: '38px', minWidth: '110px', fontWeight: '800', fontSize: '12px' }}
                                                        onClick={() => toggleRoleFilter(opt.value)}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Users Table - EXACT SAME STRUCTURE AS OrdersPage */}
                            <div className="card-body px-0 pt-0 pb-2">
                                <div className="table-responsive p-0">

                                    <table className="table align-items-center mb-0">
                                        <thead>
                                            <tr>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">بيانات المستخدم</th>
                                                <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2">اسم المستخدم</th>
                                                <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">رقم الموبايل</th>
                                                <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">البريد الإلكتروني</th>
                                                <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">نوع الحساب</th>
                                                <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">حالة الحساب</th>
                                                <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 pe-4">الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr>
                                                    <td colSpan={7} className="text-center py-5">
                                                        <ChipLoader visible={loading} pageName="المستخدمين" />
                                                    </td>
                                                </tr>
                                            ) : error ? (
                                                <tr>
                                                    <td colSpan={7} className="text-center py-5">
                                                        <div className="d-flex flex-column justify-content-center align-items-center w-100" style={{ minHeight: '30vh' }}>
                                                            <i className="fa fa-exclamation-triangle text-danger fa-2x mb-2"></i>
                                                            <h6 className="text-secondary text-sm">{error}</h6>
                                                            <button className="btn btn-primary btn-sm mt-2" onClick={fetchUsers}>حاول مرة أخرى</button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ) : users.length > 0 ? (
                                                users.map((u) => (
                                                    <tr key={u.id} className="table-row-hover transition-all">
                                                        <td className="ps-4">
                                                            <div className="d-flex align-items-center gap-3">
                                                                <div className="avatar avatar-sm rounded-circle bg-white border shadow-xs d-flex align-items-center justify-content-center overflow-hidden" style={{ width: '40px', height: '40px' }}>
                                                                    {u.imageUser ? (
                                                                        <img
                                                                            src={`${BASE_URL}${u.imageUser}`}
                                                                            alt={u.fullName}
                                                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                                            onError={(e) => {
                                                                                (e.target as HTMLImageElement).style.display = 'none';
                                                                                (e.target as HTMLImageElement).parentElement!.innerHTML = `<span class="text-xs font-weight-black text-primary">${u.fullName?.charAt(0) || 'U'}</span>`;
                                                                            }}
                                                                        />
                                                                    ) : (
                                                                        <span className="text-xs font-weight-black text-primary">{u.fullName?.charAt(0) || 'U'}</span>
                                                                    )}
                                                                </div>
                                                                <div className="d-flex flex-column">
                                                                    <h6 className="mb-0 text-sm font-weight-bold text-dark">{u.firstName} {u.lastName}</h6>
                                                                    <span className="text-xxs text-secondary">
                                                                        <i className="far fa-calendar-alt me-1"></i>
                                                                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString('ar-EG') : '---'}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="d-flex flex-column">
                                                                <p className="text-xs text-secondary mb-0 font-weight-bold">@{u.userName}</p>
                                                            </div>
                                                        </td>
                                                        <td className="align-middle text-center">
                                                            <span className="text-secondary text-xs font-weight-bold">
                                                                {u.phoneNumber || '---'}
                                                            </span>
                                                        </td>
                                                        <td className="align-middle text-center">
                                                            <span className="text-secondary text-xs font-weight-bold">
                                                                {u.email}
                                                            </span>
                                                        </td>
                                                        <td className="align-middle text-center">
                                                            <div className="d-flex flex-wrap justify-content-center gap-1">
                                                                {u.roles && u.roles.length > 0 ? (
                                                                    u.roles.map((role, idx) => (
                                                                        <span key={idx} className="badge badge-sm bg-gradient-info rounded-pill px-2 py-1" style={{ fontSize: '10px' }}>
                                                                            {role}
                                                                        </span>
                                                                    ))
                                                                ) : (
                                                                    <span className="text-secondary text-xs">---</span>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="align-middle text-center">
                                                            {u.isActive ? (
                                                                <span className="badge badge-sm bg-gradient-success rounded-pill px-3 cursor-pointer" onClick={() => handleToggleStatus(u.id)}>
                                                                    نشط
                                                                </span>
                                                            ) : (
                                                                <span className="badge badge-sm bg-gradient-danger rounded-pill px-3 cursor-pointer" onClick={() => handleToggleStatus(u.id)}>
                                                                    محظور
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="align-middle text-center pe-4">
                                                            <button
                                                                className="btn btn-icon-only btn-rounded btn-outline-info mb-0 d-inline-flex align-items-center justify-content-center"
                                                                title="عرض التفاصيل"
                                                                onClick={() => navigate(`/users-management/users-list/${u.id}`)}
                                                            >
                                                                <i className="fa fa-eye"></i>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={7} className="text-center py-5">
                                                        <div className="py-5 text-center animate__animated animate__fadeIn">
                                                            <div className="mb-3">
                                                                <i className="fa fa-user-slash fa-3x text-light opacity-6"></i>
                                                            </div>
                                                            <h5 className="text-dark font-weight-bold mb-1">لم نجد أي مستخدمين حالياً</h5>
                                                            <p className="text-secondary text-xs mb-4">جرب البحث بكلمة أخرى أو قم بتحديث الصفحة</p>
                                                            <button
                                                                className="btn btn-sm bg-gradient-primary px-4 py-2 rounded-pill shadow-sm transition-all"
                                                                style={{ fontSize: '12px' }}
                                                                onClick={fetchUsers}
                                                            >
                                                                تحديث البيانات
                                                                <i className="fa fa-sync-alt me-2 text-xs"></i>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Pagination controls - EXACTLY SAME AS OrdersPage */}
                            {!loading && totalPages > 1 && (
                                <div className="card-footer px-4 py-3 border-top bg-light-soft d-flex justify-content-between align-items-center flex-wrap gap-3">
                                    <div className="text-sm text-secondary font-weight-bold">
                                        عرض الصفحة {currentPage} من {totalPages} (إجمالي {totalCount} مستخدم)
                                    </div>
                                    <nav>
                                        <ul className="pagination pagination-primary mb-0 gap-1">
                                            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                                <button className="page-link rounded-circle border-0 shadow-none" onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} aria-label="Previous">
                                                    <i className="fa fa-angle-right"></i>
                                                </button>
                                            </li>
                                            {[...Array(totalPages)].map((_, i) => {
                                                const pageNum = i + 1;
                                                if (totalPages > 7) {
                                                    if (pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)) {
                                                        return (
                                                            <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                                                                <button className="page-link rounded-circle border-0 shadow-sm" onClick={() => setCurrentPage(pageNum)}>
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
                                                        <button className="page-link rounded-circle border-0 shadow-sm" onClick={() => setCurrentPage(pageNum)}>
                                                            {pageNum}
                                                        </button>
                                                    </li>
                                                );
                                            })}
                                            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                                <button className="page-link rounded-circle border-0 shadow-none" onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} aria-label="Next">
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

            <style>{`
                .table-row-hover:hover { background-color: #f8f9fa !important; }
                .transition-all { transition: all 0.2s ease-in-out; }
                .bg-light-soft { background-color: #fbfbfb; }
                .badge-sm { text-transform: none; font-weight: 600; padding: 0.5em 0.8em; border-radius: 50px; }
                .shadow-primary { box-shadow: 0 4px 10px 0 rgba(203, 12, 159, 0.4); }
                .shadow-soft { box-shadow: inset 0 1px 2px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.02); }
                .btn-rounded { width: 34px; height: 34px; border-radius: 50% !important; }
                .rotate-icon:hover { transform: rotate(180deg); transition: transform 0.4s; }
                .scale-105 { transform: scale(1.05); }
                .cursor-pointer { cursor: pointer; }
                .text-nowrap { white-space: nowrap; }

                /* Pagination Styles */
                .card-footer {
                    background-color: #fff;
                }
                .btn-outline-secondary {
                    border-color: #d2d6da;
                    color: #67748e;
                }
                .btn-outline-secondary:hover:not(:disabled) {
                    background-color: #f0f2f5;
                    border-color: #67748e;
                    color: #344767;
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
            `}</style>
        </>
    );
}
