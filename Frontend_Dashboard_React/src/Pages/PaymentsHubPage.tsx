import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    CreditCard,
    ArrowLeft,
    History,
    Wallet,
    Banknote,
    Truck,
    Globe,
    RotateCw
} from 'lucide-react';
import { getPaymentHubStats } from "../api/PaymentHubApi";
import type { VmPaymentHubStats } from "../api/PaymentHubApi";
import ChipLoader from "../components/ChipLoader";

export default function PaymentsHubPage() {
    const navigate = useNavigate();
    const [stats, setStats] = useState<VmPaymentHubStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await getPaymentHubStats();
            setStats(data);
        } catch (err) {
            console.error("Error fetching payment hub stats:", err);
            setError("تعذر تحميل بيانات مركز المدفوعات، تأكد من الاتصال بالسيرفر");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const statsCards = [
        {
            label: "إجمالي التحصيلات",
            value: `${(stats?.totalCollected || 0).toLocaleString()} ج.م`,
            icon: Wallet,
            color: "#10b981",
            bg: "#ecfdf5",
            shadow: "rgba(16,185,129,0.3)",
            filter: {}
        },
        {
            label: "أونلاين (تم التحصيل)",
            value: `${(stats?.onlinePaid || 0).toLocaleString()} ج.م`,
            icon: CreditCard,
            color: "#3b82f6",
            bg: "#eff6ff",
            shadow: "rgba(59, 130, 246, 0.3)",
            filter: { status: 1, isCash: false }
        },
        {
            label: "كاش (تم التحصيل)",
            value: `${(stats?.cashPaid || 0).toLocaleString()} ج.م`,
            icon: Banknote,
            color: "#059669",
            bg: "#f0fdf4",
            shadow: "rgba(5, 150, 105, 0.3)",
            filter: { status: 1, isCash: true }
        },
        {
            label: "أونلاين (معلق)",
            value: `${(stats?.onlinePending || 0).toLocaleString()} ج.م`,
            icon: Globe,
            color: "#8b5cf6",
            bg: "#f5f3ff",
            shadow: "rgba(139, 92, 246, 0.3)",
            filter: { status: 0, isCash: false }
        },
        {
            label: "كاش (بانتظار التسليم و الدفع)",
            value: `${(stats?.cashPending || 0).toLocaleString()} ج.م`,
            icon: Truck,
            color: "#f59e0b",
            bg: "#fffbeb",
            shadow: "rgba(245, 158, 11, 0.3)",
            filter: { status: 0, isCash: true }
        }
    ];

    const handleCardClick = (filter: any) => {
        const queryParams = new URLSearchParams();
        if (filter.status !== undefined) queryParams.append("status", filter.status);
        if (filter.isCash !== undefined) queryParams.append("isCash", filter.isCash);
        navigate(`/payments/transactions?${queryParams.toString()}`);
    };

    const paymentsSections = [
        {
            title: "طرق الدفع",
            description: "إدارة بوابات الدفع (مدى، Visa، MasterCard) وتفعيل الدفع عند الاستلام",
            icon: CreditCard,
            color: "#3b82f6",
            path: "/payments/methods"
        },
        {
            title: "المعاملات المالية",
            description: "سجل كامل لكافة العمليات الشرائية، المبالغ المستردة، وحالة كل عملية دفع",
            icon: History,
            color: "#8b5cf6",
            path: "/payments/transactions"
        }
    ];

    return (
        <div style={{ direction: 'rtl', minHeight: '100vh' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700&display=swap');

                .hub-container {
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

                .clickable-card {
                    cursor: pointer;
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

                .action-card {
                    background: white;
                    border-radius: 20px;
                    padding: 2.5rem 1.5rem;
                    height: 100%;
                    border: 1px solid rgba(241, 245, 249, 0.8);
                    box-shadow: 0 4px 20px -5px rgba(0,0,0,0.05);
                    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                    cursor: pointer;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                }

                .action-card:hover {
                    transform: translateY(-12px);
                    box-shadow: 0 30px 60px -12px rgba(0, 0, 0, 0.12);
                    border-color: var(--card-color);
                }

                .action-icon-box {
                    width: 64px;
                    height: 64px;
                    border-radius: 18px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    margin-bottom: 1.5rem;
                    box-shadow: 0 10px 20px -5px rgba(0,0,0,0.2);
                }

                .action-card-title {
                    font-size: 1.25rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin-bottom: 0.75rem;
                }

                .action-card-desc {
                    font-size: 0.95rem;
                    color: #64748b;
                    line-height: 1.6;
                    font-weight: 600;
                }

                .fa-spin {
                    animation: fa-spin 1s linear infinite;
                }
                @keyframes fa-spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>

            <div className="hub-container p-4">
                <div className="management-header">
                    <div className="header-info-side">
                        <div className="header-icon-box">
                            <CreditCard size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h2 className="sub-title">مركـز المدفوعـات والتمويـل</h2>
                            <p className="sub-subtitle">إدارة بوابات الدفع، سجل المعاملات، والعمليات المالية</p>
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button
                            className="back-button-link px-3"
                            onClick={fetchStats}
                            disabled={isLoading}
                        >
                            <span>تحديث البيانات</span>
                            <RotateCw size={18} className={isLoading ? 'fa-spin' : ''} />
                        </button>
                        <a className="back-button-link" onClick={() => navigate('/')}>
                            <span className="text-nowrap">رجوع للرئيسية</span>
                            <ArrowLeft size={18} />
                        </a>
                    </div>
                </div>

                {isLoading && !stats ? (
                    <div className="py-5">
                        <ChipLoader visible={isLoading} pageName="مركز المدفوعات والتمويل" />
                    </div>
                ) : error && !stats ? (
                    <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '40vh' }}>
                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                        <h6 className="text-secondary" style={{ fontWeight: 700 }}>{error}</h6>
                        <button className="btn btn-primary btn-sm mt-3 px-4 py-2"
                            style={{ borderRadius: '10px', fontWeight: 700, backgroundColor: '#ec4899', border: 'none' }}
                            onClick={fetchStats}>حاول مرة أخرى</button>
                    </div>
                ) : (
                    <>
                        {/* Hub Statistics Row */}
                        <div className="row g-4 mb-5">
                            {/* Row 1: 3 Cards */}
                            {statsCards.slice(0, 3).map((stat, idx) => (
                                <div key={idx} className="col-12 col-md-4">
                                    <div
                                        className="stat-card-new clickable-card"
                                        style={{ '--theme-color': stat.color, '--theme-bg': stat.bg, '--theme-shadow': stat.shadow } as any}
                                        onClick={() => handleCardClick(stat.filter)}
                                    >
                                        <div className="stat-info-new">
                                            <span className="stat-value-new">{stat.value}</span>
                                            <span className="stat-label-new">{stat.label}</span>
                                        </div>
                                        <div className="stat-icon-new">
                                            <stat.icon size={28} strokeWidth={2.5} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="row g-4 mb-5 justify-content-center">
                            {/* Row 2: 2 Widened Cards */}
                            {statsCards.slice(3, 5).map((stat, idx) => (
                                <div key={idx} className="col-12 col-md-6">
                                    <div
                                        className="stat-card-new clickable-card"
                                        style={{ '--theme-color': stat.color, '--theme-bg': stat.bg, '--theme-shadow': stat.shadow } as any}
                                        onClick={() => handleCardClick(stat.filter)}
                                    >
                                        <div className="stat-info-new">
                                            <span className="stat-value-new" style={{ fontSize: '1.8rem' }}>{stat.value}</span>
                                            <span className="stat-label-new" style={{ fontSize: '1.1rem' }}>{stat.label}</span>
                                        </div>
                                        <div className="stat-icon-new" style={{ width: '70px', height: '70px' }}>
                                            <stat.icon size={36} strokeWidth={2.5} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Action Sections */}
                        <div className="row g-4">
                            {paymentsSections.map((section, index) => {
                                const Icon = section.icon;
                                return (
                                    <div key={index} className="col-12 col-md-6">
                                        <div
                                            className="action-card"
                                            onClick={() => navigate(section.path)}
                                            style={{ '--card-color': section.color } as any}
                                        >
                                            <div
                                                className="action-icon-box"
                                                style={{ backgroundColor: section.color }}
                                            >
                                                <Icon size={30} strokeWidth={2.5} />
                                            </div>

                                            <h4 className="action-card-title">{section.title}</h4>
                                            <p className="action-card-desc">{section.description}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
