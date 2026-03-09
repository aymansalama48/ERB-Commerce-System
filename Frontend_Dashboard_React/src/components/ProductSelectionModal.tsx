import { useState, useEffect } from "react";
import * as ProductApi from "../api/ProductApi";
import * as LookupApi from "../api/LookupApi";
import { BASE_URL } from "../api/ApiConfig";

interface ProductSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (product: any, variant: any) => void;
}

export default function ProductSelectionModal({ isOpen, onClose, onSelect }: ProductSelectionModalProps) {
    const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'brands'>('products');
    const [searchTerm, setSearchTerm] = useState("");
    const [products, setProducts] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [brands, setBrands] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const [selectedCat, setSelectedCat] = useState<number | undefined>(undefined);
    const [selectedBrand, setSelectedBrand] = useState<number | undefined>(undefined);

    const fetchProducts = async (term: string, catId?: number, brandId?: number) => {
        setIsLoading(true);
        try {
            const data = await ProductApi.getProductsForSelection(term, catId, brandId);
            setProducts(data || []);
        } catch (err) {
            console.error("Error fetching products:", err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchInitialData = async () => {
        setIsLoading(true);
        try {
            const [catsRes, brandsRes] = await Promise.all([
                LookupApi.getMainCategoriesLookup(true),
                LookupApi.getBrandsLookup()
            ]);
            setCategories(catsRes || []);
            setBrands(brandsRes || []);

            // Fetch default products
            fetchProducts("");
        } catch (err) {
            console.error("Error fetching modal data:", err);
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch initial data
    useEffect(() => {
        if (isOpen) {
            fetchInitialData();
        }
    }, [isOpen]);

    // Debounced search
    useEffect(() => {
        if (!isOpen) return;
        const timer = setTimeout(() => {
            fetchProducts(searchTerm, selectedCat, selectedBrand);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm, selectedCat, selectedBrand, isOpen]);

    if (!isOpen) return null;

    return (
        <>
            <div className="modal-backdrop fade show" style={{ zIndex: 1050 }}></div>
            <div className="modal fade show d-block" style={{ zIndex: 1060 }} tabIndex={-1}>
                <div className="modal-dialog modal-xl modal-dialog-centered">
                    <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '20px', overflow: 'hidden' }}>
                        <div className="modal-header bg-gradient-primary p-4 border-0">
                            <h5 className="modal-title text-white font-weight-bold">
                                <i className="fa fa-plus-circle ms-2"></i> اختيار صنف للفاتورة
                            </h5>
                            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                        </div>

                        <div className="modal-body p-0">
                            {/* Tabs Navigation */}
                            <div className="bg-light border-bottom px-4 pt-3">
                                <ul className="nav nav-tabs border-0 gap-2">
                                    <li className="nav-item">
                                        <button
                                            className={`nav-link border-0 rounded-top-lg px-4 py-2 font-weight-bold ${activeTab === 'products' ? 'active bg-white text-primary' : 'bg-transparent text-secondary'}`}
                                            onClick={() => { setActiveTab('products'); setSelectedCat(undefined); setSelectedBrand(undefined); }}
                                        >
                                            <i className="fa fa-box ms-2"></i> كل المنتجات
                                        </button>
                                    </li>
                                    <li className="nav-item">
                                        <button
                                            className={`nav-link border-0 rounded-top-lg px-4 py-2 font-weight-bold ${activeTab === 'categories' ? 'active bg-white text-primary' : 'bg-transparent text-secondary'}`}
                                            onClick={() => setActiveTab('categories')}
                                        >
                                            <i className="fa fa-layer-group ms-2"></i> حسب الفئة
                                        </button>
                                    </li>
                                    <li className="nav-item">
                                        <button
                                            className={`nav-link border-0 rounded-top-lg px-4 py-2 font-weight-bold ${activeTab === 'brands' ? 'active bg-white text-primary' : 'bg-transparent text-secondary'}`}
                                            onClick={() => setActiveTab('brands')}
                                        >
                                            <i className="fa fa-stars ms-2"></i> حسب البراند
                                        </button>
                                    </li>
                                </ul>
                            </div>

                            <div className="row g-0 h-100" style={{ minHeight: '500px' }}>
                                {/* Sidebar for Filters (if categories/brands selected) */}
                                {(activeTab === 'categories' || activeTab === 'brands') && (
                                    <div className="col-md-3 border-start bg-light-soft p-3" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                                        <h6 className="text-uppercase text-xs font-weight-bolder opacity-7 mb-3 px-2">
                                            {activeTab === 'categories' ? 'اختر الفئة' : 'اختر البراند'}
                                        </h6>
                                        <div className="list-group list-group-flush rounded-3 overflow-hidden border">
                                            {activeTab === 'categories' ? (
                                                categories.map(cat => (
                                                    <button
                                                        key={cat.id}
                                                        className={`list-group-item list-group-item-action border-0 py-2 px-3 text-sm ${selectedCat === cat.id ? 'active bg-primary' : ''}`}
                                                        onClick={() => setSelectedCat(cat.id)}
                                                    >
                                                        {cat.name}
                                                    </button>
                                                ))
                                            ) : (
                                                brands.map(brand => (
                                                    <button
                                                        key={brand.id}
                                                        className={`list-group-item list-group-item-action border-0 py-2 px-3 text-sm ${selectedBrand === brand.id ? 'active bg-primary' : ''}`}
                                                        onClick={() => setSelectedBrand(brand.id)}
                                                    >
                                                        {brand.name}
                                                    </button>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Main Content (Products Grid/List) */}
                                <div className={`${(activeTab === 'categories' || activeTab === 'brands') ? 'col-md-9' : 'col-12'} p-4`}>
                                    <div className="input-group input-group-outline mb-4 is-filled">
                                        <span className="input-group-text"><i className="fa fa-search"></i></span>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="ابحث بالاسم أو الموديل أو SKU..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>

                                    {isLoading ? (
                                        <div className="text-center py-5">
                                            <div className="spinner-border text-primary" role="status"></div>
                                            <p className="mt-2 text-secondary">جاري تحميل المنتجات...</p>
                                        </div>
                                    ) : (
                                        <div className="row g-3" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                            {products.length > 0 ? products.map(product => (
                                                <div key={product.id} className="col-md-6 col-lg-4">
                                                    <div className="card product-item-card border h-100 shadow-none hover-shadow transition-all">
                                                        <div className="card-body p-3">
                                                            <div className="d-flex align-items-center mb-3">
                                                                <img
                                                                    src={product.mainImageUrl ? (product.mainImageUrl.startsWith('http') ? product.mainImageUrl : `${BASE_URL}/${product.mainImageUrl}`) : "https://via.placeholder.com/50"}
                                                                    className="avatar avatar-md rounded-3 border me-2"
                                                                    alt={product.nameAR}
                                                                />
                                                                <div className="overflow-hidden">
                                                                    <h6 className="text-sm font-weight-bold mb-0 text-truncate">{product.nameAR}</h6>
                                                                    <p className="text-xxs text-secondary mb-0">{product.variants?.length || 0} أنواع متاحة</p>
                                                                </div>
                                                            </div>

                                                            <div className="variant-badges d-flex flex-wrap gap-1 mb-2">
                                                                {(product.variants || []).map((v: any) => (
                                                                    <button
                                                                        key={v.id}
                                                                        className="btn btn-xs btn-outline-secondary mb-0 px-2 py-1 rounded-pill"
                                                                        onClick={() => onSelect(product, v)}
                                                                        title={`SKU: ${v.sku} - السعر: ${v.purchasePrice}`}
                                                                    >
                                                                        {v.color || "افتراضي"} | {v.purchasePrice} ج.م
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )) : (
                                                <div className="col-12 text-center py-5">
                                                    <i className="fa fa-box-open fa-3x text-light mb-3"></i>
                                                    <p className="text-secondary">لا توجد منتجات مطابقة</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer bg-light p-3">
                            <button type="button" className="btn btn-outline-secondary btn-sm mb-0 px-4" onClick={onClose}>إغلاق</button>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .rounded-top-lg { border-top-left-radius: 12px; border-top-right-radius: 12px; }
                .bg-light-soft { background-color: #f8f9fa; }
                .product-item-card { transition: all 0.2s ease; border-radius: 12px; }
                .product-item-card:hover { border-color: #e91e63 !important; background-color: #fce4ec; }
                .hover-shadow:hover { box-shadow: 0 4px 15px rgba(0,0,0,0.05) !important; translate: 0 -3px; }
                .btn-xs { padding: 0.25rem 0.5rem; font-size: 0.7rem; }
            `}</style>
        </>
    );
}
