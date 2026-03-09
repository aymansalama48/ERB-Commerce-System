import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import * as OrderHubApi from "../api/OrderHubApi";
import {
    ShoppingBag,
    Clock,
    CheckCircle,
    Truck,
    ArrowLeft,
    Star,
    Info,
    Crown,
    BarChart3,
    Activity,
    AlertCircle,
    Navigation,
    Package,
    ThumbsUp,
    ShieldAlert,
    UserX,
    LayoutGrid,
    DollarSign,
    Calendar,
    RotateCw
} from 'lucide-react';
import ChipLoader from "../components/ChipLoader";


export default function OrdersHubPage() {
    const navigate = useNavigate();
    const [hubData, setHubData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);


    const fetchOrdersData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await OrderHubApi.getOrdersHubData();
            setHubData(data);
        } catch (err) {
            console.error("Error fetching orders hub data:", err);
            setError("تعذر تحميل بيانات مركز الطلبات، تأكد من الاتصال بالسيرفر");
        } finally {
            setIsLoading(false);
        }
    };


    useEffect(() => {
        fetchOrdersData();
    }, []);

    const now = new Date();
    const localToday = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');

    // Helper to get counts from the backend StatusCounters object
    const getCount = (statusKey: string) => hubData?.statusCounts?.[statusKey] || 0;

    const filterSections = [
        { title: "جميع الطلبات", count: getCount('allOrders'), icon: LayoutGrid, color: "#6366f1", bg: "#eef2ff", path: "/orders", isSpecial: true },
        { title: "طلبات اليوم", count: getCount('todayOrders'), icon: Calendar, color: "#4338ca", bg: "#eef2ff", path: `/orders?fromDate=${localToday}&toDate=${localToday}` },
        { title: "بانتظار التأكيد", count: getCount('pending'), icon: Clock, color: "#f59e0b", bg: "#fffbeb", path: "/orders?status=1" },
        { title: "تم التأكيد", count: getCount('confirmed'), icon: ThumbsUp, color: "#06b6d4", bg: "#ecfeff", path: "/orders?status=2" },
        { title: "جاري التجهيز", count: getCount('preparing'), icon: Activity, color: "#8b5cf6", bg: "#f5f3ff", path: "/orders?status=3" },
        { title: "جاهز للشحن", count: getCount('readyForShipping'), icon: Package, color: "#ec4899", bg: "#fdf2f8", path: "/orders?status=4" },
        { title: "تم الشحن", count: getCount('shipped'), icon: Truck, color: "#3b82f6", bg: "#eff6ff", path: "/orders?status=5" },
        { title: "خرج للتوصيل", count: getCount('outForDelivery'), icon: Navigation, color: "#0ea5e9", bg: "#f0f9ff", path: "/orders?status=6" },
        { title: "تم التسليم", count: getCount('delivered'), icon: CheckCircle, color: "#10b981", bg: "#ecfdf5", path: "/orders?status=7" },
        { title: "ملغي (إدارة)", count: getCount('cancelledByAdmin'), icon: ShieldAlert, color: "#f43f5e", bg: "#fff1f2", path: "/orders?status=9" },
        { title: "ملغي (عميل)", count: getCount('cancelledByCustomer'), icon: UserX, color: "#64748b", bg: "#f8fafc", path: "/orders?status=8" },
        { title: "فشل التوصيل", count: getCount('deliveryFailed'), icon: AlertCircle, color: "#ef4444", bg: "#fef2f2", path: "/orders?status=10" }
    ];

    const getStatusBadge = (status: number) => {
        switch (status) {
            case 1: return <span className="badge badge-sm bg-gradient-warning text-xxs px-2 py-1 mb-2">قيد الانتظار</span>;
            case 2: return <span className="badge badge-sm bg-gradient-info text-xxs px-2 py-1 mb-2">تم التأكيد</span>;
            case 3: return <span className="badge badge-sm bg-gradient-warning text-xxs px-2 py-1 mb-2" style={{ background: 'linear-gradient(310deg, #f53939, #fbcf33)' }}>جاري التجهيز</span>;
            case 4: return <span className="badge badge-sm bg-gradient-primary text-xxs px-2 py-1 mb-2" style={{ background: 'linear-gradient(310deg, #7928ca, #ff0080)' }}>جاهز للشحن</span>;
            case 5: return <span className="badge badge-sm bg-secondary text-xxs px-2 py-1 mb-2">تم الشحن</span>;
            case 6: return <span className="badge badge-sm bg-gradient-primary text-xxs px-2 py-1 mb-2">خرج للتوصيل</span>;
            case 7: return <span className="badge badge-sm bg-gradient-success text-xxs px-2 py-1 mb-2">تم التسليم</span>;
            case 8: return <span className="badge badge-sm bg-gradient-danger text-xxs px-2 py-1 mb-2">ملغي (عميل)</span>;
            case 9: return <span className="badge badge-sm bg-gradient-danger text-xxs px-2 py-1 mb-2">ملغي (إدارة)</span>;
            case 10: return <span className="badge badge-sm bg-danger text-xxs px-2 py-1 mb-2">فشل التوصيل</span>;
            default: return <span className="badge badge-sm bg-gradient-secondary text-xxs px-2 py-1 mb-2">غير معروف</span>;
        }
    };

    const getStatusIcon = (status: number) => {
        const iconSize = 24;
        const strokeWidth = 2.5;
        switch (status) {
            case 1: return { icon: <Clock size={iconSize} strokeWidth={strokeWidth} />, color: '#f59e0b', bg: '#fffbeb' };
            case 2: return { icon: <ThumbsUp size={iconSize} strokeWidth={strokeWidth} />, color: '#06b6d4', bg: '#ecfeff' };
            case 3: return { icon: <Activity size={iconSize} strokeWidth={strokeWidth} />, color: '#8b5cf6', bg: '#f5f3ff' };
            case 4: return { icon: <Package size={iconSize} strokeWidth={strokeWidth} />, color: '#ec4899', bg: '#fdf2f8' };
            case 5: return { icon: <Truck size={iconSize} strokeWidth={strokeWidth} />, color: '#3b82f6', bg: '#eff6ff' };
            case 6: return { icon: <Navigation size={iconSize} strokeWidth={strokeWidth} />, color: '#0ea5e9', bg: '#f0f9ff' };
            case 7: return { icon: <CheckCircle size={iconSize} strokeWidth={strokeWidth} />, color: '#10b981', bg: '#ecfdf5' };
            case 8: return { icon: <UserX size={iconSize} strokeWidth={strokeWidth} />, color: '#64748b', bg: '#f8fafc' };
            case 9: return { icon: <ShieldAlert size={iconSize} strokeWidth={strokeWidth} />, color: '#f43f5e', bg: '#fff1f2' };
            case 10: return { icon: <AlertCircle size={iconSize} strokeWidth={strokeWidth} />, color: '#ef4444', bg: '#fef2f2' };
            default: return { icon: <ShoppingBag size={iconSize} strokeWidth={strokeWidth} />, color: '#64748b', bg: '#f1f5f9' };
        }
    };





    return (
        <div style={{ direction: 'rtl', minHeight: '100vh' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700&display=swap');

                .orders-hub-container {
                    font-family: 'Amiri', serif;
                }
                
                .badge-sm {
                    font-family: 'Cairo', sans-serif;
                    font-weight: 700;
                    border-radius: 6px;
                    text-transform: none;
                }
                
                .back-button-link, .refresh-hub-btn {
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

                .back-button-link:hover, .refresh-hub-btn:hover {
                    color: #0f172a;
                    transform: translateY(-2px);
                    background: #f8fafc;
                    border-color: #cbd5e1;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }

                .refresh-hub-btn:active {
                    transform: scale(0.95);
                }

                .spin-icon {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                .management-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: white;
                    padding: 1.25rem 2rem;
                    border-radius: 20px;
                    border: 1px solid rgba(226, 232, 240, 0.8);
                    margin-bottom: 2rem;
                    box-shadow: 0 4px 20px -5px rgba(0,0,0,0.03);
                }

                .header-info-side {
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                }

                .header-icon-box {
                    width: 56px;
                    height: 56px;
                    background: linear-gradient(135deg, #1e293b, #475569);
                    color: white;
                    border-radius: 18px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 10px 20px -5px rgba(0,0,0,0.15);
                }

                .sub-title {
                    color: #0f172a;
                    font-weight: 800;
                    font-size: 1.4rem;
                    margin: 0;
                }

                .sub-subtitle {
                    color: #64748b;
                    font-size: 0.9rem;
                    font-weight: 600;
                    margin: 0;
                }

                .stat-card-new {
                    background: white;
                    border-radius: 20px;
                    padding: 1.25rem;
                    border: 1px solid rgba(226, 232, 240, 0.8);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                    height: 100%;
                    position: relative;
                    overflow: hidden;
                    box-shadow: 0 10px 40px -10px rgba(0, 0, 0, 0.05);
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
                    width: 60px;
                    height: 60px;
                    border-radius: 20px;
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

                .hub-card {
                    background: white;
                    border-radius: 18px;
                    padding: 1.25rem 1rem;
                    height: 100%;
                    min-height: 130px;
                    border: 1px solid rgba(226, 232, 240, 0.8);
                    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                    cursor: pointer;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 0.6rem;
                    text-align: center;
                    position: relative;
                    overflow: hidden;
                    box-shadow: 0 4px 15px -1px rgba(0, 0, 0, 0.04);
                }

                .hub-card::before {
                    content: '';
                    position: absolute;
                    top: -50%;
                    left: -50%;
                    width: 200%;
                    height: 200%;
                    background: radial-gradient(circle, var(--card-bg) 0%, transparent 70%);
                    opacity: 0;
                    transition: all 0.6s ease;
                    z-index: 0;
                }

                .hub-card:hover::before {
                    opacity: 0.4;
                    transform: scale(1.1);
                }

                .hub-card:hover {
                    transform: translateY(-8px);
                    box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.12);
                    border-color: var(--card-color);
                }

                .hub-card.special-card {
                    background: white;
                    border: 2px solid #6366f1;
                    box-shadow: 0 10px 25px rgba(99, 102, 241, 0.08);
                }

                .hub-card.special-card .hub-card-label {
                    color: #4f46e5;
                }

                .hub-icon-box {
                    width: 44px;
                    height: 44px;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: var(--card-color);
                    background: var(--card-bg);
                    flex-shrink: 0;
                    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                    position: relative;
                    z-index: 1;
                    box-shadow: 0 8px 16px -4px rgba(0, 0, 0, 0.05);
                }

                .hub-card:hover .hub-icon-box {
                    transform: scale(1.1) rotate(5deg);
                    background: var(--card-color);
                    color: white;
                    box-shadow: 0 12px 24px -5px var(--card-color);
                }

                .hub-card-content {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 4px;
                    position: relative;
                    z-index: 1;
                }

                .hub-card-count {
                    font-size: 1.45rem;
                    font-weight: 800;
                    color: #1e293b;
                    line-height: 1;
                    transition: all 0.3s ease;
                }

                .hub-card:hover .hub-card-count {
                    transform: scale(1.05);
                }

                .hub-card-label {
                    font-size: 0.9rem;
                    font-weight: 700;
                    color: #64748b;
                    transition: all 0.3s ease;
                }

                .hub-card:hover .hub-card-label {
                    color: #0f172a;
                }

                .performance-section-title {
                    font-size: 1.3rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin: 3rem 0 1.75rem 0;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }
                
                .performance-section-title::after {
                    content: '';
                    flex: 1;
                    height: 2px;
                    background: linear-gradient(to left, #e2e8f0, transparent);
                }

                .performance-card {
                    background: white;
                    border-radius: 16px;
                    padding: 0.85rem 0.75rem;
                    border: 1px solid rgba(226, 232, 240, 0.7);
                    height: 100%;
                    position: relative;
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                    box-shadow: 0 2px 8px -2px rgba(0,0,0,0.03);
                }

                .performance-card:hover {
                    transform: translateY(-6px);
                    box-shadow: 0 12px 24px -8px rgba(0,0,0,0.08);
                    border-color: #e2e8f0;
                }

                .crown-badge {
                    position: absolute;
                    top: -10px;
                    left: 15px;
                    background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
                    color: white;
                    padding: 3px 8px;
                    border-radius: 50px;
                    font-size: 0.65rem;
                    font-weight: 800;
                    display: flex;
                    align-items: center;
                    gap: 3px;
                    box-shadow: 0 4px 8px rgba(245, 158, 11, 0.2);
                    z-index: 2;
                }

                .perf-img {
                    width: 44px;
                    height: 44px;
                    border-radius: 12px;
                    background: #f1f5f9;
                    margin-bottom: 0.6rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #64748b;
                    transition: all 0.5s ease;
                    border: 1px solid #f1f5f9;
                }

                .performance-card:hover .perf-img {
                    transform: scale(1.1);
                    border-color: #4f46e5;
                    background: #eef2ff;
                    color: #4f46e5;
                }

                .perf-title {
                    font-size: 0.9rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin-bottom: 0.2rem;
                }

                .perf-type {
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: #64748b;
                    margin-bottom: 0.6rem;
                    background: #f8fafc;
                    padding: 1px 8px;
                    border-radius: 50px;
                    border: 1px solid #f1f5f9;
                }

                .perf-metric {
                    background: #f8fafc;
                    padding: 4px 12px;
                    border-radius: 10px;
                    font-size: 0.8rem;
                    font-weight: 800;
                    color: #4338ca;
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    border: 1px solid #eef2ff;
                    transition: all 0.3s ease;
                }

                .performance-card:hover .perf-metric {
                    background: #4f46e5;
                    color: white !important;
                    border-color: #4f46e5;
                }

                .performance-card:hover .perf-metric * {
                    color: white !important;
                }

                .hub-quick-info {
                    background: white;
                    border-radius: 20px;
                    padding: 1.5rem 2rem;
                    border: 1px solid #e2e8f0;
                    margin-top: 2.5rem;
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                }
            `}</style>

            <div className="orders-hub-container p-4">
                <div className="management-header">
                    <div className="header-info-side">
                        <div className="header-icon-box">
                            <ShoppingBag size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h2 className="sub-title">مركز إدارة الطلبات</h2>
                            <p className="sub-subtitle">متابعة المبيعات، الشحن وعمليات التوصيل</p>
                        </div>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                        <button
                            className="refresh-hub-btn"
                            onClick={fetchOrdersData}
                            disabled={isLoading}
                        >
                            <span>تحديث الحالات</span>
                            <RotateCw size={18} className={isLoading ? 'spin-icon' : ''} />
                        </button>

                        <a className="back-button-link" onClick={() => navigate('/')}>
                            <span>رجوع للرئيسية</span>
                            <ArrowLeft size={18} />
                        </a>
                    </div>
                </div>

                {isLoading && !hubData ? (
                    <div className="py-5">
                        <ChipLoader visible={isLoading} pageName="مركز إدارة الطلبات" />
                    </div>
                ) : error && !hubData ? (
                    <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '40vh' }}>
                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                        <h6 className="text-secondary">{error}</h6>
                        <button className="btn btn-primary btn-sm mt-3" onClick={fetchOrdersData}>حاول مرة أخرى</button>
                    </div>
                ) : (
                    <>
                        {/* Statistics Row + Total Sales */}
                        <div className="row g-4 mb-5">
                            <div className="col-12 col-md-3">
                                <div className="stat-card-new" style={{ '--theme-color': '#4f46e5', '--theme-bg': '#eef2ff', '--theme-shadow': 'rgba(79, 70, 229, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new">{(hubData?.totalSales || 0).toLocaleString()}</span>
                                        <span className="stat-label-new">إجمالي المبيعات (ج.م)</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <DollarSign size={28} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-3">
                                <div className="stat-card-new" style={{ '--theme-color': '#6366f1', '--theme-bg': '#eef2ff', '--theme-shadow': 'rgba(99, 102, 241, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new">{getCount('allOrders')}</span>
                                        <span className="stat-label-new">إجمالي الطلبات</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <BarChart3 size={28} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-3">
                                <div className="stat-card-new" style={{ '--theme-color': '#f59e0b', '--theme-bg': '#fffbeb', '--theme-shadow': 'rgba(245, 158, 11, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new">{getCount('pending')}</span>
                                        <span className="stat-label-new text-nowrap">طلب قيد الانتظار</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <Clock size={28} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-3">
                                <div className="stat-card-new" style={{ '--theme-color': '#4338ca', '--theme-bg': '#eef2ff', '--theme-shadow': 'rgba(67, 56, 202, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new">{getCount('todayOrders')}</span>
                                        <span className="stat-label-new text-nowrap">طلبات اليوم</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <Calendar size={28} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Filter Management Section */}
                        <h3 className="performance-section-title">
                            <Activity size={22} className="text-primary" />
                            الوصول المباشر للحالات
                        </h3>
                        <div className="row g-3 mb-5">
                            {filterSections.map((section, index) => {
                                const Icon = section.icon;
                                const isSpecial = (section as any).isSpecial;
                                return (
                                    <div key={index} className="col-6 col-md-3 col-xl-2">
                                        <div
                                            className={`hub-card ${isSpecial ? 'special-card' : ''}`}
                                            onClick={() => navigate(section.path)}
                                            style={{
                                                '--card-color': section.color,
                                                '--card-bg': section.bg,
                                            } as React.CSSProperties}
                                        >
                                            <div className="hub-icon-box">
                                                <Icon size={24} strokeWidth={2.2} />
                                            </div>
                                            <div className="hub-card-content">
                                                <span className="hub-card-count">
                                                    {section.count}
                                                </span>
                                                <span className="hub-card-label text-nowrap">
                                                    {section.title}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Performance Champions - Last Orders */}
                        <h3 className="performance-section-title">
                            <Star size={22} className="text-warning" fill="currentColor" />
                            أحدث الطلبات المستلمة
                        </h3>
                        <div className="row g-4 mb-5">
                            {hubData?.recentOrders && hubData.recentOrders.length > 0 ? (
                                hubData.recentOrders.map((order: any, index: number) => {
                                    const statusInfo = getStatusIcon(order.status);
                                    return (
                                        <div key={index} className="col-6 col-md-4 col-lg-3 col-xl-2" onClick={() => navigate(`/orders/${order.id}`)} style={{ cursor: 'pointer' }}>
                                            <div className="performance-card">
                                                <div className="crown-badge"><Crown size={10} fill="currentColor" /> جديد</div>
                                                <div className="perf-img" style={{ backgroundColor: statusInfo.bg, color: statusInfo.color }}>
                                                    {statusInfo.icon}
                                                </div>
                                                <span className="perf-type mb-1 text-nowrap">{order.customerName}</span>
                                                {getStatusBadge(order.status)}
                                                <h4 className="perf-title">#{order.invoiceNumber}</h4>
                                                <div className="perf-metric mt-auto">
                                                    {(order.totalAmount || 0).toLocaleString()} ج.م
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="col-12 text-center py-5">
                                    <p className="text-secondary fw-bold" style={{ fontSize: '1.2rem' }}>لا توجد طلبات مسجلة حالياً</p>
                                </div>
                            )}
                        </div>

                        {/* Quick Info Box */}
                        <div className="hub-quick-info mb-5">
                            <div className="stat-icon-wrapper" style={{ backgroundColor: '#f1f5f9', color: '#475569' }}>
                                <Info size={24} />
                            </div>
                            <div>
                                <h6 className="mb-1 fw-bold text-dark" style={{ fontSize: '1.2rem' }}>تحديثات فورية</h6>
                                <p className="mb-0 text-secondary fw-bold" style={{ fontSize: '1rem' }}>
                                    يتم تحديث جميع الإحصائيات في هذا المركز تلقائياً عند تغيير حالة أي طلب من قبل المندوب أو الموظف المسؤول.
                                </p>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
