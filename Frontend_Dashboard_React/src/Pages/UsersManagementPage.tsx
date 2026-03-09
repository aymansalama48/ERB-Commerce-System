import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
    Users,
    UserPlus,
    Shield,
    List,
    ArrowLeft,
    UserCheck,
    UserX,
    ShieldAlert,
    Package,
    Truck,
    ClipboardCheck,
    User as Customer,
    Calendar,
    Mail,
    ChevronLeft,
    RotateCw
} from 'lucide-react';
import * as UserApi from "../api/UserApi";
import { BASE_URL } from "../api/ApiConfig";
import ChipLoader from "../components/ChipLoader";

export default function UsersManagementPage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [dashboardData, setDashboardData] = useState<any>(null);

    const fetchDashboard = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await UserApi.getUserManagementDashboard();
            setDashboardData(data);
        } catch (err: any) {
            console.error("Error fetching dashboard data:", err);
            setError(err.response?.data?.message || "تعذر تحميل بيانات المستخدمين، تأكد من الاتصال بالسيرفر");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);


    const statsCards = [
        {
            label: "إجمالي المستخدمين",
            value: dashboardData?.totalUsers || 0,
            icon: Users,
            color: "#3b82f6",
            bg: "#eff6ff",
            filter: "all"
        },
        {
            label: "حسابات نشطة",
            value: dashboardData?.activeUsers || 0,
            icon: UserCheck,
            color: "#10b981",
            bg: "#ecfdf5",
            filter: "active"
        },
        {
            label: "حسابات محظورة",
            value: dashboardData?.blockedUsers || 0,
            icon: UserX,
            color: "#ef4444",
            bg: "#fef2f2",
            filter: "blocked"
        },
        {
            label: "طاقم العمل",
            value: dashboardData?.staffUsers || 0,
            icon: Shield,
            color: "#8b5cf6",
            bg: "#f5f3ff",
            filter: "staff"
        },
        {
            label: "مستخدمين سجلوا اليوم",
            value: dashboardData?.recentUsers?.filter((u: any) =>
                new Date(u.createdAt).toDateString() === new Date().toDateString()
            ).length || 0,
            icon: UserPlus,
            color: "#f59e0b",
            bg: "#fffbeb",
            filter: "today"
        }
    ];

    const roleCards = [
        { title: "جميع المستخدمين", role: "all", icon: Users, color: "#d81b60", count: dashboardData?.totalUsers || 0 },
        { title: "مسؤول (ADMIN)", role: "Admin", icon: ShieldAlert, color: "#1e293b", count: dashboardData?.adminUsers || 0 },
        { title: "مدير منتجات", role: "ProductManager", icon: Package, color: "#3b82f6", count: dashboardData?.productManagerUsers || 0 },
        { title: "أمين مخزن", role: "Warehouse", icon: List, color: "#8b5cf6", count: dashboardData?.warehouseUsers || 0 },
        { title: "مندوب توصيل", role: "Delivery", icon: Truck, color: "#06b6d4", count: dashboardData?.deliveryUsers || 0 },
        { title: "مراجع طلبات", role: "OrderVerifier", icon: ClipboardCheck, color: "#f59e0b", count: dashboardData?.orderReviewUsers || 0 },
        { title: "عميل", role: "Customer", icon: Customer, color: "#64748b", count: dashboardData?.customerUsers || 0 },
    ];

    const recentUsers = dashboardData?.recentUsers || [];

    return (
        <div style={{ direction: 'rtl', minHeight: '100vh' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');

                .management-container {
                    font-family: 'Amiri', serif;
                }

                .back-button-link {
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

                .back-button-link:hover {
                    color: #0f172a;
                    transform: translateY(-2px);
                    background: #f8fafc;
                    border-color: #cbd5e1;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }

                .management-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: white;
                    padding: 1.5rem 2.5rem;
                    border-radius: 24px;
                    border: 1px solid #e2e8f0;
                    margin-bottom: 2rem;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
                }

                .header-info-side {
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                }

                .header-icon-box {
                    width: 54px;
                    height: 54px;
                    background: #d81b60;
                    color: white;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 10px 20px -5px rgba(216, 27, 96, 0.3);
                }

                .sub-title {
                    color: #0f172a;
                    font-weight: 800;
                    font-size: 1.7rem;
                    margin: 0;
                }

                .sub-subtitle {
                    color: #64748b;
                    font-size: 1rem;
                    font-weight: 500;
                    margin: 0;
                }

                /* Stat Cards */
                .stat-card-new {
                    background: white;
                    border-radius: 20px;
                    padding: 1rem 1.25rem;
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
                    transform: translateY(-10px);
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.12);
                    border-color: var(--theme-color);
                }

                .stat-card-new::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    right: 0;
                    width: 100px;
                    height: 100px;
                    background: radial-gradient(circle at top right, var(--theme-bg), transparent 70%);
                    opacity: 0.6;
                    z-index: 0;
                }

                .stat-icon-new {
                    width: 48px;
                    height: 48px;
                    border-radius: 14px;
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
                    transform: rotate(-10deg) scale(1.1);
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
                    line-height: 1.1;
                }

                .stat-label-new {
                    font-size: 0.85rem;
                    color: #64748b;
                    font-weight: 700;
                    margin-top: 4px;
                }

                /* Role Cards */
                .role-card {
                    background: white;
                    border-radius: 18px;
                    padding: 1.25rem;
                    border: 1px solid #e2e8f0;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    cursor: pointer;
                    position: relative;
                    overflow: hidden;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
                }

                .role-card:hover {
                    background: white;
                    transform: translateY(-5px);
                    border-color: var(--role-color);
                    box-shadow: 0 15px 30px -8px rgba(0,0,0,0.1);
                }

                .role-icon-box {
                    width: 44px;
                    height: 44px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: var(--role-bg);
                    color: var(--role-color);
                    transition: all 0.3s;
                }

                .role-card:hover .role-icon-box {
                    background: var(--role-color);
                    color: white;
                    transform: scale(1.1);
                }

                .role-title {
                    font-size: 1rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin: 0;
                    flex: 1;
                }

                .role-count {
                    font-size: 0.9rem;
                    font-weight: 800;
                    color: #64748b;
                    background: #f1f5f9;
                    padding: 2px 8px;
                    border-radius: 8px;
                    transition: all 0.3s;
                }

                .role-card:hover .role-count {
                    background: white;
                    color: var(--role-color);
                }

                /* Section Title */
                .section-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    margin-bottom: 1.5rem;
                    padding: 0 0.5rem;
                }

                .section-title {
                    font-size: 1.35rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin: 0;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }

                .section-title::after {
                    content: '';
                    height: 2px;
                    width: 60px;
                    background: #d81b60;
                    display: block;
                    border-radius: 10px;
                }

                /* Recent Table */
                .table-container {
                    background: white;
                    border-radius: 24px;
                    padding: 1.5rem;
                    border: 1px solid #e2e8f0;
                    box-shadow: 0 10px 30px -5px rgba(0,0,0,0.04);
                }

                .custom-table {
                    width: 100%;
                    border-collapse: separate;
                    border-spacing: 0 10px;
                }

                .custom-table th {
                    background: #f8fafc;
                    padding: 1rem 1.5rem;
                    color: #64748b;
                    font-weight: 800;
                    font-size: 0.9rem;
                    text-align: right;
                    border: none;
                }

                .custom-table th:first-child { border-radius: 0 12px 12px 0; }
                .custom-table th:last-child { border-radius: 12px 0 0 12px; }

                .table-row {
                    transition: all 0.2s;
                    cursor: pointer;
                }

                .table-row:hover {
                    background: #fdfdfd;
                    transform: scale(1.005);
                }

                .table-row td {
                    padding: 1.25rem 1.5rem;
                    vertical-align: middle;
                    border-top: 1px solid #f1f5f9;
                    border-bottom: 1px solid #f1f5f9;
                }

                .table-row td:first-child { border-right: 1px solid #f1f5f9; border-radius: 0 12px 12px 0; }
                .table-row td:last-child { border-left: 1px solid #f1f5f9; border-radius: 12px 0 0 12px; }

                .user-avatar-circle {
                    width: 40px;
                    height: 40px;
                    border-radius: 12px;
                    background: #f1f5f9;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #64748b;
                    font-weight: 800;
                }

                .badge-custom {
                    padding: 6px 14px;
                    border-radius: 10px;
                    font-size: 0.8rem;
                    font-weight: 800;
                }

                .badge-success { background: #ecfdf5; color: #10b981; }
                .badge-danger { background: #fef2f2; color: #ef4444; }
                .badge-info { background: #eff6ff; color: #3b82f6; }

                @media (max-width: 767px) {
                    .table-container {
                        padding: 1rem !important;
                        border-radius: 16px !important;
                    }
                    .table-row td {
                        padding: 0.85rem 0.75rem !important;
                        font-size: 0.82rem !important;
                    }
                    .custom-table th {
                        padding: 0.75rem !important;
                        font-size: 0.8rem !important;
                    }
                    .user-avatar-circle {
                        width: 32px !important;
                        height: 32px !important;
                        font-size: 0.8rem;
                    }
                    .role-card {
                        padding: 0.85rem !important;
                    }
                    .role-title {
                        font-size: 0.82rem !important;
                    }
                }
            `}</style>

            <div className="management-container p-4">
                {/* Header */}
                <div className="management-header">
                    <div className="header-info-side">
                        <div className="header-icon-box">
                            <Shield size={28} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h2 className="sub-title">إدارة وأمان المستخدمين</h2>
                            <p className="sub-subtitle">نظرة شاملة على نشاط الحسابات وصلاحيات الوصول</p>
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button
                            className="back-button-link px-3"
                            onClick={fetchDashboard}
                            disabled={loading}
                        >
                            <span>تحديث البيانات</span>
                            <RotateCw size={18} className={loading ? 'fa-spin' : ''} />
                        </button>
                        <button className="back-button-link px-4 border-radius-lg btn-add-admin"
                            style={{ backgroundColor: '#d81b60', color: 'white', border: 'none' }}
                            onClick={() => navigate('/users-management/register')}>
                            <span className="ms-2 text-nowrap">إضافة مسؤول</span>
                            <UserPlus size={18} />
                        </button>
                        <a className="back-button-link" onClick={() => navigate('/')}>
                            <span className="text-nowrap">رجوع للرئيسية</span>
                            <ArrowLeft size={18} />
                        </a>
                    </div>
                </div>

                {loading && !dashboardData ? (
                    <div className="py-5">
                        <ChipLoader visible={loading} pageName="إحصائيات المستخدمين" />
                    </div>
                ) : error && !dashboardData ? (
                    <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '40vh' }}>
                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                        <h6 className="text-secondary">{error}</h6>
                        <button className="btn btn-primary btn-sm mt-3" onClick={fetchDashboard}>حاول مرة أخرى</button>
                    </div>
                ) : (
                    <>
                        {/* Primary Stats */}
                        <div className="section-header">
                            <h3 className="section-title">إحصائيات المستخدمين</h3>
                        </div>

                        <div className="row g-4 mb-5 w-100">
                            {statsCards.map((stat, idx) => (
                                <div key={idx} className="col-12 col-md-6 col-lg">
                                    <div className="stat-card-new"
                                        onClick={() => {
                                            let query = "";
                                            if (stat.filter === "all") query = "?status=all";
                                            else if (stat.filter === "active") query = "?status=active";
                                            else if (stat.filter === "blocked") query = "?status=blocked";
                                            else if (stat.filter === "staff") query = "?role=staff";
                                            else if (stat.filter === "today") query = "?filter=today";
                                            navigate(`/users-management/users-list${query}`);
                                        }}
                                        style={{
                                            '--theme-color': stat.color,
                                            '--theme-bg': stat.bg,
                                            '--theme-shadow': `${stat.color}33`
                                        } as any}>
                                        <div className="stat-info-new">
                                            <span className="stat-value-new">{stat.value}</span>
                                            <span className="stat-label-new">{stat.label}</span>
                                        </div>
                                        <div className="stat-icon-new">
                                            <stat.icon size={22} strokeWidth={2.5} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Filter Roles Cards */}
                        <div className="section-header">
                            <h3 className="section-title">فرز حسب الأدوار</h3>
                        </div>
                        <div className="row g-3 mb-5">
                            {roleCards.map((role, idx) => (
                                <div key={idx} className="col-6 col-md-4 col-lg-3 col-xl-1.7" style={{ flex: '1 1 auto', minWidth: '180px' }}>
                                    <div className="role-card"
                                        onClick={() => navigate(`/users-management/users-list?role=${role.role}`)}
                                        style={{
                                            '--role-color': role.color,
                                            '--role-bg': `${role.color}15`
                                        } as any}>
                                        <div className="role-icon-box">
                                            <role.icon size={18} />
                                        </div>
                                        <h5 className="role-title">{role.title}</h5>
                                        <span className="role-count">{role.count}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Recent Users Table */}
                        <div className="row g-4">
                            <div className="col-12">
                                <div className="section-header">
                                    <h3 className="section-title">المستخدمين المسجلين حديثاً</h3>
                                    <button className="btn btn-link text-primary p-0 font-weight-bold" onClick={() => navigate('/users-management/users-list?role=Customer')}>
                                        عرض الكل <ChevronLeft size={16} />
                                    </button>
                                </div>
                                <div className="table-container">
                                    <div className="table-responsive">
                                        <table className="custom-table">
                                            <thead>
                                                <tr>
                                                    <th>المستخدم</th>
                                                    <th>البريد الإلكتروني</th>
                                                    <th className="d-none d-md-table-cell">تاريخ التسجيل</th>
                                                    <th>الحالة</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {recentUsers.map((user: any) => (
                                                    <tr key={user.id} className="table-row" onClick={() => navigate(`/users-management/users-list/${user.id}`)}>
                                                        <td>
                                                            <div className="d-flex align-items-center gap-2">
                                                                <div className="user-avatar-circle overflow-hidden">
                                                                    {user.profileImageUrl ? (
                                                                        <img src={`${BASE_URL}${user.profileImageUrl}`} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                                    ) : (
                                                                        user.name.charAt(0)
                                                                    )}
                                                                </div>
                                                                <span className="font-weight-bold text-dark" style={{ fontSize: '0.9rem' }}>{user.name}</span>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <div className="d-flex align-items-center gap-1 text-secondary" style={{ fontSize: '0.82rem', wordBreak: 'break-all' }}>
                                                                <Mail size={12} style={{ flexShrink: 0 }} /> {user.email}
                                                            </div>
                                                        </td>
                                                        <td className="d-none d-md-table-cell">
                                                            <div className="d-flex align-items-center gap-2 text-secondary">
                                                                <Calendar size={14} /> {new Date(user.createdAt).toLocaleDateString('ar-EG')}
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <span className={`badge-custom ${user.status ? 'badge-success' : 'badge-danger'}`}>
                                                                {user.status ? 'نشط' : 'محظور'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
