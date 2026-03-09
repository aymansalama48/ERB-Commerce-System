import { useState, useEffect } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import * as ProductApi from "../api/ProductApi";
import * as LookupApi from "../api/LookupApi";
import { BASE_URL } from "../api/ApiConfig";
import Swal from "sweetalert2";
import { Edit2, Trash2, ArrowLeft } from 'lucide-react';
import ChipLoader from "../components/ChipLoader";


interface TbBrand {
  id: number;
  nameAR: string;
  nameEN: string;
  name?: string;
  nameAr?: string;
}



interface VmProductTableItem {
  id: number;
  nameAR: string;
  nameEN: string;
  mainImageUrl: string;
  categoryPath: string;
  brandName: string;
  price: number;
  totalStock: number;
  isActive: boolean;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<VmProductTableItem[]>([]);
  const [mainCategories, setMainCategories] = useState<any[]>([]);
  const [subCategories, setSubCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<TbBrand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate(); // 'navigate' is declared but not used in the provided snippet. Assuming it's used elsewhere in the component.

  const [searchQuery, setSearchQuery] = useState("");
  const [skuQuery, setSkuQuery] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [mainCatFilter, setMainCatFilter] = useState<number | 'all'>('all');
  const [subCatFilter, setSubCatFilter] = useState<number | 'all'>('all');
  const [brandFilter, setBrandFilter] = useState<number | 'all'>('all');
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [stockStatus, setStockStatus] = useState<'all' | 'available' | 'out' | 'low'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'priceHigh' | 'priceLow'>('newest');

  // Initialize from URL
  useEffect(() => {
    const status = searchParams.get('status');
    const stock = searchParams.get('stock');
    if (status === 'active' || status === 'inactive') setStatusFilter(status);
    if (stock === 'out' || stock === 'low' || stock === 'available') setStockStatus(stock);
  }, [searchParams]);

  const [totalCount, setTotalCount] = useState(0);

  // 1. Fetch static data (Categories, Brands) once
  const fetchStaticData = async () => {
    try {
      const [mainCats, allBrands] = await Promise.allSettled([
        LookupApi.getMainCategoriesLookup(),
        LookupApi.getBrandsLookup()
      ]);

      let mainData: any[] = [];
      if (mainCats.status === 'fulfilled') {
        mainData = mainCats.value;
      }

      let brandData: TbBrand[] = [];
      if (allBrands.status === 'fulfilled') {
        brandData = allBrands.value;
      }

      setMainCategories(Array.isArray(mainData) ? mainData : []);
      setBrands(Array.isArray(brandData) ? brandData : []);
    } catch (err) {
      console.error("Error fetching static data:", err);
    }
  };

  useEffect(() => {
    fetchStaticData();
  }, []);

  // 2. Main Fetch function with debounce support logic is handled by the useEffect dependencies
  const fetchProducts = async () => {
    setLoading(true);
    try {
      // Build Params
      const params: any = {
        PageNumber: currentPage,
        PageSize: itemsPerPage,
        SortBy: sortBy
      };

      if (searchQuery) params.Name = searchQuery;
      if (skuQuery) params.SKU = skuQuery;
      if (mainCatFilter !== 'all') params.MainCategoryId = mainCatFilter;
      if (subCatFilter !== 'all') params.SubCategoryId = subCatFilter;
      if (brandFilter !== 'all') params.BrandId = brandFilter;

      if (statusFilter === 'active') params.IsActive = true;
      else if (statusFilter === 'inactive') params.IsActive = false;

      if (minPrice !== '') params.MinPrice = minPrice;
      if (maxPrice !== '') params.MaxPrice = maxPrice;
      if (startDate) params.StartDate = startDate;
      if (endDate) params.EndDate = endDate;
      if (stockStatus !== 'all') params.StockStatus = stockStatus;

      // ============================================
      // 🔗 API Execution
      // ============================================

      const responseData = await ProductApi.getProducts(params);

      // Handle potential PascalCase or camelCase from backend
      const data = responseData?.data || (responseData as any)?.Data || [];
      const total = responseData?.totalCount ?? (responseData as any)?.TotalCount ?? 0;

      setProducts(data as any);
      setTotalCount(total);

      setError(null);
    } catch (err: any) {
      console.error("Error fetching products:", err);
      setError("فشل في تحميل المنتجات. يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  };

  // 1. Reset page to 1 when any filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    skuQuery,
    mainCatFilter,
    subCatFilter,
    brandFilter,
    statusFilter,
    minPrice,
    maxPrice,
    startDate,
    endDate,
    stockStatus,
    sortBy
  ]);

  // 2. Trigger fetch on page change or filter change
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchProducts();
    },); // 400ms debounce

    return () => clearTimeout(handler);
  }, [
    currentPage,
    itemsPerPage,
    sortBy,
    searchQuery,
    skuQuery,
    mainCatFilter,
    subCatFilter,
    brandFilter,
    statusFilter,
    minPrice,
    maxPrice,
    startDate,
    endDate,
    stockStatus
  ]);

  // Fetch SubCategories when MainCategory changes
  useEffect(() => {
    setSubCatFilter('all'); // Reset sub-category anytime main-category changes
    if (mainCatFilter !== 'all' && typeof mainCatFilter === 'number') {
      const fetchSubCategories = async () => {
        try {
          const data = await LookupApi.getSubCategoriesLookup(mainCatFilter);
          setSubCategories(data);
        } catch (err) {
          console.error("Error fetching subcategories:", err);
        }
      };
      fetchSubCategories();
    } else {
      setSubCategories([]);
    }
  }, [mainCatFilter]);

  // Fetch Brands when SubCategory changes
  useEffect(() => {
    setBrandFilter('all'); // Reset brand anytime sub-category changes
    if (subCatFilter !== 'all' && typeof subCatFilter === 'number') {
      const fetchBrands = async () => {
        try {
          const data = await LookupApi.getBrandsLookup(subCatFilter);
          setBrands(data as any);
        } catch (err) {
          console.error("Error fetching brands:", err);
        }
      };
      fetchBrands();
    }
  }, [subCatFilter]);

  const clearFilters = () => {
    setSearchQuery("");
    setSkuQuery("");
    setMainCatFilter("all");
    setSubCatFilter("all");
    setBrandFilter("all");
    setStatusFilter("all");
    setMinPrice("");
    setMaxPrice("");
    setStartDate("");
    setEndDate("");
    setStockStatus("all");
    setSortBy("newest");
    setCurrentPage(1);
  };

  // No longer needed: Advanced Deep Filtering Logic and Sorting Logic
  // since it's handled by the backend.

  // Simple pagination logic for the table based on backend response
  const paginatedProducts = products;
  const totalPages = itemsPerPage > 0 ? Math.ceil(totalCount / itemsPerPage) : 1;

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const deleteProduct = async (id: number) => {
    const result = await Swal.fire({
      title: "هل أنت متأكد من حذف هذا المنتج؟",
      text: "لن تتمكن من التراجع عن هذا الإجراء!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "نعم، احذف!",
      cancelButtonText: "إلغاء",
    });

    if (result.isConfirmed) {
      try {
        const responseData = await ProductApi.deleteProduct(id);
        setProducts(products.filter(p => p.id !== id));
        Swal.fire("تم الحذف!", responseData?.message || "تم حذف المنتج بنجاح.", "success");
      } catch (err: any) {
        console.error("Error deleting product:", err);
        const errorMessage = err.response?.data?.message || err.response?.data || "فشل في حذف المنتج. يرجى المحاولة مرة أخرى.";
        Swal.fire("خطأ!", errorMessage, "error");
      }
    }
  };

  return (
    <div className="container-fluid py-4">
      <style>{`
        .custom-back-btn {
          height: 38px;
          padding: 0 16px;
          background: #f8fafc;
          border: 1.5px solid #e2e8f0;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #64748b;
          transition: all 0.2s ease;
          cursor: pointer;
          outline: none;
        }
        .custom-back-btn:hover {
          background: #f1f5f9;
          border-color: #cbd5e1;
          color: #334155;
          transform: translateX(3px);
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

        /* Action Buttons Styling */
        .btn-action {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          background: #f1f5f9;
        }

        .btn-action.edit {
          color: #8b5cf6;
          background: #f5f3ff;
        }

        .btn-action.edit:hover {
          background: #8b5cf6;
          color: white;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.2);
        }

        .btn-action.delete {
          color: #ef4444;
          background: #fef2f2;
        }

        .btn-action.delete:hover {
          background: #ef4444;
          color: white;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
        }

        .table-row-hover:hover {
          background-color: #f8fafc !important;
        }
      `}</style>
      <div className="row mb-3">
        <div className="col-12 d-flex align-items-center justify-content-between">
          <div>
            <h5 className="mb-0 font-weight-bolder text-dark">إدارة المنتجات</h5>
            <p className="text-xs text-secondary mb-0">قائمة كافة الأصناف المتاحة في المتجر</p>
          </div>
          <button
            className="custom-back-btn"
            onClick={() => navigate("/products-management")}
            title="العودة"
          >
            <ArrowLeft size={18} />
            <span className="font-weight-bold text-sm">العودة</span>
          </button>
        </div>
      </div>
      <div className="row">
        <div className="col-12">
          <div className="card categories-card"> {/* Using same card class for consistency */}

            {/* Header */}
            <div className="card-header-professional p-3 d-flex justify-content-between align-items-center flex-wrap" style={{ background: 'linear-gradient(87deg, #e91e63 0%, #f06292 100%)', borderRadius: '15px 15px 0 0' }}>
              <div className="d-flex align-items-center gap-3">
                <i className="fa fa-boxes-stacked text-white fa-2x"></i>
                <div>
                  <h4 className="mb-0 text-white font-weight-bolder">قائمة المنتجات</h4>
                  <p className="text-white opacity-8 text-xs mb-0">إدارة ومراقبة كافة المخزون والمنتجات المتاحة</p>
                </div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <div className="bg-white p-2 px-3 rounded-pill d-flex align-items-center gap-2 shadow-sm me-2">
                  <span className="text-xs text-secondary font-weight-bold">إجمالي النتائج:</span>
                  <span className="text-sm font-weight-bolder text-primary">{totalCount}</span>
                </div>
                <button className="btn btn-outline-white btn-sm mb-0 rounded-pill" onClick={clearFilters}>
                  <i className="fa fa-sync-alt ms-1"></i> إعادة تعيين
                </button>
                <Link to="/products/add" className="btn btn-white btn-sm mb-0 rounded-pill shadow-sm">
                  <i className="fa fa-plus ms-1"></i> إضافة منتج
                </Link>
              </div>
            </div>

            {/* Active Filters Display */}
            {(statusFilter !== 'all' || stockStatus !== 'all' || mainCatFilter !== 'all' || brandFilter !== 'all' || searchQuery || skuQuery || startDate || endDate || minPrice !== '' || maxPrice !== '' || sortBy !== 'newest' || itemsPerPage !== 10) && (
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

                {skuQuery && (
                  <div className="filter-chip">
                    <span>SKU: {skuQuery}</span>
                    <i className="fa fa-times-circle filter-chip-remove" onClick={() => setSkuQuery("")}></i>
                  </div>
                )}

                {statusFilter !== 'all' && (
                  <div className="filter-chip" style={{ background: '#ecfdf5', color: '#047857', borderColor: '#d1fae5' }}>
                    <span>الحالة: {statusFilter === 'active' ? 'نشط' : 'غير نشط'}</span>
                    <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#6ee7b7' }} onClick={() => setStatusFilter('all')}></i>
                  </div>
                )}

                {stockStatus !== 'all' && (
                  <div className="filter-chip" style={{ background: '#fffbeb', color: '#b45309', borderColor: '#fef3c7' }}>
                    <span>المخزن: {stockStatus === 'low' ? 'نواقص' : stockStatus === 'out' ? 'نفد' : 'متوفر'}</span>
                    <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#fcd34d' }} onClick={() => setStockStatus('all')}></i>
                  </div>
                )}

                {mainCatFilter !== 'all' && (
                  <div className="filter-chip" style={{ background: '#f5f3ff', color: '#6d28d9', borderColor: '#ede9fe' }}>
                    <span>القسم: {
                      (() => {
                        const cat = mainCategories.find(c => Number(c.id) === Number(mainCatFilter));
                        return cat ? (cat.nameAR || cat.nameEN || cat.name || cat.nameAr) : 'محدد';
                      })()
                    }</span>
                    <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#c4b5fd' }} onClick={() => setMainCatFilter('all')}></i>
                  </div>
                )}

                {subCatFilter !== 'all' && (
                  <div className="filter-chip" style={{ background: '#f5f3ff', color: '#8b5cf6', borderColor: '#ede9fe', borderStyle: 'dashed' }}>
                    <span>الفرعي: {
                      (() => {
                        const sub = subCategories.find(s => Number(s.id) === Number(subCatFilter));
                        return sub ? (sub.nameAR || sub.nameEN || sub.name || sub.nameAr) : 'محدد';
                      })()
                    }</span>
                    <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#a78bfa' }} onClick={() => setSubCatFilter('all')}></i>
                  </div>
                )}

                {brandFilter !== 'all' && (
                  <div className="filter-chip" style={{ background: '#fff1f2', color: '#be123c', borderColor: '#ffe4e6' }}>
                    <span>البراند: {
                      (() => {
                        const b = brands.find(brand => Number(brand.id) === Number(brandFilter));
                        return b ? (b.nameAR || b.nameEN || b.name || b.nameAr) : 'محدد';
                      })()
                    }</span>
                    <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#fda4af' }} onClick={() => setBrandFilter('all')}></i>
                  </div>
                )}

                {(startDate || endDate) && (
                  <div className="filter-chip" style={{ background: '#f0f9ff', color: '#0369a1', borderColor: '#e0f2fe' }}>
                    <span>التاريخ: {startDate || '...'} إلى {endDate || '...'}</span>
                    <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#7dd3fc' }} onClick={() => { setStartDate(''); setEndDate(''); }}></i>
                  </div>
                )}

                {(minPrice !== '' || maxPrice !== '') && (
                  <div className="filter-chip" style={{ background: '#fdf4ff', color: '#a21caf', borderColor: '#fae8ff' }}>
                    <span>السعر: {minPrice || 0} - {maxPrice || '∞'}</span>
                    <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#f0abfc' }} onClick={() => { setMinPrice(''); setMaxPrice(''); }}></i>
                  </div>
                )}

                {sortBy !== 'newest' && (
                  <div className="filter-chip" style={{ background: '#f8fafc', color: '#475569', borderColor: '#e2e8f0' }}>
                    <span>الترتيب: {sortBy === 'oldest' ? 'الأقدم' : sortBy === 'priceHigh' ? 'الأغلى' : 'الأقل سعراً'}</span>
                    <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#94a3b8' }} onClick={() => setSortBy('newest')}></i>
                  </div>
                )}

                {itemsPerPage !== 10 && (
                  <div className="filter-chip" style={{ background: '#f1f5f9', color: '#64748b', borderColor: '#e2e8f0' }}>
                    <span>العرض: {itemsPerPage} صف</span>
                    <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#cbd5e1' }} onClick={() => setItemsPerPage(10)}></i>
                  </div>
                )}

                <button className="btn btn-link text-danger text-xxs mb-0 p-0 ms-auto font-weight-bold text-decoration-none" onClick={clearFilters}>
                  إعادة تعيين الكل
                </button>
              </div>
            )}

            {/* Filters Section */}
            <div className="card-body p-4 border-bottom bg-light-soft">
              <div className="row g-3">

                {/* Row 1: Basic Search & Status */}
                <div className="col-lg-4 col-md-6">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">اسم المنتج</label>
                    <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                      <input
                        type="text"
                        className="form-control border-0 bg-transparent ps-2 py-2 text-sm"
                        placeholder="ابحث بالاسم..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="col-lg-4 col-md-6">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">رقم الـ SKU</label>
                    <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                      <input
                        type="text"
                        className="form-control border-0 bg-transparent ps-2 py-2 text-sm"
                        placeholder="ابحث بالـ SKU..."
                        value={skuQuery}
                        onChange={(e) => setSkuQuery(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="col-lg-2 col-md-3 col-sm-6">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">الحالة</label>
                    <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                      <select
                        className="form-control border-0 bg-transparent ps-2 py-2 text-sm text-dark font-weight-bold"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as any)}
                      >
                        <option value="all">كل الحالات</option>
                        <option value="active">نشط</option>
                        <option value="inactive">غير نشط</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="col-lg-2 col-md-3 col-sm-6">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">المخزن</label>
                    <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                      <select
                        className="form-control border-0 bg-transparent ps-2 py-2 text-sm text-dark font-weight-bold"
                        value={stockStatus}
                        onChange={(e) => setStockStatus(e.target.value as any)}
                      >
                        <option value="all" className="text-gray-700">🌐 الكل</option>
                        <option value="available" className="text-green-600 font-semibold">🟢 متوفر (جاهز للبيع)</option>
                        <option value="low" className="text-orange-500 font-semibold">🟠 تنبيه نقص (أقل من 5)</option>
                        <option value="out" className="text-red-600 font-semibold">🔴 نفد المخزون (خارج الخدمة)</option>                      </select>
                    </div>
                  </div>
                </div>

                {/* Row 2: Categories & Brands */}
                <div className="col-lg-4 col-md-4">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">التصنيف الرئيسي</label>
                    <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                      <select
                        className="form-control border-0 bg-transparent ps-2 py-2 text-sm text-dark font-weight-bold"
                        value={mainCatFilter}
                        onChange={(e) => setMainCatFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                      >
                        <option value="all">كل الأقسام</option>
                        {mainCategories.map((cat) => (
                          <option key={cat.id} value={cat.id} className="text-dark">
                            {cat.nameAR || cat.nameEN || (cat as any).name || (cat as any).nameAr}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="col-lg-4 col-md-4">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">التصنيف الفرعي</label>
                    <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                      <select
                        className="form-control border-0 bg-transparent ps-2 py-2 text-sm text-dark font-weight-bold"
                        value={subCatFilter}
                        onChange={(e) => setSubCatFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                        disabled={mainCatFilter === 'all'}
                      >
                        <option value="all">كل الفرعي</option>
                        {subCategories.map((cat) => (
                          <option key={cat.id} value={cat.id} className="text-dark">
                            {cat.nameAR || cat.nameEN || (cat as any).name || (cat as any).nameAr}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="col-lg-4 col-md-4">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">البراند</label>
                    <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                      <select
                        className="form-control border-0 bg-transparent ps-2 py-2 text-sm text-dark font-weight-bold"
                        value={brandFilter}
                        onChange={(e) => setBrandFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                      >
                        <option value="all">كل البراندات</option>
                        {brands.map((b) => (
                          <option key={b.id} value={b.id} className="text-dark">
                            {b.nameAR || b.nameEN || (b as any).name || (b as any).nameAr}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Row 3: Advanced Ranges & Sorting */}
                <div className="col-lg-4 col-md-6">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">تاريخ الإضافة</label>
                    <div className="d-flex gap-2 align-items-center">
                      <div className="input-group input-group-outline bg-white border rounded-3">
                        <input type="date" className="form-control border-0 py-1 text-center" value={startDate} onChange={(e) => setStartDate(e.target.value)} title="من تاريخ" style={{ fontSize: '11px' }} />
                      </div>
                      <span className="text-secondary opacity-5">-</span>
                      <div className="input-group input-group-outline bg-white border rounded-3">
                        <input type="date" className="form-control border-0 py-1 text-center" value={endDate} onChange={(e) => setEndDate(e.target.value)} title="إلى تاريخ" style={{ fontSize: '11px' }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-lg-4 col-md-6">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">نطاق السعر</label>
                    <div className="d-flex gap-2 align-items-center">
                      <div className="input-group input-group-outline bg-white border rounded-3">
                        <input type="number" className="form-control border-0 py-1 text-center" placeholder="أقل" value={minPrice} onChange={(e) => setMinPrice(e.target.value === '' ? '' : Number(e.target.value))} style={{ fontSize: '12px' }} />
                      </div>
                      <span className="text-secondary opacity-5">-</span>
                      <div className="input-group input-group-outline bg-white border rounded-3">
                        <input type="number" className="form-control border-0 py-1 text-center" placeholder="أعلى" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))} style={{ fontSize: '12px' }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-lg-2 col-md-6">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">الترتيب</label>
                    <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                      <select
                        className="form-control border-0 bg-transparent ps-2 py-2 text-sm text-dark font-weight-bold"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                      >
                        <option value="newest">الأحدث أولاً</option>
                        <option value="oldest">الأقدم أولاً</option>
                        <option value="priceHigh">الأغلى سعراً</option>
                        <option value="priceLow">الأقل سعراً</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="col-lg-2 col-md-6">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">عرض الصفحة</label>
                    <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                      <select
                        className="form-control border-0 bg-transparent ps-2 py-2 text-sm text-dark font-weight-bold"
                        value={itemsPerPage}
                        onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                      >
                        <option value={3}>3 صف</option>
                        <option value={5}>5 صف</option>
                        <option value={10}>10 صف</option>
                        <option value={20}>20 صف</option>
                        <option value={50}>50 صف</option>
                      </select>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <div className="card-body px-0 pt-0 pb-2">
              <div className="table-responsive p-0">
                {loading ? (
                  <ChipLoader visible={loading} pageName="المنتجات" />
                ) : error ? (

                  <div className="text-center py-5">
                    <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                    <h6 className="text-secondary">{error}</h6>
                    <button className="btn btn-primary btn-sm mt-3" onClick={fetchProducts}>حاول مرة أخرى</button>
                  </div>
                ) : (
                  <table className="table align-items-center mb-0 categories-table">
                    <thead>
                      <tr>
                        <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">المنتج</th>
                        <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2">التصنيف</th>
                        <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2">السعر</th>
                        <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">المخزون الإجمالي</th>
                        <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">الحالة</th>
                        <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 text-center pe-4">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedProducts.length > 0 ? (
                        paginatedProducts.map((product) => {
                          const imageUrl = product.mainImageUrl
                            ? (product.mainImageUrl.startsWith('http') ? product.mainImageUrl : `${BASE_URL}/${product.mainImageUrl}`)
                            : "https://via.placeholder.com/150?text=No+Image";

                          return (
                            <tr key={product.id} className="table-row-hover">
                              <td className="ps-4">
                                <div className="d-flex px-2 py-1 align-items-center">
                                  <img src={imageUrl} className="avatar avatar-sm me-1 mx-3 border-radius-lg" style={{ objectFit: 'cover' }} alt={product.nameAR} />
                                  <div className="d-flex flex-column">
                                    <h6 className="mb-0 text-sm font-weight-bold">{product.nameAR}</h6>
                                    <p className="text-xxs text-secondary mb-0">{product.nameEN || 'No English Name'}</p>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <span className="badge bg-gradient-light text-dark text-xxs mb-1 d-block" style={{ textTransform: 'none' }}>{product.categoryPath}</span>
                                <span className="badge bg-gradient-info text-xxs">{product.brandName}</span>
                              </td>
                              <td>
                                <span className="text-sm font-weight-bold text-dark">{product.price} ج.م</span>
                              </td>
                              <td className="align-middle text-center text-sm">
                                <span className={`badge badge-sm ${product.totalStock >= 5 ? 'bg-gradient-success' : product.totalStock > 0 ? 'bg-gradient-warning' : 'bg-gradient-danger'}`}>
                                  {product.totalStock}
                                </span>
                              </td>
                              <td className="align-middle text-center">
                                <span className={`badge badge-sm ${product.isActive ? 'bg-gradient-success' : 'bg-gradient-secondary'}`}>
                                  {product.isActive ? 'نشط' : 'غير نشط'}
                                </span>
                              </td>
                              <td className="align-middle">
                                <div className="d-flex justify-content-center align-items-center gap-2">
                                  <button
                                    className="btn-action edit"
                                    onClick={() => navigate(`/products/edit/${product.id}`)}
                                    title="تعديل المنتج"
                                  >
                                    <Edit2 size={16} strokeWidth={2.5} />
                                  </button>
                                  <button
                                    className="btn-action delete"
                                    onClick={() => deleteProduct(product.id)}
                                    title="حذف المنتج"
                                  >
                                    <Trash2 size={16} strokeWidth={2.5} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={6} className="text-center py-5">
                            <div className="empty-state">
                              <i className="fa fa-search-minus fa-3x text-secondary mb-3"></i>
                              <h6 className="text-secondary">لا توجد نتائج مطابقة لبحثك</h6>
                              <button className="btn btn-outline-primary btn-sm mt-2" onClick={clearFilters}>إعادة تعيين الفلاتر</button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody >
                  </table >
                )}
              </div >

              {/* Pagination */}
              {
                totalPages > 1 && (
                  <div className="d-flex justify-content-between align-items-center px-3 py-3 border-top">
                    <div className="text-sm text-secondary">
                      عرض {(currentPage - 1) * itemsPerPage + 1} إلى {Math.min(currentPage * itemsPerPage, totalCount)} من{' '}
                      {totalCount}
                    </div>
                    <nav>
                      <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                          <button
                            className="page-link"
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                          >
                            <i className="fa fa-chevron-right"></i>
                          </button>
                        </li>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                            <button className="page-link" onClick={() => handlePageChange(page)}>
                              {page}
                            </button>
                          </li>
                        ))}
                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                          <button
                            className="page-link"
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                          >
                            <i className="fa fa-chevron-left"></i>
                          </button>
                        </li>
                      </ul>
                    </nav>
                  </div>
                )
              }

            </div >
          </div >
        </div >
      </div >
    </div >
  );
}
