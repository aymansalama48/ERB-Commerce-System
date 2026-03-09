import { useState, useEffect, Fragment } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import * as InventoryApi from "../api/InventoryApi";
import { BASE_URL } from "../api/ApiConfig";
import {
    ArrowLeft,
    AlertTriangle,
    PackageX,
    Search,
    Filter,
    RefreshCw,
    Eye
} from 'lucide-react';
import ChipLoader from "../components/ChipLoader";


interface VariantItem {
    id: number;
    sku?: string;
    color: string;
    stock: number;
    purchasePrice: number;
    price?: number;
    imageUrl?: string;
}

interface VmProductTableItem {
    id: number;
    nameAR: string;
    nameEN: string;
    sku?: string;
    mainImageUrl: string;
    categoryPath: string;
    brandName: string;
    price: number;
    totalStock: number;
    isActive: boolean;
    alertVariants: VariantItem[];
}

export default function InventoryAlertsPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const type = searchParams.get('type') || 'low'; // 'low' or 'out'
    const [products, setProducts] = useState<VmProductTableItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    const [stats, setStats] = useState({ total: 0 });

    const fetchProducts = async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await InventoryApi.getInventoryAlerts(type, searchQuery);
            setProducts(data || []);

            setProducts(data);
            setStats({ total: data.length });
        } catch (err) {
            console.error("Error fetching inventory alert products:", err);
            setError("تعذر تحميل بيانات المخزون، تأكد من الاتصال بالسيرفر");

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [type, searchQuery]);

    const title = type === 'out' ? "منتجات نفدت تماماً" : "نواقص المخزون";
    const themeColor = type === 'out' ? "#ef4444" : "#f97316";
    const themeBg = type === 'out' ? "#fef2f2" : "#fff7ed";
    const Icon = type === 'out' ? PackageX : AlertTriangle;

    return (
        <div style={{ direction: 'rtl', minHeight: '100vh', padding: '2rem' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');
                
                .alerts-page-container {
                    font-family: 'Amiri', serif;
                    max-width: 1200px;
                    margin: 0 auto;
                }

                .header-card {
                    background: white;
                    border-radius: 24px;
                    padding: 1.5rem 2rem;
                    border: 1px solid #e2e8f0;
                    margin-bottom: 2rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
                }

                .back-btn {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.6rem 1.2rem;
                    border-radius: 12px;
                    border: 1px solid #e2e8f0;
                    background: white;
                    color: #64748b;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .back-btn:hover {
                    background: #f8fafc;
                    transform: translateX(3px);
                }

                .table-card {
                    background: white;
                    border-radius: 20px;
                    border: 1px solid #e2e8f0;
                    overflow: hidden;
                }

                .search-bar {
                    padding: 1.5rem 2rem;
                    border-bottom: 1px solid #e2e8f0;
                    display: flex;
                    gap: 1rem;
                    align-items: center;
                }

                .search-input-wrapper {
                    position: relative;
                    flex: 1;
                }

                .search-input-wrapper input {
                    width: 100%;
                    padding: 0.8rem 2.8rem 0.8rem 1rem;
                    border-radius: 14px;
                    border: 1px solid #e2e8f0;
                    font-size: 0.95rem;
                    outline: none;
                }

                .search-icon {
                    position: absolute;
                    right: 1rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #94a3b8;
                }

                .custom-table {
                    width: 100%;
                    border-collapse: collapse;
                }

                .custom-table th {
                    background: #f8fafc;
                    padding: 1.2rem 1.5rem;
                    text-align: right;
                    font-weight: 800;
                    color: #64748b;
                    font-size: 0.85rem;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .custom-table td {
                    padding: 1.2rem 1.5rem;
                    border-bottom: 1px solid #e2e8f0;
                    vertical-align: middle;
                }

                .product-info {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }

                .product-img {
                    width: 48px;
                    height: 48px;
                    border-radius: 12px;
                    object-fit: cover;
                    border: 1px solid #e2e8f0;
                }

                .stock-badge {
                    padding: 0.4rem 0.8rem;
                    border-radius: 10px;
                    font-weight: 800;
                    font-size: 0.85rem;
                    display: inline-flex;
                    align-items: center;
                    gap: 0.4rem;
                }

                .action-btn {
                    padding: 0.5rem 1rem;
                    border-radius: 25px;
                    border: none;
                    background: #eff6ff;
                    color: #3b82f6;
                    font-weight: 700;
                    font-size: 0.85rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    transition: all 0.2s;
                    cursor: pointer;
                }

                .action-btn:hover {
                    background: #3b82f6;
                    color: white;
                    transform: translateY(-2px);
                }

                .variant-row {
                    background-color: #fcfdfe;
                }

                .variant-row td:first-child {
                    padding-right: 3rem;
                }

                .variant-badge {
                    font-size: 0.75rem;
                    padding: 0.2rem 0.6rem;
                    border-radius: 6px;
                    background: #f8fafc;
                    color: #475569;
                    font-weight: 700;
                }

                .product-row {
                    background-color: #f8fafc;
                }

                .sale-price-text {
                    color: #10b981;
                    font-weight: 800;
                }

                .request-stock-btn {
                    padding: 0.4rem 0.8rem;
                    border-radius: 20px;
                    border: 1px solid #3b82f6;
                    background: white;
                    color: #3b82f6;
                    font-weight: 700;
                    font-size: 0.75rem;
                    display: flex;
                    align-items: center;
                    gap: 0.4rem;
                    transition: all 0.2s;
                    cursor: pointer;
                }

                .request-stock-btn:hover {
                    background: #3b82f6;
                    color: white;
                }

                .empty-state {
                    padding: 4rem 2rem;
                    text-align: center;
                    color: #94a3b8;
                }
            `}</style>

            <div className="alerts-page-container">
                <div className="header-card">
                    <div className="d-flex align-items-center gap-3">
                        <div style={{
                            width: '54px',
                            height: '54px',
                            borderRadius: '16px',
                            backgroundColor: themeBg,
                            color: themeColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: `0 8px 16px -4px ${themeColor}20`
                        }}>
                            <Icon size={28} />
                        </div>
                        <div>
                            <h2 style={{ margin: 0, fontWeight: 800, color: '#1e293b' }}>{title}</h2>
                            <p style={{ margin: 0, color: '#64748b', fontSize: '0.95rem' }}>
                                هناك <span style={{ color: themeColor, fontWeight: 800 }}>{stats.total}</span> منتجاً يتطلب انتباهك
                            </p>
                        </div>
                    </div>

                    <div className="d-flex gap-2">
                        <button className="back-btn" onClick={() => fetchProducts()}>
                            <RefreshCw size={18} />
                            <span>تحديث</span>
                        </button>
                        <button className="back-btn" onClick={() => navigate(-1)}>
                            <ArrowLeft size={18} />
                            <span>العودة </span>
                        </button>
                    </div>
                </div>

                <div className="table-card">
                    <div className="search-bar">
                        <div className="search-input-wrapper">
                            <Search className="search-icon" size={20} />
                            <input
                                type="text"
                                placeholder="ابحث باسم المنتج أو الـ SKU..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="d-flex gap-2">
                            <button className="back-btn" style={{ padding: '0.8rem' }}>
                                <Filter size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="table-responsive">
                        {loading ? (
                            <div className="text-center py-5">
                                <ChipLoader visible={loading} pageName="تنبيهات المخزون" />
                            </div>
                        ) : error ? (
                            <div className="text-center py-5">
                                <div className="mb-3">
                                    <i className="fa fa-exclamation-triangle text-danger fa-3x opacity-2"></i>
                                </div>
                                <h6 className="text-secondary fw-bold mb-3">{error}</h6>
                                <button
                                    className="btn btn-primary px-4 rounded-pill shadow-sm"
                                    onClick={fetchProducts}
                                    style={{ fontSize: '0.9rem', fontWeight: 700 }}
                                >
                                    حاول مرة أخرى
                                </button>
                            </div>
                        ) : products.length > 0 ? (
                            <table className="custom-table">
                                <thead>
                                    <tr>
                                        <th>الصنف (منتج/لون)</th>
                                        <th>البراند / القسم</th>
                                        <th className="text-center">سعر الشراء</th>
                                        <th className="text-center">المخزون</th>
                                        <th className="text-center">إجراءات</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((p) => {
                                        const imageUrl = p.mainImageUrl
                                            ? (p.mainImageUrl.startsWith('http') ? p.mainImageUrl : `${BASE_URL.replace('/api', '')}/${p.mainImageUrl}`)
                                            : "https://via.placeholder.com/150?text=No+Image";

                                        // Use AlertVariants directly from backend
                                        const variantsToShow = p.alertVariants || [];

                                        return (
                                            <Fragment key={p.id}>
                                                {/* Parent Product Row */}
                                                <tr className="product-row">
                                                    <td>
                                                        <div className="product-info">
                                                            <img src={imageUrl} alt={p.nameAR} className="product-img" />
                                                            <div>
                                                                <h6 className="mb-0 font-weight-bold" style={{ color: '#1e293b' }}>{p.nameAR}</h6>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div className="d-flex flex-column">
                                                            <span className="text-dark font-weight-bold text-sm">{p.brandName || "عام"}</span>
                                                            <small className="text-secondary">{p.categoryPath || "---"}</small>
                                                        </div>
                                                    </td>
                                                    <td className="text-center">-</td>
                                                    <td className="text-center font-weight-bold text-dark">{p.totalStock} قطع</td>
                                                    <td className="text-center">
                                                        <div className="d-flex justify-content-center gap-2">
                                                            <button
                                                                className="action-btn p-2"
                                                                style={{ minWidth: '40px', justifyContent: 'center' }}
                                                                onClick={() => navigate(`/products/edit/${p.id}`)}
                                                                title="عرض المنتج"
                                                            >
                                                                <Eye size={18} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>

                                                {/* Variant Rows */}
                                                {variantsToShow.length > 0 ? variantsToShow.map((v) => {
                                                    const vImageUrl = v.imageUrl
                                                        ? (v.imageUrl.startsWith('http') ? v.imageUrl : `${BASE_URL.replace('/api', '')}/${v.imageUrl}`)
                                                        : imageUrl; // Fallback to parent image

                                                    return (
                                                        <tr key={`${p.id}-${v.id}`} className="variant-row">
                                                            <td>
                                                                <div className="d-flex align-items-center gap-3" style={{ paddingRight: '1rem' }}>
                                                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#cbd5e1' }}></div>
                                                                    <img src={vImageUrl} alt={v.color} style={{ width: '32px', height: '32px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #e2e8f0' }} />
                                                                    <div className="d-flex flex-column">
                                                                        <span className="variant-badge" style={{ width: 'fit-content' }}>{v.color}</span>
                                                                        <small className="text-secondary" style={{ fontSize: '0.7rem' }}>SKU: {v.sku || '---'}</small>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td></td>
                                                            <td className="text-center font-weight-bold text-blue-600">{v.purchasePrice.toLocaleString()} ج.م</td>
                                                            <td className="text-center">
                                                                <div className="stock-badge mx-auto" style={{
                                                                    backgroundColor: type === 'out' ? '#fef2f2' : '#fff7ed',
                                                                    color: type === 'out' ? '#ef4444' : '#f97316'
                                                                }}>
                                                                    {type === 'out' ? <PackageX size={12} /> : <AlertTriangle size={12} />}
                                                                    {v.stock} قطع
                                                                </div>
                                                            </td>
                                                            <td className="text-center">
                                                                {/* Empty for variants */}
                                                            </td>
                                                        </tr>
                                                    );
                                                }) : (
                                                    <tr className="variant-row">
                                                        <td colSpan={5} className="text-center py-2 text-xs text-secondary italic">
                                                            لا يوجد تنويعات مطابقة لحالة ( {type === 'out' ? 'نفاد' : 'نواقص'} ) لهذا المنتج تحديداً
                                                        </td>
                                                    </tr>
                                                )}
                                            </Fragment>
                                        );
                                    })}
                                </tbody>
                            </table>
                        ) : (
                            <div className="empty-state">
                                <Icon size={60} strokeWidth={1} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                <h5>لا توجد منتجات ضمن هذا التصنيف حالياً</h5>
                                <p>يبدو أن المخزن منتظم ولا يوجد ما يتطلب إجراءً فورياً</p>
                            </div>
                        )}
                    </div>
                </div>


            </div>
        </div>
    );
}
