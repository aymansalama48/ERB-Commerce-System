import { useNavigate } from "react-router-dom";
import {
    Settings,
    Receipt,
    Bell,
    Shield,
    Info,
    ArrowLeft,
    Globe,
    Cpu,
    Palette,
    CreditCard,
    Truck,
    Search,
    Database,
    Zap,
    Lock
} from 'lucide-react';

export default function SettingsHubPage() {
    const navigate = useNavigate();

    const statsCards = [
        {
            label: "حالة النظام",
            value: "مستقر",
            icon: Cpu,
            color: "#10b981",
            bg: "#ecfdf5",
            shadow: "rgba(16,185,129,0.3)"
        },
        {
            label: "الإصدار الحالي",
            value: "v2.5.0",
            icon: Zap,
            color: "#3b82f6",
            bg: "#eff6ff",
            shadow: "rgba(59,130,246,0.3)"
        },
        {
            label: "تعديلات اليوم",
            value: "12",
            icon: Database,
            color: "#8b5cf6",
            bg: "#f5f3ff",
            shadow: "rgba(139,92,246,0.3)"
        }
    ];

    const settingsSections = [
        {
            title: "إعدادات المتجر العامة",
            description: "تعديل اسم المتجر، البريد الإلكتروني، وبيانات التواصل الأساسية",
            icon: Settings,
            color: "#3b82f6",
            path: "/settings/general"
        },
        {
            title: "الهوية والتصميم",
            description: "تخصيص الشعار، الألوان، والخطوط الافتراضية للموقع",
            icon: Palette,
            color: "#ec4899",
            path: "#"
        },
        {
            title: "طرق الدفع",
            description: "ربط بوابات الدفع الإلكتروني (Stripe, PayPal) وإدارة العملات",
            icon: CreditCard,
            color: "#8b5cf6",
            path: "/payments/methods"
        },
        {
            title: "الشحن والتوصيل",
            description: "إعداد مناطق الشحن، الأسعار، وربط شركات التوصيل",
            icon: Truck,
            color: "#06b6d4",
            path: "/shipping/methods"
        },
        {
            title: "الضرائب والرسوم",
            description: "إدارة الضرائب، رقم السجل التجاري، والرسوم الإضافية",
            icon: Receipt,
            color: "#10b981",
            path: "/settings/taxes"
        },
        {
            title: "محركات البحث و SEO",
            description: "إعداد الميتا تاج، sitemap، وربط Google Analytics",
            icon: Search,
            color: "#f59e0b",
            path: "#"
        },
        {
            title: "الإشعارات والتنبيهات",
            description: "تحكم في كيفية وصول التنبيهات وإشعارات الطلبات الجديدة",
            icon: Bell,
            color: "#6366f1",
            path: "#"
        },
        {
            title: "الأمان والصلاحيات",
            description: "إدارة أدوار المشرفين، كلمات المرور، وسجل الدخول",
            icon: Shield,
            color: "#ef4444",
            path: "/users-management"
        },
        {
            title: "اللغات والدول",
            description: "تفعيل لغات إضافية وضبط المناطق الزمنية والدول المدعومة",
            icon: Globe,
            color: "#14b8a6",
            path: "#"
        }
    ];

    return (
        <div style={{ direction: 'rtl', minHeight: '100vh' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');

                .hub-container {
                    font-family: 'Amiri', serif;
                }

                .back-button-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #64748b;
                    font-size: 0.9rem;
                    font-weight: 600;
                    text-decoration: none;
                    transition: all 0.2s;
                    cursor: pointer;
                    background: white;
                    padding: 0.5rem 1rem;
                    border-radius: 12px;
                    border: 1px solid #e2e8f0;
                }

                .back-button-link:hover {
                    color: #334155;
                    transform: translateX(-3px);
                    background: #f8fafc;
                }

                .hub-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: white;
                    padding: 1.5rem 2rem;
                    border-radius: 20px;
                    border: 1px solid #e2e8f0;
                    margin-bottom: 2rem;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
                }

                .header-info {
                    display: flex;
                    align-items: center;
                    gap: 1.25rem;
                }

                .header-icon {
                    width: 54px;
                    height: 54px;
                    background: #0f172a;
                    color: white;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 10px 20px -5px rgba(15,23,42,0.3);
                }

                .hub-title {
                    color: #0f172a;
                    font-weight: 800;
                    font-size: 1.6rem;
                    margin: 0;
                }

                .hub-subtitle {
                    color: #64748b;
                    font-size: 0.95rem;
                    font-weight: 500;
                    margin: 0;
                }

                /* Stat Cards New Style */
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
                    cursor: default;
                }

                .stat-card-new:hover {
                    transform: translateY(-8px);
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
                    line-height: 1;
                }

                .stat-label-new {
                    font-size: 0.85rem;
                    color: #64748b;
                    font-weight: 700;
                    margin-top: 6px;
                }

                /* Action Cards */
                .action-card {
                    background: white;
                    border-radius: 22px;
                    padding: 2rem 1.75rem;
                    height: 100%;
                    border: 1px solid rgba(241, 245, 249, 1);
                    box-shadow: 0 6px 25px -5px rgba(0,0,0,0.05);
                    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                    cursor: pointer;
                    position: relative;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                    z-index: 1;
                }

                .action-card::after {
                    content: '';
                    position: absolute;
                    top: -50%;
                    left: -50%;
                    width: 200%;
                    height: 200%;
                    background: radial-gradient(circle, var(--card-color) 0%, transparent 70%);
                    opacity: 0;
                    transition: all 0.6s ease;
                    z-index: -1;
                }

                .action-card:hover::after {
                    opacity: 0.12;
                    transform: scale(1.1);
                }

                .action-card:hover {
                    transform: translateY(-12px);
                    box-shadow: 0 35px 70px -15px rgba(0,0,0,0.18);
                    border-color: var(--card-color);
                }

                .action-icon-box {
                    width: 58px;
                    height: 58px;
                    border-radius: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    margin-bottom: 1.5rem;
                    box-shadow: 0 10px 25px -8px var(--card-color);
                    transition: all 0.4s ease;
                }

                .action-card:hover .action-icon-box {
                    transform: scale(1.1) rotate(5deg);
                }

                .action-card-title {
                    font-size: 1.3rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin-bottom: 0.75rem;
                }

                .action-card-desc {
                    font-size: 0.95rem;
                    color: #64748b;
                    line-height: 1.7;
                    margin: 0;
                }
            `}</style>

            <div className="hub-container p-4">
                {/* Header */}
                <div className="hub-header">
                    <div className="header-info">
                        <div className="header-icon">
                            <Settings size={28} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h2 className="hub-title">مركز الإعدادات الشامل</h2>
                            <p className="hub-subtitle">إدارة وتخصيص هوية المتجر والتقنيات الأساسية</p>
                        </div>
                    </div>
                    <a className="back-button-link" onClick={() => navigate('/')}>
                        <ArrowLeft size={18} />
                        <span className="ms-1">الرئيسية</span>
                    </a>
                </div>

                {/* Statistics Row */}
                <div className="row g-3 mb-5">
                    {statsCards.map((stat, idx) => (
                        <div key={idx} className="col-12 col-md-4">
                            <div className="stat-card-new"
                                style={{
                                    '--theme-color': stat.color,
                                    '--theme-bg': stat.bg,
                                    '--theme-shadow': stat.shadow
                                } as any}>
                                <div className="stat-info-new">
                                    <span className="stat-value-new">{stat.value}</span>
                                    <span className="stat-label-new">{stat.label}</span>
                                </div>
                                <div className="stat-icon-new">
                                    <stat.icon size={26} strokeWidth={2.5} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Sections Grid */}
                <div className="row g-4">
                    {settingsSections.map((section, index) => {
                        const Icon = section.icon;
                        return (
                            <div key={index} className="col-12 col-md-6 col-lg-4">
                                <div
                                    className="action-card"
                                    onClick={() => section.path !== "#" && navigate(section.path)}
                                    style={{ '--card-color': section.color } as any}
                                >
                                    <div
                                        className="action-icon-box"
                                        style={{ backgroundColor: section.color }}
                                    >
                                        <Icon size={26} strokeWidth={2.5} />
                                    </div>
                                    <h5 className="action-card-title">{section.title}</h5>
                                    <p className="action-card-desc">{section.description}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Footer Section */}
                <div className="mt-5 text-center">
                    <p className="text-secondary text-sm">
                        <Lock size={14} className="me-1" />
                        الإعدادات المتقدمة تتطلب صلاحيات "مدير نظام" كاملة
                    </p>
                </div>
            </div>
        </div>
    );
}
