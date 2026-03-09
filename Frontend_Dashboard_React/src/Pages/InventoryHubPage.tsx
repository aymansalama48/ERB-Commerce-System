import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import * as InventoryApi from "../api/InventoryApi";
import {
    Truck,
    ClipboardList,
    PlusCircle,
    ArrowLeft,
    Star,
    Info,
    Crown,
    TrendingUp,
    Warehouse,
    Users,
    FileText,
    AlertTriangle,
    PackageX,
    RotateCw
} from 'lucide-react';

import ChipLoader from "../components/ChipLoader";


export default function InventoryHubPage() {
    const navigate = useNavigate();
    const [data, setData] = useState<{
        stats: {
            suppliersCount: number;
            invoicesCount: number;
            totalPurchases: number;
            lowStockCount: number;
            outOfStockCount: number;
        };
        recentInvoices: any[];
    } | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);


    const fetchInventoryData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const hubData = await InventoryApi.getInventoryHubData();

            setData({
                stats: {
                    suppliersCount: hubData.suppliersCount ?? 0,
                    invoicesCount: hubData.invoicesCount ?? 0,
                    totalPurchases: hubData.totalPurchases ?? 0,
                    lowStockCount: hubData.lowStockCount ?? 0,
                    outOfStockCount: hubData.outOfStockCount ?? 0
                },
                recentInvoices: hubData.recentInvoices || []
            });

        } catch (err) {
            console.error("Error fetching inventory hub data:", err);
            setError("تعذر تحميل بيانات مركز المخزون، تأكد من الاتصال بالسيرفر");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchInventoryData();
    }, []);


    const mainSections = [
        {
            title: "إدارة الموردين",
            description: "تسجيل بيانات الموردين والشركات المعتمدة وعناوينهم",
            icon: Users,
            color: "#3b82f6",
            bg: "#dbeafe",
            path: "/suppliers"
        },
        {
            title: "فواتير الشراء",
            description: "مراجعة كافة فواتير المشتريات والمدفوعات المخزنية",
            icon: ClipboardList,
            color: "#10b981",
            bg: "#d1fae5",
            path: "/purchase-orders"
        },
        {
            title: "تسجيل مشتريات",
            description: "إضافة فاتورة شراء جديدة وتحديث المخزون فوراً",
            icon: PlusCircle,
            color: "#f59e0b",
            bg: "#fef3c7",
            path: "/purchase-add"
        }
    ];





    return (
        <div style={{ direction: 'rtl', minHeight: '100vh' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');
                
                .inventory-hub-container {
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
                    padding: 1.25rem 2rem;
                    border-radius: 20px;
                    border: 1px solid #e2e8f0;
                    margin-bottom: 2rem;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
                }

                .header-info-side {
                    display: flex;
                    align-items: center;
                    gap: 1.25rem;
                }

                .header-icon-box {
                    width: 48px;
                    height: 48px;
                    background: transparent;
                    color: #334155;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);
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
                    font-weight: 500;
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
                    border-radius: 22px;
                    padding: 1.9rem 1.6rem;
                    height: 100%;
                    border: 1px solid #e2e8f0;
                    box-shadow: 0 4px 20px -5px rgba(0,0,0,0.06);
                    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                    cursor: pointer;
                    position: relative;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                }

                .hub-card::before {
                    content: '';
                    position: absolute;
                    top: -50%;
                    left: -50%;
                    width: 200%;
                    height: 200%;
                    background: radial-gradient(circle, var(--card-color, #3b82f6) 0%, transparent 70%);
                    opacity: 0;
                    transition: all 0.6s ease;
                    z-index: 0;
                }

                .hub-card:hover::before {
                    opacity: 0.22;
                    transform: scale(1.08);
                }

                .hub-card:hover {
                    transform: translateY(-10px);
                    box-shadow: 0 30px 60px -12px rgba(0,0,0,0.18);
                    border-color: var(--card-color, #3b82f6);
                }

                .hub-icon-box {
                    width: 54px;
                    height: 54px;
                    border-radius: 18px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    margin-bottom: 1.5rem;
                    box-shadow: 0 10px 22px -6px rgba(0,0,0,0.2);
                    position: relative;
                    z-index: 1;
                }

                .hub-card-title {
                    font-size: 1.25rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin-bottom: 0.75rem;
                }

                .hub-card-desc {
                    font-size: 0.95rem;
                    color: #64748b;
                    line-height: 1.6;
                }

                /* Performance Cards */
                .performance-section-title {
                    font-size: 1.3rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin: 3rem 0 1.5rem 0;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }
                
                .performance-section-title::after {
                    content: '';
                    flex: 1;
                    height: 1px;
                    background: #e2e8f0;
                }

                .performance-card {
                    background: white;
                    border-radius: 20px;
                    padding: 1.25rem 1rem;
                    border: 1px solid #e2e8f0;
                    height: 100%;
                    position: relative;
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
                    cursor: pointer;
                }

                .performance-card:hover {
                    transform: translateY(-12px);
                    box-shadow: 0 20px 40px rgba(0,0,0,0.08);
                    border-color: #cbd5e1;
                }

                .crown-badge {
                    position: absolute;
                    top: -14px;
                    right: 25px;
                    background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
                    color: white;
                    padding: 5px 14px;
                    border-radius: 50px;
                    font-size: 0.75rem;
                    font-weight: 800;
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
                    z-index: 2;
                }

                .perf-img {
                    width: 60px;
                    height: 60px;
                    border-radius: 18px;
                    background: #f8fafc;
                    margin-bottom: 1rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #94a3b8;
                    overflow: hidden;
                    transition: all 0.5s ease;
                    border: 1px solid #e2e8f0;
                }

                .performance-card:hover .perf-img {
                    transform: scale(1.1) rotate(-5deg);
                    border-color: #3b82f6;
                    background: #eff6ff;
                    color: #3b82f6;
                }

                .perf-title {
                    font-size: 1.15rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                }

                .perf-type {
                    font-size: 0.8rem;
                    font-weight: 600;
                    color: #64748b;
                    margin-bottom: 1.25rem;
                    background: #f8fafc;
                    padding: 2px 14px;
                    border-radius: 50px;
                }

                .perf-metric {
                    background: #f8fafc;
                    padding: 10px 20px;
                    border-radius: 14px;
                    font-size: 0.95rem;
                    font-weight: 800;
                    color: #3b82f6;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    border: 1px solid #e2e8f0;
                    transition: all 0.3s ease;
                }

                .performance-card:hover .perf-metric {
                    background: #3b82f6;
                    color: white !important;
                    border-color: #3b82f6;
                }

                .performance-card:hover .perf-metric * {
                    color: white !important;
                }

                .hub-quick-info {
                    background: white;
                    border-radius: 24px;
                    padding: 1.5rem 2rem;
                    border: 1px solid #e2e8f0;
                    margin-top: 3rem;
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                }
            `}</style>

            <div className="inventory-hub-container p-4">
                <div className="management-header">
                    <div className="header-info-side">
                        <div className="header-icon-box">
                            <Warehouse size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h2 className="sub-title">مركز إدارة المخزون</h2>
                            <p className="sub-subtitle">التحكم في الموردين، المشتريات والتدفقات المخزنية</p>
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button
                            className="back-button-link px-3"
                            onClick={fetchInventoryData}
                            disabled={isLoading}
                        >
                            <span>تحديث المخزون</span>
                            <RotateCw size={18} className={isLoading ? 'fa-spin' : ''} />
                        </button>
                        <a className="back-button-link" onClick={() => navigate('/')}>
                            <span className="text-nowrap">رجوع للرئيسية</span>
                            <ArrowLeft size={18} />
                        </a>
                    </div>
                </div>

                {isLoading && !data ? (
                    <div className="py-5">
                        <ChipLoader visible={isLoading} pageName="مركز إدارة المخزون" />
                    </div>
                ) : error && !data ? (
                    <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '40vh' }}>
                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                        <h6 className="text-secondary">{error}</h6>
                        <button className="btn btn-primary btn-sm mt-3" onClick={fetchInventoryData}>حاول مرة أخرى</button>
                    </div>
                ) : (
                    <>
                        {/* Statistics Row */}
                        <div className="row g-3 mb-5">
                            <div className="col-6 col-md-4 col-lg">
                                <div className="stat-card-new" style={{ '--theme-color': '#3b82f6', '--theme-bg': '#eff6ff', '--theme-shadow': 'rgba(59, 130, 246, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new text-primary">{data?.stats.suppliersCount || 0}</span>
                                        <span className="stat-label-new">مورد</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <Truck size={22} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                            <div className="col-6 col-md-4 col-lg">
                                <div className="stat-card-new" style={{ '--theme-color': '#10b981', '--theme-bg': '#d1fae5', '--theme-shadow': 'rgba(16, 185, 129, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new text-success">{data?.stats.invoicesCount || 0}</span>
                                        <span className="stat-label-new">فاتورة</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <FileText size={22} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                            <div className="col-6 col-md-4 col-lg">
                                <div className="stat-card-new" style={{ '--theme-color': '#f59e0b', '--theme-bg': '#fef3c7', '--theme-shadow': 'rgba(245, 158, 11, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new text-warning" style={{ fontSize: '1.1rem' }}>{(data?.stats.totalPurchases || 0).toLocaleString()}</span>
                                        <span className="stat-label-new">مشتريات</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <TrendingUp size={22} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                            <div className="col-6 col-md-4 col-lg" onClick={() => navigate('/inventory-alerts?type=low')}>
                                <div className="stat-card-new" style={{ '--theme-color': '#f97316', '--theme-bg': '#fff7ed', '--theme-shadow': 'rgba(249, 115, 22, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new text-orange-600">{data?.stats.lowStockCount || 0}</span>
                                        <span className="stat-label-new text-nowrap">نواقص</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <AlertTriangle size={22} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                            <div className="col-6 col-md-4 col-lg" onClick={() => navigate('/inventory-alerts?type=out')}>
                                <div className="stat-card-new" style={{ '--theme-color': '#ef4444', '--theme-bg': '#fef2f2', '--theme-shadow': 'rgba(239, 68, 68, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new text-danger">{data?.stats.outOfStockCount || 0}</span>
                                        <span className="stat-label-new">نافد</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <PackageX size={22} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Main Action Cards */}
                        <div className="row g-4">
                            {mainSections.map((section, index) => {
                                const Icon = section.icon;
                                return (
                                    <div key={index} className="col-12 col-lg-4">
                                        <div
                                            className="hub-card"
                                            onClick={() => navigate(section.path)}
                                            style={{ '--card-color': section.color } as React.CSSProperties}
                                        >
                                            <div
                                                className="hub-icon-box"
                                                style={{ backgroundColor: section.color }}
                                            >
                                                <Icon size={26} strokeWidth={2.5} />
                                            </div>

                                            <h4 className="hub-card-title">{section.title}</h4>
                                            <p className="hub-card-desc">{section.description}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Performance Champions - Last Invoices */}
                        <h3 className="performance-section-title">
                            <Star size={22} className="text-warning" fill="currentColor" />
                            أحدث حركات المشتريات
                        </h3>
                        <div className="row g-4">
                            {data?.recentInvoices && data.recentInvoices.length > 0 ? (
                                data.recentInvoices.map((inv: any, index: number) => (
                                    <div key={index} className="col-12 col-md-3">
                                        <div className="performance-card" onClick={() => navigate(`/purchase-view/${inv.id}`)}>
                                            <div className="crown-badge" style={{ right: '15px' }}><Crown size={12} fill="currentColor" /> فاتورة جديدة</div>
                                            <div className="perf-img">
                                                <ClipboardList size={28} />
                                            </div>
                                            <span className="perf-type">{inv.supplierName || inv.supplier?.name || "مورد عام"}</span>
                                            <h5 className="perf-title" style={{ fontSize: '1rem' }}>#{inv.invoiceNumber || inv.id}</h5>
                                            <div className="perf-metric" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
                                                <TrendingUp size={14} />
                                                {(inv.totalAmount || 0).toLocaleString()} ج.م
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-12 text-center py-5">
                                    <p className="text-secondary fw-bold">لا يوجد فواتير شراء مسجلة حالياً</p>
                                </div>
                            )}
                        </div>

                        {/* Quick Info Box */}
                        <div className="hub-quick-info mb-4">
                            <div className="stat-icon-wrapper" style={{ backgroundColor: '#f8fafc', color: '#475569' }}>
                                <Info size={22} />
                            </div>
                            <div>
                                <h6 className="mb-1 fw-bold text-dark">دقة البيانات</h6>
                                <p className="mb-0 text-secondary text-sm">
                                    يتم تحديث إحصائيات المخزون والمشتريات بشكل لحظي عند تسجيل أي فاتورة جديدة أو تعديل بيانات مورد.
                                </p>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
