import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import * as CategoryApi from '../api/CategoryApi';
import Swal from "sweetalert2";
import IconPicker from '../components/IconPicker';
import MainCategoryIconPicker from '../components/MainCategoryIconPicker';
import { Edit2, Trash2, List, ArrowLeft } from 'lucide-react';
import ChipLoader from "../components/ChipLoader";


// ============================================
// الواجهات (Interfaces)
// ============================================
interface SubCategory {
  id?: number
  name: string
  icon?: string
  isActive?: boolean
}

interface Category {
  id: number
  name: string
  icon?: string // أيقونة الفئة
  isActive: boolean
  // 💡 التحسين: وضع علامة "?" للإشارة إلى أن subCategories قد تأتي null أو undefined من السيرفر، 
  // رغم أن الكود يضمن أنها مصفوفة فارغة، هذا يزيد من سلامة Typescript.
  subCategories: SubCategory[]
}

// ============================================
// مخطط التحقق من البيانات (Validation Schema) w/ Zod
// ============================================
const categorySchema = z.object({
  name: z.string()
    .min(1, 'اسم الفئة مطلوب')
    .min(2, 'يجب أن يكون الاسم حرفين على الأقل'),
  icon: z.string().optional(), // أيقونة الفئة (اختيارية)
  isActive: z.boolean(),
  subCategories: z.array(
    z.object({
      name: z.string()
        .min(1, 'اسم الفئة الفرعية مطلوب')
        .min(2, 'يجب أن يكون الاسم حرفين على الأقل').max(10, "ldktua"),
      icon: z.string().optional(), // أيقونة الفئة الفرعية (اختيارية)
      isActive: z.boolean()
    })
  ).min(1, 'يجب إضافة فئة فرعية واحدة على الأقل.')
});

type CategoryFormValues = z.infer<typeof categorySchema>;

// ============================================
// المكون الرئيسي
// ============================================
export default function CategoriesPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  // ============================================
  // الحالات (States)
  // ============================================
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [showModal, setShowModal] = useState(false)
  const [selectedIcon, setSelectedIcon] = useState<string>('') // أيقونة الفئة الرئيسية
  const [subCategoryIcons, setSubCategoryIcons] = useState<Record<number, string>>({}) // أيقونات الفئات الفرعية

  // حالات الفلترة والبحث
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)
  const [totalCount, setTotalCount] = useState(0)

  // ============================================
  // React Hook Form Configuration
  // ============================================
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      isActive: true,
      subCategories: [{ name: '', isActive: true }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "subCategories"
  });

  // ============================================
  // وظائف التعامل مع الـ Modal
  // ============================================
  const openModal = () => {
    reset({
      name: '',
      icon: '',
      isActive: true,
      subCategories: [{ name: '', icon: '', isActive: true }]
    });
    setSelectedIcon('');
    setSubCategoryIcons({});
    setShowModal(true)
  }
  const closeModal = () => setShowModal(false)

  // ============================================
  // 🔗 API: جلب البيانات (GET)
  // ============================================
  const fetchCategories = async (search = searchQuery, status = statusFilter, page = currentPage, pageSize = itemsPerPage) => {
    setIsLoading(true);
    setError(null);

    try {
      const params: CategoryApi.VmMainCategoryParams = {
        pageNumber: page,
        pageSize: pageSize,
        search: search || undefined,
        isActive: status === 'active' ? true : status === 'inactive' ? false : undefined
      };

      const result = await CategoryApi.getMainCategories(params);

      // handle PagedResult { data: [...], totalCount: X }
      const rawData = result?.data || result?.Data || [];
      const total = result?.totalCount ?? result?.TotalCount ?? (Array.isArray(rawData) ? rawData.length : 0);

      const normalizedItems: Category[] = Array.isArray(rawData) ? rawData.map((cat: any) => ({
        id: cat.id ?? cat.Id ?? cat.ID,
        name: cat.name ?? cat.Name,
        icon: cat.icon ?? cat.Icon,
        isActive: cat.isActive ?? cat.IsActive,
        subCategories: ((cat.subCategories ?? cat.SubCategories) || []).map((sub: any) => ({
          name: sub.name ?? sub.Name,
          icon: sub.icon ?? sub.Icon,
          isActive: sub.isActive ?? sub.IsActive
        }))
      })) : [];

      setCategories(normalizedItems);
      setTotalCount(total);
    } catch (error) {
      console.error('خطأ في جلب البيانات:', error);
      setError("تعذر تحميل قائمة الفئات، تأكد من الاتصال بالسيرفر");
      setCategories([]);
      setTotalCount(0);
    } finally {
      setIsLoading(false);
    }
  };

  // 1. إعادة تعيين الصفحة عند تغيير الفلاتر أو البحث
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, itemsPerPage]);

  // 2. تفعيل جلب البيانات مع debounce عند تغيير أي من عوامل البحث أو الصفحة
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCategories(searchQuery, statusFilter, currentPage, itemsPerPage);
    },);

    return () => clearTimeout(timer);
  }, [searchQuery, statusFilter, currentPage, itemsPerPage]);

  // 3. إعادة جلب البيانات تلقائياً عند العودة من صفحة التعديل
  useEffect(() => {
    const handleFocus = () => {
      fetchCategories(searchQuery, statusFilter, currentPage, itemsPerPage);
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [searchQuery, statusFilter, currentPage, itemsPerPage]);

  // Initial setup and check for parameters
  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      openModal();
      searchParams.delete('action');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams]);

  // ============================================
  // 🔗 API: حفظ الفئة الجديدة (POST)
  // ============================================
  const onSubmit = async (values: CategoryFormValues) => {
    try {
      // حمولة الإرسال (سليمة)
      const newCategoryPayload = {
        ID: 0,
        Name: values.name,
        Icon: selectedIcon || "",
        IsActive: values.isActive,
        SubCategories: values.subCategories.map((sub, idx) => ({
          ID: 0,
          Name: sub.name,
          Icon: subCategoryIcons[idx] || "",
          IsActive: sub.isActive,
        })),
      };

      // 📌 POST Request
      const response = await CategoryApi.saveMainCategory(newCategoryPayload);

      // 💡💡💡 هذا هو التعديل الأساسي والآمن 💡💡💡
      const newCategoryFromApi = response.data;

      // نبني كائن الفئة الجديدة بالاعتماد على البيانات الكاملة (values) 
      // ونسحب الـ ID فقط من الـ API لضمان الاكتمال.
      const safeNewCategory: Category = {
        // نأخذ الـ ID من السيرفر (وهو الجزء الوحيد الذي نحتاجه من الاستجابة فعلياً)
        id: newCategoryFromApi.id,

        // نستخدم اسم الفئة من قيم النموذج (وهو مضمون الاكتمال)
        name: values.name,

        // نضيف أيقونة الفئة الرئيسية
        icon: selectedIcon || undefined,

        // نستخدم حالة التفعيل من قيم النموذج
        isActive: values.isActive,

        // نستخدم مصفوفة الفئات الفرعية من قيم النموذج مع أيقوناتها
        subCategories: values.subCategories.map((sub, idx) => ({
          ...sub,
          icon: subCategoryIcons[idx] || undefined, // إضافة أيقونة الفئة الفرعية
          id: (newCategoryFromApi.subCategories && newCategoryFromApi.subCategories[idx]?.id) || Date.now() + idx
        })),
      };

      // إضافة الفئة الجديدة في أول القائمة فوراً بدون ريفريش
      setCategories((prev) => [safeNewCategory, ...prev]);
      setTotalCount((prev) => prev + 1);

      Swal.fire({
        title: "تم الحفظ بنجاح",
        text: "تم إضافة الفئة الجديدة إلى قاعدة البيانات.",
        icon: "success",
        confirmButtonText: "حسناً",
      });

      reset();
      closeModal();

    } catch (error: any) {
      console.error("خطأ في حفظ الفئة:", error);
      Swal.fire({
        title: "خطأ!",
        text: error?.response?.data?.message || "حدث خطأ أثناء حفظ الفئة",
        icon: "error",
        confirmButtonText: "موافق",
      });
    }
  };

  // ============================================
  // 🔗 API: حذف فئة (DELETE)
  // ============================================
  const handleDelete = async (id: number) => {

    // تأكيد الحذف
    const result = await Swal.fire({
      title: 'هل أنت متأكد؟',
      text: "لن تتمكن من استرجاع هذه الفئة مرة أخرى!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33', // تغيير ترتيب الألوان للملاءمة
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'نعم، احذفها!',
      cancelButtonText: 'إلغاء'
    });

    if (result.isConfirmed) {
      try {
        // 📌 DELETE Request
        await CategoryApi.deleteMainCategory(id);

        // حذف العنصر من الواجهة (State)
        setCategories((prev) => prev.filter((c) => c.id !== id));

        Swal.fire(
          'تم الحذف!',
          'تم حذف الفئة بنجاح.',
          'success'
        );
      } catch (error: any) {
        console.error('خطأ في حذف الفئة:', error);
        Swal.fire({
          title: "خطأ!",
          text: error?.response?.data?.message || "حدث خطأ أثناء محاولة الحذف",
          icon: "error",
          confirmButtonText: "موافق",
        });
      }
    }
  }

  // ============================================
  // الفلترة والبحث (Optimized with useMemo)
  // ============================================

  // وظائف لتصفير البحث والفلترة
  const resetTableState = () => {
    setSearchQuery(''); // مسح أي بحث نشط
    setStatusFilter('all'); // إعادة الفلتر إلى "الكل"
    setCurrentPage(1); // العودة إلى الصفحة الأولى
  }
  // ============================================
  // الفلترة والبحث (المصححة والآمنة)
  // ============================================
  // ============================================
  // تقسيم الصفحات (Pagination)
  // ============================================
  const totalPages = Math.ceil(totalCount / itemsPerPage)
  const paginatedCategories = categories

  const handlePageChange = (page: number) => {
    // التأكد من أن رقم الصفحة ضمن النطاق
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  const handleFilterChange = (setter: Function, value: any) => {
    setter(value)
    setCurrentPage(1) // إعادة تعيين الصفحة عند تغيير الفلتر/البحث/العدد
  }

  // ============================================
  // العرض (Render)
  // ============================================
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
          background: #f8fafc;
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
          background: #f8fafc;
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

        .sub-category-badge {
          font-size: 0.7rem;
          padding: 0.4rem 0.6rem;
          border-radius: 8px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          color: #475569;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 4px;
        }
      `}</style>
      <div className="col-12 d-flex align-items-center justify-content-between mb-4">
        <div>
          <h5 className="mb-0 font-weight-bolder text-dark">إدارة الأقسام</h5>
          <p className="text-xs text-secondary mb-0">تحكم في القسم الرئيسي والفئات التابعة له</p>
        </div>
        <button
          className="custom-back-btn"
          onClick={() => navigate("/categories-management")}
          title="العودة"
        >
          <ArrowLeft size={18} />
          <span className="font-weight-bold text-sm">العودة</span>
        </button>
      </div>
      <div className="row">
        <div className="col-12">
          <div className="card categories-card">

            {/* Header */}
            <div className="card-header-professional p-3 d-flex justify-content-between align-items-center flex-wrap" style={{ background: 'linear-gradient(87deg, #e91e63 0%, #f06292 100%)', borderRadius: '15px 15px 0 0' }}>
              <div className="d-flex align-items-center gap-3">
                <i className="fa fa-layer-group text-white fa-2x"></i>
                <div>
                  <h4 className="mb-0 text-white font-weight-bolder">قائمة الفئات</h4>
                  <p className="text-white opacity-8 text-xs mb-0">إدارة الفئات الرئيسية وفئاتها الفرعية والتحكم في ظهورها</p>
                </div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <div className="bg-white p-2 px-3 rounded-pill d-flex align-items-center gap-2 shadow-sm me-2">
                  <span className="text-xs text-secondary font-weight-bold">إجمالي النتائج:</span>
                  <span className="text-sm font-weight-bolder text-primary">{totalCount}</span>
                </div>
                <button className="btn btn-outline-white btn-sm mb-0 rounded-pill" onClick={resetTableState}>
                  <i className="fa fa-sync-alt ms-1"></i> إعادة تعيين
                </button>
                <button className="btn btn-white btn-sm mb-0 rounded-pill shadow-sm" onClick={openModal}>
                  <i className="fa fa-plus ms-1"></i> إضافة فئة جديدة
                </button>
              </div>
            </div>

            {/* Active Filters Display */}
            {(statusFilter !== 'all' || searchQuery) && (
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

                {statusFilter !== 'all' && (
                  <div className="filter-chip" style={{ background: '#ecfdf5', color: '#047857', borderColor: '#d1fae5' }}>
                    <span>الحالة: {statusFilter === 'active' ? 'نشط' : 'غير نشط'}</span>
                    <i className="fa fa-times-circle filter-chip-remove" style={{ color: '#6ee7b7' }} onClick={() => setStatusFilter('all')}></i>
                  </div>
                )}

                <button className="btn btn-link text-danger text-xxs mb-0 p-0 ms-auto font-weight-bold text-decoration-none" onClick={resetTableState}>
                  إعادة تعيين الكل
                </button>
              </div>
            )}

            {/* Filters Section (Matching Brand Page Style) */}
            <div className="card-body p-4 border-bottom bg-light-soft">
              <div className="row g-3">
                <div className="col-lg-4 col-md-4">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">اسم الفئة / الوصف</label>
                    <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                      <input
                        type="text"
                        className="form-control border-0 bg-transparent ps-2 py-2 text-sm"
                        placeholder="ابحث بالاسم أو الوصف..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="col-lg-4 col-md-4">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">الحالة</label>
                    <select
                      className="form-select form-select-sm border border-radius-md py-2"
                      value={statusFilter}
                      onChange={(e) => handleFilterChange(setStatusFilter, e.target.value as 'all' | 'active' | 'inactive')}
                    >
                      <option value="all">كل الحالات</option>
                      <option value="active">مفعل فقط</option>
                      <option value="inactive">غير مفعل فقط</option>
                    </select>
                  </div>
                </div>

                <div className="col-lg-4 col-md-4">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2 ps-1">عرض الصفحة</label>
                    <select
                      className="form-select form-select-sm border border-radius-md py-2"
                      value={itemsPerPage}
                      onChange={(e) => handleFilterChange(setItemsPerPage, Number(e.target.value))}
                    >
                      <option value={5}>5 عناصر</option>
                      <option value={10}>10 صفوف</option>
                      <option value={20}>20 صف</option>
                      <option value={50}>50 صف</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Table Section */}
            <div className="card-body px-0 pt-0 pb-2">
              <div className="table-responsive p-0">
                {isLoading ? (
                  <ChipLoader visible={isLoading} pageName="الأقسام" />
                ) : error ? (
                  <div className="text-center py-3">
                    <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                    <h6 className="text-secondary">{error}</h6>
                    <button
                      className="btn btn-primary btn-sm mt-3"
                      onClick={() => fetchCategories(searchQuery, statusFilter, currentPage, itemsPerPage)}
                    >
                      حاول مرة أخرى
                    </button>
                  </div>
                ) : (
                  <table className="table align-items-center mb-0 categories-table">
                    <thead>
                      <tr>
                        <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">الفئة</th>
                        <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2">الفئات الفرعية</th>
                        <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">الحالة</th>
                        <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 text-center pe-4">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedCategories.length > 0 ? (
                        paginatedCategories.map((cat) => (
                          <tr key={cat.id} className="table-row-hover">
                            <td className="ps-4">
                              <div className="d-flex px-2 py-1 align-items-center">
                                {cat.icon && (
                                  <div
                                    style={{
                                      fontSize: '2rem',
                                      marginLeft: '0.75rem',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      width: '45px',
                                      height: '45px',
                                      background: '#f8fafc',
                                      borderRadius: '12px',
                                      border: '1px solid #e2e8f0'
                                    }}
                                  >
                                    {cat.icon}
                                  </div>
                                )}
                                <div className="d-flex flex-column">
                                  <h6 className="mb-0 text-sm font-weight-bold">{cat.name}</h6>
                                  <p className="text-xxs text-secondary mb-0">{(cat.subCategories?.length || 0)} فئة فرعية</p>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div className="d-flex flex-wrap gap-2">
                                {(cat.subCategories || []).slice(0, 4).map((sub, idx) => (
                                  <div
                                    key={idx}
                                    className="sub-category-badge shadow-none"
                                  >
                                    {sub.icon ? (
                                      <span style={{ fontSize: '1.1rem' }}>{sub.icon}</span>
                                    ) : (
                                      <List size={14} className="text-secondary" />
                                    )}
                                    <span>{sub.name}</span>
                                  </div>
                                ))}
                                {cat.subCategories && cat.subCategories.length > 4 && (
                                  <div className="sub-category-badge border-dotted" style={{ borderStyle: 'dotted' }}>
                                    +{cat.subCategories.length - 4} أخرى
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="align-middle text-center text-sm">
                              <span className={`badge badge-sm bg-gradient-${cat.isActive ? 'success' : 'secondary'}`}>
                                {cat.isActive ? 'مفعل' : 'غير مفعل'}
                              </span>
                            </td>
                            <td className="align-middle">
                              <div className="d-flex justify-content-center align-items-center gap-2">
                                <Link
                                  to={`/categories/edit/${cat.id}`}
                                  className="btn-action edit"
                                  title="تعديل الفئة"
                                  style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                >
                                  <Edit2 size={16} strokeWidth={2.5} />
                                </Link>
                                <button
                                  className="btn-action delete"
                                  onClick={() => handleDelete(cat.id)}
                                  title="حذف الفئة"
                                >
                                  <Trash2 size={16} strokeWidth={2.5} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={4} className="text-center py-5">
                          <div className="empty-state py-4">
                            <i className="fa fa-folder-open fa-3x text-secondary mb-3 opacity-3"></i>
                            <h6 className="text-secondary">لا توجد نتائج مطابقة لبحثك</h6>
                            <button className="btn btn-outline-primary btn-sm mt-2" onClick={resetTableState}>إعادة تعيين الفلاتر</button>
                          </div>
                        </td></tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Pagination */}
              {!isLoading && totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center px-3 py-3 border-top">
                  <div className="text-sm text-secondary">
                    عرض {(currentPage - 1) * itemsPerPage + 1} إلى {Math.min(currentPage * itemsPerPage, totalCount)} من {totalCount}
                  </div>
                  <nav>
                    <ul className="pagination pagination-sm mb-0">
                      <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
                          <i className="fa fa-chevron-right"></i>
                        </button>
                      </li>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                          return (
                            <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                              <button className="page-link" onClick={() => handlePageChange(page)}>{page}</button>
                            </li>
                          )
                        } else if (page === currentPage - 2 || page === currentPage + 2) {
                          return <li key={page} className="page-item disabled"><span className="page-link">...</span></li>
                        }
                        return null
                      })}
                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>
                          <i className="fa fa-chevron-left"></i>
                        </button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {showModal && (
        <>
          <div className="modal-backdrop fade show" onClick={closeModal} style={{ zIndex: 1040 }}></div>
          <div className="modal fade show d-block" tabIndex={-1} role="dialog" aria-modal={true} style={{ zIndex: 1050 }}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div className="modal-content modal-content-professional">
                <div className="modal-header modal-header-professional">
                  <div className="d-flex align-items-center">
                    <div className="modal-icon-wrapper me-3"><i className="fa fa-folder-plus"></i></div>
                    <div>
                      <h5 className="modal-title mb-0">إضافة فئة جديدة</h5>
                      <p className="text-xs text-white mb-0" style={{ opacity: 0.9 }}>أضف فئة رئيسية مع فئاتها الفرعية</p>
                    </div>
                  </div>
                  <button type="button" className="btn-close-modal" onClick={closeModal} aria-label="إغلاق"><i className="fa fa-times"></i></button>
                </div>
                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="modal-body modal-body-professional">
                    <div className="form-section">
                      <div className="section-header"><i className="fa fa-tag me-2"></i><h6 className="mb-0">بيانات الفئة الرئيسية</h6></div>
                      <div className="section-content">
                        <div className="form-group mb-3">
                          <label className="form-label mb-2"><span className="text-danger">*</span> اسم الفئة</label>
                          <input type="text" className={`form-control ${errors.name ? 'is-invalid' : ''}`} placeholder="مثال: إلكترونيات" {...register('name')} />
                          {errors.name && <div className="invalid-feedback d-block mt-1">{errors.name?.message}</div>}
                        </div>
                        <div className="form-group mb-3">
                          <label className="form-label mb-2">أيقونة الفئة الرئيسية</label>
                          <MainCategoryIconPicker
                            selectedIcon={selectedIcon}
                            onSelectIcon={setSelectedIcon}
                          />
                        </div>
                        <div className="form-group">
                          <div className="form-check form-switch">
                            <input type="checkbox" className="form-check-input" id="main-category-active" {...register('isActive')} />
                            <label className="form-check-label" htmlFor="main-category-active">تفعيل الفئة</label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="form-section mt-4">
                      <div className="section-header d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center"><i className="fa fa-list me-2"></i><h6 className="mb-0">الفئات الفرعية</h6></div>
                        <span className="badge bg-gradient-primary">{fields.length}</span>
                      </div>
                      <div className="section-content">
                        <div id="subCategories-container">
                          {fields.map((field, index) => (
                            <div key={field.id} className="subcategory-item">
                              <div className="subcategory-header">
                                <span className="subcategory-number">{index + 1}</span>
                                <span className="subcategory-label">فئة فرعية</span>
                                {fields.length > 1 && <button type="button" className="btn-remove-subcategory" onClick={() => remove(index)}><i className="fa fa-trash"></i></button>}
                              </div>
                              <div className="input-icon-group position-relative mb-3">
                                <input type="text" className={`form-control subcategory-input ${errors.subCategories?.[index]?.name ? 'is-invalid' : ''}`} placeholder="أدخل اسم الفئة الفرعية" {...register(`subCategories.${index}.name`)} />
                              </div>
                              <div className="mb-3">
                                <label className="form-label text-xs mb-2">أيقونة الفئة الفرعية</label>
                                <IconPicker
                                  selectedIcon={subCategoryIcons[index] || ''}
                                  onSelectIcon={(icon) => {
                                    setSubCategoryIcons(prev => ({ ...prev, [index]: icon }));
                                  }}
                                />
                              </div>
                              <div className="form-check form-switch mt-2">
                                <input type="checkbox" className="form-check-input" id={`subcategory-active-${index}`} {...register(`subCategories.${index}.isActive`)} />
                                <label className="form-check-label" htmlFor={`subcategory-active-${index}`}>تفعيل الفئة الفرعية</label>
                              </div>
                              {errors.subCategories?.[index]?.name && <div className="invalid-feedback d-block mt-1">{errors.subCategories[index]?.name?.message}</div>}
                            </div>
                          ))}
                        </div>
                        {errors.subCategories?.message && typeof errors.subCategories.message === 'string' && <div className="alert alert-danger text-white text-xs py-2 px-3 mt-3">{errors.subCategories?.message}</div>}
                        <button type="button" className="btn btn-outline-secondary btn-sm mt-3 w-100" onClick={() => append({ name: '', icon: '', isActive: true })}><i className="fa fa-plus me-2"></i>إضافة فئة فرعية جديدة</button>
                      </div>
                    </div>
                  </div>
                  <div className="modal-footer modal-footer-professional">
                    <button type="button" className="btn btn-light btn-sm" onClick={closeModal}>إلغاء</button>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={isSubmitting}>{isSubmitting ? 'جاري الحفظ...' : 'حفظ الكل'}</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}