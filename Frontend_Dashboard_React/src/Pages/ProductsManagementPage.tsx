import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, AlertTriangle, TrendingUp, List, ArrowLeft, Package, CheckCircle, XCircle, Eye, RotateCw } from 'lucide-react';
import * as ProductApi from "../api/ProductApi";
import { BASE_URL } from "../api/ApiConfig";
import ChipLoader from "../components/ChipLoader";


export default function ProductsManagementPage() {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        total: 0,
        active: 0,
        inactive: 0,
        lowStock: 0,
        outOfStock: 0,
        bestSeller: "غير متوفر"
    });
    const [topSoldProducts, setTopSoldProducts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);



    const fetchStats = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await ProductApi.getProductManagementStats();

            setStats({
                total: data.totalProducts || 0,
                active: data.activeCount || 0,
                inactive: data.inactiveCount || 0,
                lowStock: data.lowStockCount || 0,
                outOfStock: data.outOfStockCount || 0,
                bestSeller: data.topSellingProducts?.[0]?.name || "قيد الدراسة"
            });

            if (data.topSellingProducts) {
                setTopSoldProducts(data.topSellingProducts);
            }

        } catch (err) {
            console.error("Error fetching management stats:", err);
            setError("تعذر تحميل إحصائيات المنتجات، تأكد من الاتصال بالسيرفر");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);


    const actionSections = [
        {
            title: "قائمة المنتجات",
            description: "عرض وتعديل كافة المنتجات الموجودة في المتجر",
            icon: List,
            color: "#ec4899",
            path: "/products/list"
        },
        {
            title: "إضافة منتج جديد",
            description: "إدخال صنف جديد مع كافة التفاصيل والصور",
            icon: Plus,
            color: "#3b82f6",
            path: "/products/add"
        }
    ];

    const statsCards = [
        {
            label: "إجمالي المنتجات",
            value: stats.total,
            icon: Package,
            color: "#3b82f6",
            bg: "#eff6ff",
            filter: "all"
        },
        {
            label: "منتجات نشطة",
            value: stats.active,
            icon: CheckCircle,
            color: "#10b981",
            bg: "#ecfdf5",
            filter: "active"
        },
        {
            label: "منتجات معطلة",
            value: stats.inactive,
            icon: XCircle,
            color: "#ef4444",
            bg: "#fef2f2",
            filter: "inactive"
        },
        {
            label: "نواقص المخزون",
            value: stats.lowStock,
            icon: AlertTriangle,
            color: "#f59e0b",
            bg: "#fffbeb",
            filter: "low"
        },
        {
            label: "منتجات نفدت",
            value: stats.outOfStock,
            icon: AlertTriangle,
            color: "#dc2626",
            bg: "#fef2f2",
            filter: "out"
        }
    ];

    const handleStatClick = (filter: string) => {
        if (filter === "all") navigate("/products/list");
        else if (filter === "active" || filter === "inactive") navigate(`/products/list?status=${filter}`);
        else if (filter === "low" || filter === "out") navigate(`/inventory-alerts?type=${filter}`);
    };




    return (
        <div style={{ direction: 'rtl', minHeight: '100vh' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');

                .sub-container {
                    font-family: 'Amiri', serif;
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
                    background: #fce7f3;
                    color: #ec4899;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    box-shadow: 0 10px 15px -3px rgba(236, 72, 153, 0.1);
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

                .sub-card {
                    background: white;
                    border-radius: 22px;
                    padding: 1.9rem 1.6rem;
                    height: 100%;
                    border: 1px solid rgba(241, 245, 249, 0.9);
                    box-shadow: 0 4px 20px -5px rgba(0,0,0,0.06);
                    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                    cursor: pointer;
                    position: relative;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                }

                .sub-card::before {
                    content: '';
                    position: absolute;
                    top: -50%;
                    left: -50%;
                    width: 200%;
                    height: 200%;
                    background: radial-gradient(circle, var(--card-hover-color, #ec4899) 0%, transparent 70%);
                    opacity: 0;
                    transition: all 0.6s ease;
                    z-index: 0;
                }

                .sub-card:hover::before {
                    opacity: 0.22;
                    transform: scale(1.08);
                }

                .sub-card:hover {
                    transform: translateY(-10px);
                    box-shadow: 0 30px 60px -12px rgba(0,0,0,0.18);
                    border-color: var(--card-hover-color, #ec4899);
                }

                .sub-icon-box {
                    width: 52px;
                    height: 52px;
                    border-radius: 18px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    margin-bottom: 1.25rem;
                    box-shadow: 0 10px 22px -6px rgba(0,0,0,0.2);
                    position: relative;
                    z-index: 1;
                }

                .sub-card-title {
                    font-size: 1.25rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin-bottom: 0.6rem;
                    position: relative;
                    z-index: 1;
                }

                .sub-card-desc {
                    font-size: 0.95rem;
                    color: #64748b;
                    line-height: 1.6;
                    position: relative;
                    z-index: 1;
                }

                .best-selling-section {
                    background: white;
                    border-radius: 20px;
                    padding: 1.5rem;
                    border: 1px solid #e2e8f0;
                    margin-top: 2rem;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
                }

                .best-selling-title {
                    font-size: 1.1rem;
                    font-weight: 700;
                    color: #1e293b;
                    margin-bottom: 1.25rem;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }

                .mini-table {
                    width: 100%;
                    border-collapse: separate;
                    border-spacing: 0;
                }

                .mini-table th {
                    text-align: right;
                    font-size: 0.8rem;
                    font-weight: 700;
                    color: #64748b;
                    padding: 0.75rem;
                    border-bottom: 2px solid #f1f5f9;
                }

                .mini-table td {
                    padding: 0.75rem;
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: #334155;
                    border-bottom: 1px solid #f1f5f9;
                }

                .mini-table tr:last-child td {
                    border-bottom: none;
                }

                .mini-table tr:hover td {
                    background-color: #f8fafc;
                }

                .product-mini-info {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }

                .product-mini-img {
                    width: 32px;
                    height: 32px;
                    border-radius: 8px;
                    background: #f1f5f9;
                    object-fit: cover;
                }

                .view-btn {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #3b82f6;
                    background: #eff6ff;
                    border: none;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    cursor: pointer;
                    margin: 0 auto;
                }

                .view-btn:hover {
                    background: #3b82f6;
                    color: white;
                    transform: scale(1.1) rotate(10deg);
                    box-shadow: 0 5px 15px rgba(59, 130, 246, 0.3);
                }
            `}</style>
            <div className="sub-container p-4">
                <div className="management-header">
                    <div className="header-info-side">
                        <div className="header-icon-box">
                            <Package size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h2 className="sub-title">إدارة المنتجات</h2>
                            <p className="sub-subtitle">التحكم في الأصناف والمخزون</p>
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button
                            className="refresh-hub-btn px-3"
                            onClick={fetchStats}
                            disabled={isLoading}
                        >
                            <span>تحديث البيانات</span>
                            <RotateCw size={18} className={isLoading ? 'fa-spin' : ''} />
                        </button>
                        <a className="back-button-link mb-0" onClick={() => navigate('/products-hub')}>
                            <span>رجوع للمركز</span>
                            <ArrowLeft size={18} />
                        </a>
                    </div>
                </div>

                {isLoading && stats.total === 0 ? (
                    <div className="py-5">
                        <ChipLoader visible={isLoading} pageName="إدارة المنتجات" />
                    </div>
                ) : error && stats.total === 0 ? (
                    <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '40vh' }}>
                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                        <h6 className="text-secondary">{error}</h6>
                        <button className="btn btn-primary btn-sm mt-3" onClick={fetchStats}>حاول مرة أخرى</button>
                    </div>
                ) : (
                    <>

                        {/* Statistics Row */}
                        <div className="row g-3 mb-4">
                            {statsCards.map((stat: any, idx) => (
                                <div key={idx} className="col-12 col-sm-6 col-md-4 col-lg" onClick={() => handleStatClick(stat.filter)}>
                                    <div className="stat-card-new" style={{
                                        '--theme-color': stat.color,
                                        '--theme-bg': stat.bg,
                                        '--theme-shadow': `${stat.color}44`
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

                        <div className="row g-4">
                            {actionSections.map((section, index) => {
                                const Icon = section.icon;
                                return (
                                    <div key={index} className="col-12 col-md-6">
                                        <div
                                            className="sub-card"
                                            onClick={() => navigate(section.path)}
                                            style={{ '--card-hover-color': section.color } as React.CSSProperties}
                                        >
                                            <div
                                                className="sub-icon-box"
                                                style={{ backgroundColor: section.color }}
                                            >
                                                <Icon size={20} strokeWidth={2.5} />
                                            </div>
                                            <h5 className="sub-card-title">{section.title}</h5>
                                            <p className="sub-card-desc">{section.description}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Best Selling Products Table */}
                        <div className="best-selling-section">
                            <h4 className="best-selling-title">
                                <TrendingUp size={20} className="text-primary" />
                                أفضل المنتجات مبيعاً
                            </h4>
                            <div className="table-responsive">
                                <table className="mini-table">
                                    <thead>
                                        <tr>
                                            <th>المنتج</th>
                                            <th>السعر</th>
                                            <th>إجمالي المبيعات</th>
                                            <th className="text-center">عرض</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {topSoldProducts.map((product, index) => (
                                            <tr key={index}>
                                                <td>
                                                    <div className="product-mini-info">
                                                        <div className="product-mini-img d-flex align-items-center justify-content-center text-secondary" style={{ fontSize: '10px' }}>
                                                            {product.image ? (
                                                                <img
                                                                    src={product.image.startsWith('http') ? product.image : `${BASE_URL}/${product.image.startsWith('/') ? product.image.substring(1) : product.image}`}
                                                                    alt=""
                                                                    className="w-100 h-100 border-radius-sm"
                                                                    style={{ objectFit: 'cover' }}
                                                                />
                                                            ) : (
                                                                <Package size={14} />
                                                            )}
                                                        </div>
                                                        <span>{product.name}</span>
                                                    </div>
                                                </td>
                                                <td>{product.price} ج.م</td>
                                                <td className="text-primary fw-bold">{product.sales} قطعة</td>
                                                <td className="text-center">
                                                    <button
                                                        className="view-btn"
                                                        onClick={() => navigate(`/products/edit/${product.id}`)}
                                                        title="عرض وتعديل المنتج"
                                                    >
                                                        <Eye size={16} strokeWidth={2.5} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {topSoldProducts.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="text-center py-4 text-secondary">لا توجد بيانات متاحة حالياً</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
