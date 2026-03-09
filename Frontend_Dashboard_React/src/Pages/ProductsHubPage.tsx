import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import * as ProductApi from "../api/ProductApi";
import { BASE_URL } from "../api/ApiConfig";
import { Package, FolderTree, Award, ArrowLeft, Star, Info, Crown, TrendingUp, RotateCw } from 'lucide-react';
import ChipLoader from "../components/ChipLoader";


export default function ProductsHubPage() {
    const navigate = useNavigate();
    const [counts, setCounts] = useState({
        products: 0,
        categories: 0,
        brands: 0
    });
    const [topProduct, setTopProduct] = useState<any>(null);
    const [topCategory, setTopCategory] = useState<any>(null);
    const [topBrand, setTopBrand] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);


    const fetchAllData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Fetch All Hub Statistics & Top Performers from the new single API
            const stats = await ProductApi.getProductsHubStats();

            setCounts({
                products: stats.totalProducts || 0,
                categories: stats.totalCategories || 0,
                brands: stats.totalBrands || 0
            });

            setTopProduct(stats.topProduct);
            setTopCategory(stats.topCategory);
            setTopBrand(stats.topBrand);

        } catch (err) {
            console.error("Error fetching hub data:", err);
            setError("تعذر تحميل بيانات مركز المنتجات، تأكد من الاتصال بالسيرفر");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    const mainSections = [
        {
            title: "إدارة المنتجات",
            description: "التحكم الكامل في المنتجات، المخزون، الأسعار والتفاصيل",
            icon: Package,
            color: "#ec4899",
            bg: "#fce7f3",
            path: "/products-management",
            count: counts.products,
            label: "منتج متاح"
        },
        {
            title: "الفئات والتصنيفات",
            description: "تنظيم المنتجات في فئات رئيسية وفرعية بشكل منظم",
            icon: FolderTree,
            color: "#8b5cf6",
            bg: "#ede9fe",
            path: "/categories-management",
            count: counts.categories,
            label: "فئة نشطة"
        },
        {
            title: "العلامات التجارية",
            description: "إدارة البراندات والوكلاء المعتمدين وتوكيلات البيع",
            icon: Award,
            color: "#3b82f6",
            bg: "#dbeafe",
            path: "/brands-management",
            count: counts.brands,
            label: "براند مسجل"
        }
    ];





    return (
        <div style={{ direction: 'rtl', minHeight: '100vh' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');

                .products-hub-container {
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
                    border-radius: 20px;
                    padding: 1.75rem 1.5rem;
                    height: 100%;
                    border: 1px solid rgba(241, 245, 249, 0.8);
                    box-shadow: 0 4px 20px -5px rgba(0,0,0,0.05);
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
                    background: radial-gradient(circle, var(--card-color) 0%, transparent 70%);
                    opacity: 0;
                    transition: all 0.6s ease;
                    z-index: 0;
                }

                .hub-card:hover::before {
                    opacity: 0.2;
                    transform: scale(1.1);
                }

                .hub-card:hover {
                    transform: translateY(-12px);
                    box-shadow: 0 30px 60px -12px rgba(0, 0, 0, 0.12);
                    border-color: var(--card-color);
                }

                .hub-icon-box {
                    width: 48px;
                    height: 48px;
                    border-radius: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    margin-bottom: 1.25rem;
                    box-shadow: 0 10px 20px -5px rgba(0,0,0,0.2);
                    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                    position: relative;
                    z-index: 1;
                }

                .hub-card:hover .hub-icon-box {
                    transform: scale(1.2) rotate(8deg);
                    box-shadow: 0 15px 30px -5px var(--card-color);
                }

                .hub-card-title {
                    font-size: 1.2rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                    position: relative;
                    z-index: 1;
                }

                .hub-card-desc {
                    font-size: 0.9rem;
                    color: #64748b;
                    line-height: 1.6;
                    font-weight: 600;
                    position: relative;
                    z-index: 1;
                }

                /* Performance Cards */
                .performance-card {
                    background: white;
                    border-radius: 20px;
                    padding: 1.75rem 1.5rem;
                    border: 1px solid #e2e8f0;
                    height: 100%;
                    position: relative;
                    transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
                    overflow: visible;
                }

                .performance-card:hover {
                    transform: translateY(-12px);
                    box-shadow: 0 25px 50px rgba(0,0,0,0.1);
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
                    font-size: 0.8rem;
                    font-weight: 800;
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
                    z-index: 2;
                }

                .perf-img {
                    width: 72px;
                    height: 72px;
                    border-radius: 20px;
                    background: #f8fafc;
                    margin-bottom: 1.25rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #94a3b8;
                    overflow: hidden;
                    transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
                    border: 1px solid #f1f5f9;
                    box-shadow: 0 10px 20px -5px rgba(0,0,0,0.05);
                }

                .performance-card:hover .perf-img {
                    transform: scale(1.1) rotate(-5deg);
                    border-color: #3b82f6;
                    background: #eff6ff;
                    color: #3b82f6;
                    box-shadow: 0 15px 30px -10px rgba(59, 130, 246, 0.3);
                }

                .perf-title {
                    font-size: 1.1rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                }

                .perf-type {
                    font-size: 0.85rem;
                    font-weight: 700;
                    color: #64748b;
                    margin-bottom: 1.1rem;
                    background: #f1f5f9;
                    padding: 3px 14px;
                    border-radius: 50px;
                }

                .perf-metric {
                    background: #f8fafc;
                    padding: 8px 18px;
                    border-radius: 14px;
                    font-size: 0.9rem;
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
                    box-shadow: 0 8px 15px -3px rgba(59, 130, 246, 0.3);
                }

                .performance-card:hover .perf-metric * {
                    color: white !important;
                }

                .performance-section-title {
                    font-size: 1.5rem;
                    font-weight: 800;
                    color: #1e293b;
                    margin: 2.5rem 0 1.5rem 0;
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

                .hub-quick-info {
                    background: white;
                    border-radius: 20px;
                    padding: 1.5rem;
                    border: 1px solid #e2e8f0;
                    margin-top: 2.5rem;
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
                }
            `}</style>

            <div className="products-hub-container p-4">
                <div className="management-header">
                    <div className="header-info-side">
                        <div className="header-icon-box" style={{ background: 'linear-gradient(135deg, #1e293b, #475569)', color: 'white' }}>
                            <Package size={24} strokeWidth={2.5} />
                        </div>
                        <div>
                            <h2 className="sub-title">مركز إدارة المنتجات</h2>
                            <p className="sub-subtitle">نظرة شاملة للتحكم في الكتالوج والمخزون</p>
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button
                            className="back-button-link px-3"
                            onClick={fetchAllData}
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

                {isLoading && counts.products === 0 ? (
                    <div className="py-5">
                        <ChipLoader visible={isLoading} pageName="مركز إدارة المنتجات" />
                    </div>
                ) : error && counts.products === 0 ? (
                    <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '40vh' }}>
                        <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                        <h6 className="text-secondary">{error}</h6>
                        <button className="btn btn-primary btn-sm mt-3" onClick={fetchAllData}>حاول مرة أخرى</button>
                    </div>
                ) : (
                    <>
                        {/* Hub Statistics Row */}
                        <div className="row g-4 mb-5">
                            <div className="col-12 col-md-4">
                                <div className="stat-card-new" style={{ '--theme-color': '#ec4899', '--theme-bg': '#fce7f3', '--theme-shadow': 'rgba(236, 72, 153, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new">{counts.products}</span>
                                        <span className="stat-label-new">منتج متاح</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <Package size={28} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4">
                                <div className="stat-card-new" style={{ '--theme-color': '#8b5cf6', '--theme-bg': '#f5f3ff', '--theme-shadow': 'rgba(139, 92, 246, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new">{counts.categories}</span>
                                        <span className="stat-label-new">فئة رئيسية</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <FolderTree size={28} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                            <div className="col-12 col-md-4">
                                <div className="stat-card-new" style={{ '--theme-color': '#3b82f6', '--theme-bg': '#eff6ff', '--theme-shadow': 'rgba(59, 130, 246, 0.4)' } as any}>
                                    <div className="stat-info-new">
                                        <span className="stat-value-new">{counts.brands}</span>
                                        <span className="stat-label-new text-nowrap">براند مسجل</span>
                                    </div>
                                    <div className="stat-icon-new">
                                        <Award size={28} strokeWidth={2.5} />
                                    </div>
                                </div>
                            </div>
                        </div>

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
                                                <Icon size={22} strokeWidth={2.5} />
                                            </div>

                                            <h4 className="hub-card-title">{section.title}</h4>
                                            <p className="hub-card-desc">{section.description}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Performance Champions Row */}
                        <h3 className="performance-section-title">
                            <Star size={22} className="text-warning" fill="currentColor" />
                            أبطال المتجر
                        </h3>
                        <div className="row g-4">
                            {/* Best Product */}
                            <div className="col-12 col-md-4">
                                <div className="performance-card">
                                    <div className="crown-badge"><Crown size={14} fill="currentColor" /> الأفضل</div>
                                    <div className="perf-img">
                                        {topProduct?.image ? (
                                            <img
                                                src={topProduct.image.startsWith('http') ? topProduct.image : `${BASE_URL}/${topProduct.image.startsWith('/') ? topProduct.image.substring(1) : topProduct.image}`}
                                                alt=""
                                                className="w-100 h-100"
                                                style={{ objectFit: 'cover' }}
                                            />
                                        ) : <Package size={40} />}
                                    </div>
                                    <span className="perf-type">أفضل منتج</span>
                                    <h4 className="perf-title">{topProduct?.name || "---"}</h4>
                                    <div className="perf-metric">
                                        <TrendingUp size={16} />
                                        {topProduct?.sales || 0} مبيعة
                                    </div>
                                </div>
                            </div>

                            {/* Best Category */}
                            <div className="col-12 col-md-4">
                                <div className="performance-card">
                                    <div className="crown-badge"><Crown size={14} fill="currentColor" /> الأفضل</div>
                                    <div className="perf-img" style={{ color: '#8b5cf6', fontSize: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {topCategory?.image ? (
                                            <span>{topCategory.image}</span>
                                        ) : <FolderTree size={40} />}
                                    </div>
                                    <span className="perf-type">أفضل فئة</span>
                                    <h4 className="perf-title">{topCategory?.name || "---"}</h4>
                                    <div className="perf-metric" style={{ color: '#8b5cf6' }}>
                                        <Star size={16} fill="currentColor" />
                                        {topCategory?.sales?.toLocaleString()} ج.م
                                    </div>
                                </div>
                            </div>

                            {/* Best Brand */}
                            <div className="col-12 col-md-4">
                                <div className="performance-card">
                                    <div className="crown-badge"><Crown size={14} fill="currentColor" /> الأفضل</div>
                                    <div className="perf-img">
                                        {topBrand?.image ? (
                                            <img
                                                src={topBrand.image.startsWith('http') ? topBrand.image : `${BASE_URL}/${topBrand.image.startsWith('/') ? topBrand.image.substring(1) : topBrand.image}`}
                                                alt=""
                                                className="w-100 h-100"
                                                style={{ objectFit: 'cover' }}
                                            />
                                        ) : <Award size={40} />}
                                    </div>
                                    <span className="perf-type">أفضل براند</span>
                                    <h4 className="perf-title">{topBrand?.name || "---"}</h4>
                                    <div className="perf-metric">
                                        <TrendingUp size={16} />
                                        {topBrand?.sales?.toLocaleString()} ج.م
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Guide Box */}
                        <div className="hub-quick-info mb-4">
                            <div className="stat-icon-wrapper" style={{ backgroundColor: '#f1f5f9', color: '#475569' }}>
                                <Info size={22} />
                            </div>
                            <div>
                                <h6 className="mb-1 fw-bold text-dark">نظرة عامة على الأداء</h6>
                                <p className="mb-0 text-secondary text-sm">
                                    تم تحليل البيانات بناءً على إجمالي المبيعات المحققة لضمان دقة النتائج المعروضة.
                                </p>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
