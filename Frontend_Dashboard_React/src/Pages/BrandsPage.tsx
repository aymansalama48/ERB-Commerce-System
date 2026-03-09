import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import * as BrandApi from '../api/BrandApi';
import { BASE_URL } from '../api/ApiConfig';
import Swal from "sweetalert2";
import { Edit2, Trash2, ArrowLeft } from 'lucide-react';
import ChipLoader from "../components/ChipLoader";


// ============================================
// الواجهات (Interfaces)
// ============================================
interface VmSubCategoryOption {
  id: number;
  name: string;
  icon: string;
}

interface VmMainCategoryForBrand {
  mainCategoryName: string;
  mainCategoryIcon: string;
  subCategories: VmSubCategoryOption[];
}

interface Brand {
  id: number
  name: string
  description?: string
  logoUrl?: string
  isActive: boolean
  subCategoryIds?: number[]
}

// ============================================
// مخطط التحقق من البيانات (Validation Schema) w/ Zod
// ============================================
const brandSchema = z.object({
  brand: z.object({
    name: z.string()
      .min(2, 'يجب أن يكون الاسم حرفين على الأقل')
      .max(100, 'الاسم طويل جداً'),

    description: z
      .string()
      .max(300, 'الوصف طويل جداً')
      .optional(),

    isActive: z.boolean(),
  }),

  subCategoryIds: z
    .array(z.union([z.string(), z.number()]))
    .min(1, 'يجب اختيار فئة فرعية واحدة على الأقل'),
});

type BrandFormValues = z.infer<typeof brandSchema>;

// ============================================
// المكون الرئيسي
// ============================================
export default function BrandsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  // ============================================
  // الحالات (States)
  // ============================================
  const [brands, setBrands] = useState<Brand[]>([])
  const [subCategoryGroups, setSubCategoryGroups] = useState<VmMainCategoryForBrand[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [showModal, setShowModal] = useState(false)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [showSubModal, setShowSubModal] = useState(false)
  const [localSubIds, setLocalSubIds] = useState<any[]>([])

  // حالات الفلترة والبحث
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)
  const [totalCount, setTotalCount] = useState(0)
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // ============================================
  // React Hook Form Configuration
  // ============================================
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<BrandFormValues>({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      brand: {
        name: '',
        description: '',
        isActive: true,
      },
      subCategoryIds: []
    }
  });


  // ============================================
  // وظائف التعامل مع الـ Modal
  // ============================================
  const openModal = async (brand: Brand | null = null) => {
    if (brand) {
      setIsLoading(true);
      try {
        const fullBrand = await BrandApi.getBrandById(brand.id);

        reset({
          brand: {
            name: fullBrand.name,
            description: fullBrand.description || '',
            isActive: fullBrand.isActive
          },
          subCategoryIds: fullBrand.subCategoryIds || []
        });

        setLocalSubIds(fullBrand.subCategoryIds || []);
        setImagePreview(fullBrand.logoUrl ? (BASE_URL + fullBrand.logoUrl) : '');
        setSelectedImage(null);
        setShowModal(true);
      } catch (err) {
        Swal.fire("خطأ", "تعذر جلب تفاصيل الماركة", "error");
      } finally {
        setIsLoading(false);
      }
    } else {
      reset({
        brand: { name: '', description: '', isActive: true },
        subCategoryIds: []
      });
      setLocalSubIds([]);
      setImagePreview('');
      setSelectedImage(null);
      setShowModal(true);
    }
  }

  const closeModal = () => {
    setShowModal(false)
    setSelectedImage(null)
    setImagePreview('')
  }

  // ============================================
  // معالجة رفع الصورة
  // ============================================
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // ============================================
  // 🔗 API: جلب البيانات (GET)
  // ============================================
  const fetchBrands = async (search = debouncedSearch, status = statusFilter, page = currentPage, pageSize = itemsPerPage) => {
    setIsLoading(true);
    setError(null);

    try {
      const params: BrandApi.VmBrandParams = {
        pageNumber: page,
        pageSize: pageSize,
        search: search || undefined,
        isActive: status === 'active' ? true : status === 'inactive' ? false : undefined
      };

      const result = await BrandApi.getBrands(params);

      // handle PagedResult { data: [...], totalCount: X }
      const rawData = result?.data || result?.Data || [];
      const total = result?.totalCount ?? result?.TotalCount ?? (Array.isArray(rawData) ? rawData.length : 0);

      const normalizedItems: Brand[] = Array.isArray(rawData) ? rawData.map((b: any) => ({
        id: b.id ?? b.Id ?? b.ID,
        name: b.name ?? b.Name,
        description: b.description ?? b.Description,
        logoUrl: b.logoUrl ?? b.LogoUrl,
        isActive: b.isActive ?? b.IsActive,
        subCategoryIds: b.subCategoryIds || []
      })) : [];

      setBrands(normalizedItems);
      setTotalCount(total);
    } catch (error) {
      console.error('خطأ في جلب البيانات:', error);
      setError("تعذر تحميل قائمة الماركات، تأكد من الاتصال بالسيرفر");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSubCategories = async () => {
    try {
      const data = await BrandApi.getSubCategoriesForBrand();
      setSubCategoryGroups(data);
    } catch (err) {
      console.error('Error fetching subcategories for brand:', err);
    }
  };

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    },);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    fetchBrands(debouncedSearch, statusFilter, currentPage, itemsPerPage);
  }, [debouncedSearch, statusFilter, currentPage, itemsPerPage]);

  useEffect(() => {
    fetchSubCategories();

    // Check if we should open the modal automatically
    if (searchParams.get('action') === 'add') {
      openModal();
      // Clear the parameter so it doesn't open again on refresh
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('action');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams]);

  // ============================================
  // 🔗 API: حفظ البراند الجديد (POST)
  // ============================================
  const onSubmit = async (values: BrandFormValues) => {
    try {
      const formData = new FormData();

      // 1️⃣ بيانات البراند
      formData.append("Name", values.brand.name);
      formData.append("Description", values.brand.description || "");
      formData.append("IsActive", values.brand.isActive.toString());

      // 2️⃣ المصفوفة (SubCategoryIds)
      // Note: RHF might return strings "1" or numbers 1 depending on input value handling.
      // Safe to ensure we send strings or numbers as server expects.
      if (values.subCategoryIds && Array.isArray(values.subCategoryIds)) {
        values.subCategoryIds.forEach((id) => {
          formData.append("SubCategoryIds", id.toString());
        });
      }

      // 3️⃣ رفع الصورة
      if (selectedImage) {
        formData.append("Logo", selectedImage); // الاسم مطابق لـ [FromForm] IFormFile Logo
      }

      // 4️⃣ إرسال الطلب
      const response = await BrandApi.saveBrand(formData);

      // 5️⃣ تحديث الحالة المحلية
      const newBrandFromApi = response.data;

      // Transform IDs to numbers for local state consistency
      const subIds = values.subCategoryIds ? values.subCategoryIds.map(Number) : [];

      const safeNewBrand: Brand = {
        id: newBrandFromApi.id || Date.now(),
        name: values.brand.name,
        description: values.brand.description || undefined,
        logoUrl: newBrandFromApi.logoUrl || "",
        isActive: values.brand.isActive,
        subCategoryIds: subIds,
      };
      // 5️⃣ التحديث الفوري للجدول (إضافة البراند الجديد في أول القائمة)
      setBrands((prev) => [safeNewBrand, ...prev]);
      setTotalCount((prev) => prev + 1);

      // 6️⃣ رسالة نجاح
      Swal.fire({
        title: "تم الحفظ بنجاح",
        text: "تم إضافة البراند الجديد إلى قاعدة البيانات.",
        icon: "success",
        confirmButtonText: "حسناً",
      });

      // 7️⃣ إعادة ضبط النموذج وإغلاق المودال
      reset();
      closeModal();
      resetTableState();

    } catch (error: any) {
      console.error("خطأ في حفظ البراند:", error);
      Swal.fire({
        title: "خطأ!",
        text: error?.response?.data?.message || "حدث خطأ أثناء حفظ البراند",
        icon: "error",
        confirmButtonText: "موافق",
      });
    }
  };

  // ============================================
  // 🔗 API: حذف براند (DELETE)
  // ============================================
  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: 'هل أنت متأكد؟',
      text: "لن تتمكن من استرجاع هذا البراند مرة أخرى!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'نعم، احذفه!',
      cancelButtonText: 'إلغاء'
    });

    if (result.isConfirmed) {
      try {
        await BrandApi.deleteBrand(id);
        setBrands((prev) => prev.filter((b) => b.id !== id));
        Swal.fire('تم الحذف!', 'تم حذف البراند بنجاح.', 'success');
      } catch (error: any) {
        console.error('خطأ في حذف البراند:', error);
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
  // الفلترة والبحث
  // ============================================
  const resetTableState = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setCurrentPage(1);
  }

  // ============================================
  // تقسيم الصفحات (Pagination)
  // ============================================
  const totalPages = Math.ceil(totalCount / itemsPerPage)

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }



  // Helper to get selected subcategory details for preview
  const getSelectedSubCategoryDetails = () => {
    const selected = [];
    const watchSubIds = watch('subCategoryIds') || [];
    const ids = watchSubIds.map(String);
    for (const group of subCategoryGroups) {
      for (const sub of group.subCategories) {
        if (ids.includes(String(sub.id))) {
          selected.push({
            id: sub.id,
            name: sub.name,
            icon: sub.icon || (sub as any).Icon || (sub as any).mainCategoryIcon || '🏷️'
          });
        }
      }
    }
    return selected;
  };

  const selectedDetails = getSelectedSubCategoryDetails();
  const selectedCount = (watch('subCategoryIds') || []).length;

  const openSubModal = () => {
    setLocalSubIds(watch('subCategoryIds') || []);
    setShowSubModal(true);
  };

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
          background: #fdf2f8;
          color: #e91e63;
          border: 1px solid #fce4ec;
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
          color: #e91e63; /* Changed from #8b5cf6 */
          background: #fce4ec; /* Changed from #f5f3ff */
        }

        .btn-action.edit:hover {
          background: #e91e63; /* Changed from #8b5cf6 */
          color: white;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(233, 30, 99, 0.2); /* Changed from rgba(139, 92, 246, 0.2) */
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

        /* Premium Image Picker */
        .image-picker-container {
          position: relative;
          width: 100%;
          min-height: 200px;
          border: 2px dashed #e2e8f0;
          border-radius: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          background: #f8fafc;
          overflow: hidden;
          cursor: pointer;
        }

        .image-picker-container:hover {
          border-color: #e91e63;
          background: #fce4ec;
        }

        .image-picker-preview {
          width: 100%;
          height: 100%;
          position: absolute;
          top: 0;
          left: 0;
          object-fit: contain;
          background: white;
          z-index: 1;
        }

        .image-picker-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.3s;
          z-index: 2;
          color: white;
        }

        .image-picker-container:hover .image-picker-overlay {
          opacity: 1;
        }

        .image-picker-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          color: #64748b;
          z-index: 0;
        }

        /* Grouped SubCategories UI */
        .category-group-card {
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 1rem;
          margin-bottom: 1.5rem;
          background: white;
          transition: all 0.3s ease;
        }

        .category-group-card:hover {
          border-color: #dbeafe;
          box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.05);
        }

        .category-group-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
          padding-bottom: 8px;
          border-bottom: 1px solid #f8fafc;
        }

        .main-cat-icon {
          width: 32px;
          height: 32px;
          background: #fce4ec;
          color: #e91e63;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sub-cat-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: 10px;
        }

        .sub-cat-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 10px 15px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          background: white;
          width: 100%;
        }

        .sub-cat-item:hover {
          border-color: #cbd5e1;
          background: #f8fafc;
        }

        .sub-cat-item.selected {
          border-color: #e91e63 !important;
          background: #fce4ec !important;
          box-shadow: 0 0 0 1px #e91e63;
        }

        .selection-circle {
          width: 18px;
          height: 18px;
          border: 2px solid #cbd5e1;
          border-radius: 50%;
          position: relative;
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .sub-cat-item.selected .selection-circle {
          border-color: #e91e63;
          background: white;
        }

        .sub-cat-item.selected .selection-circle::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 10px;
          height: 10px;
          background: #e91e63;
          border-radius: 50%;
        }

        .sub-cat-icon-mini {
          width: 20px;
          height: 20px;
          object-fit: contain;
          margin-left: 4px;
        }

        /* Premium Modal Styles */
        .modal-content-professional {
          border-radius: 28px;
          border: none;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }
        .modal-header-professional {
          background: linear-gradient(135deg, #e91e63 0%, #d81b60 100%);
          padding: 1.5rem 2rem;
          color: white;
          border: none;
        }
        .modal-body-professional {
          padding: 2rem;
          background: #f8fafc;
        }
        .form-section-premium {
          background: white;
          padding: 1.5rem;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          margin-bottom: 20px;
        }
        .association-card-btn {
          width: 100%;
          padding: 1.25rem;
          background: #f8fafc;
          border: 2px solid #e2e8f0;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: all 0.2s;
          cursor: pointer;
          text-align: right;
        }
        .association-card-btn:hover {
          border-color: #e91e63;
          background: #ffffff;
          box-shadow: 0 4px 12px rgba(233, 30, 99, 0.08);
        }
        .selected-tag {
          background: #fce4ec;
          padding: 6px 12px;
          border-radius: 10px;
          font-size: 0.75rem;
          font-weight: 600;
          color: #d81b60;
          display: flex;
          align-items: center;
          border: 1px solid #f8bbd0;
        }
        .remove-tag-btn {
          margin-right: 8px;
          cursor: pointer;
          color: #f06292;
        }
        .remove-tag-btn:hover {
          color: #ef4444;
        }
        .btn-close-modal {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: white;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-close-modal:hover {
          background: rgba(255, 255, 255, 0.3);
        }
        .modal-footer-professional {
          padding: 1.5rem 2rem;
          background: white;
          border-top: 1px solid #e2e8f0;
        }

        /* Modal Sub-Category Overrides (Same as Edit Page) */
        .modal-overlay-custom {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(15, 23, 42, 0.6);
            backdrop-filter: blur(8px);
            z-index: 2000;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            animation: fadeIn 0.3s ease;
        }
        .modal-content-custom {
            background: white;
            width: 100%;
            max-width: 850px;
            height: 85vh;
            border-radius: 28px;
            display: flex;
            flex-direction: column;
            box-shadow: 0 30px 60px rgba(0,0,0,0.2);
            animation: slideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(40px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        
        .modal-header-custom {
            padding: 1.5rem 2rem;
            border-bottom: 1px solid #e2e8f0;
            display: flex;
            align-items: center;
            justify-content: space-between;
            background: #fcfcfd;
        }
        .modal-body-custom {
            padding: 2rem;
            overflow-y: auto;
            flex: 1;
        }
        .modal-footer-custom {
            padding: 1.5rem 2rem;
            border-top: 1px solid #e2e8f0;
            display: flex;
            justify-content: flex-end;
            gap: 12px;
            background: #fcfcfd;
        }
        .category-group-premium {
            border: 1px solid #e2e8f0;
            border-radius: 20px;
            margin-bottom: 1.5rem;
            overflow: hidden;
        }
        .category-group-premium-header {
            padding: 1rem 1.5rem;
            background: #f8fafc;
            border-bottom: 1px solid #e2e8f0;
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .sub-cat-grid-premium {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            gap: 12px;
            padding: 1.5rem;
        }
        .sub-cat-item-premium {
            position: relative;
            padding: 1rem;
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            transition: all 0.2s;
            cursor: pointer;
        }
        .sub-cat-item-premium.selected {
            border-color: #e91e63;
            background: #fce4ec;
            box-shadow: 0 0 0 1px #e91e63;
        }
        .check-circle-premium {
            width: 22px;
            height: 22px;
            border: 2px solid #cbd5e1;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s;
        }
        .sub-cat-item-premium.selected .check-circle-premium {
            background: #e91e63;
            border-color: #e91e63;
        }
        .sub-cat-item-premium.selected .check-circle-premium::after {
            content: '✓';
            color: white;
            font-size: 12px;
            font-weight: bold;
        }
      `}</style>
      <div className="row mb-3">
        <div className="col-12 d-flex align-items-center justify-content-between">
          <div>
            <h5 className="mb-0 font-weight-bolder text-dark">إدارة البراندات</h5>
            <p className="text-xs text-secondary mb-0">قائمة بكافة العلامات التجارية والشركات المسجلة</p>
          </div>
          <button
            className="custom-back-btn"
            onClick={() => navigate("/brands-management")}
            title="العودة"
          >
            <ArrowLeft size={18} />
            <span className="font-weight-bold text-sm">العودة</span>
          </button>
        </div>
      </div>
      <div className="row">
        <div className="col-12">
          <div className="card categories-card">
            {/* Header */}
            <div className="card-header-professional p-3 d-flex justify-content-between align-items-center flex-wrap" style={{ background: 'linear-gradient(87deg, #e91e63 0%, #f06292 100%)', borderRadius: '15px 15px 0 0' }}>
              <div className="d-flex align-items-center gap-3">
                <i className="fa fa-award text-white fa-2x"></i>
                <div>
                  <h4 className="mb-0 text-white font-weight-bolder">قائمة البراندات</h4>
                  <p className="text-white opacity-8 text-xs mb-0">إدارة ومراقبة كافة ماركات المتجر والبيانات المتاحة</p>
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
                <button
                  className="btn btn-white btn-sm mb-0 rounded-pill shadow-sm d-flex align-items-center"
                  onClick={() => openModal()}
                >
                  <i className="fa fa-plus ms-1"></i> إضافة براند جديد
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

            {/* Filters Section */}
            <div className="card-body p-4 border-bottom bg-light-soft">
              <div className="row g-3">
                <div className="col-lg-4 col-md-4">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2">اسم البراند / الوصف</label>
                    <div className="input-group input-group-outline bg-white rounded-3 shadow-none border">
                      <input
                        type="text"
                        className="form-control border-0 bg-transparent ps-2 py-2 text-sm"
                        placeholder="ابحث بالاسم أو الوصف..."
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                      />
                    </div>
                  </div>
                </div>

                <div className="col-lg-4 col-md-4">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2">الحالة</label>
                    <select
                      className="form-select form-select-sm border border-radius-md py-2"
                      value={statusFilter}
                      onChange={(e) => { setStatusFilter(e.target.value as any); setCurrentPage(1); }}
                    >
                      <option value="all">كل الحالات</option>
                      <option value="active">مفعل فقط</option>
                      <option value="inactive">غير مفعل فقط</option>
                    </select>
                  </div>
                </div>

                <div className="col-lg-4 col-md-4">
                  <div className="filter-group">
                    <label className="form-label text-xs font-weight-bolder text-uppercase tracking-wider text-secondary mb-2">عرض الصفحة</label>
                    <select
                      className="form-select form-select-sm border border-radius-md py-2"
                      value={itemsPerPage}
                      onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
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

            {/* 🔽 الجدول (Table) */}
            <div className="card-body px-0 pt-0 pb-2">
              <div className="table-responsive p-0">
                {isLoading ? (
                  <ChipLoader visible={isLoading} pageName="العلامات التجارية" />
                ) : error ? (
                  <div className="text-center py-3">
                    <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                    <h6 className="text-secondary">{error}</h6>
                    <button className="btn btn-primary btn-sm mt-3" onClick={() => fetchBrands()}>حاول مرة أخرى</button>
                  </div>
                ) : (
                  <table className="table align-items-center mb-0 categories-table">
                    <thead>
                      <tr>
                        <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">
                          البراند
                        </th>
                        <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2">
                          الوصف
                        </th>
                        <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">
                          الحالة
                        </th>
                        <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 pe-4">
                          إجراءات
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {brands.length > 0 ? (
                        brands.map((brand) => (
                          <tr key={brand.id} className="table-row-hover">
                            <td className="ps-4">
                              <div className="d-flex px-2 py-1 align-items-center">
                                {brand.logoUrl ? (
                                  <img
                                    src={BASE_URL + brand.logoUrl}
                                    className="avatar avatar-sm border-radius-lg shadow-sm border mx-3"
                                    style={{ objectFit: 'cover' }}
                                    alt={brand.name}
                                  />
                                ) : (
                                  <div className="avatar avatar-sm border-radius-lg bg-gradient-light d-flex align-items-center justify-content-center border shadow-sm mx-3">
                                    <i className="fa fa-image text-xs text-secondary"></i>
                                  </div>
                                )}
                                <div className="d-flex flex-column">
                                  <h6 className="mb-0 text-sm font-weight-bold">{brand.name}</h6>
                                  {/* ID removed from here */}
                                </div>
                              </div>
                            </td>
                            <td className="align-middle">
                              <p className="text-xs text-secondary mb-0 text-truncate" style={{ maxWidth: '300px' }}>
                                {brand.description || <span className="text-lighter italic">لا يوجد وصف</span>}
                              </p>
                            </td>
                            <td className="align-middle text-center">
                              <span className={`badge badge-sm ${brand.isActive ? 'bg-gradient-success' : 'bg-gradient-secondary'}`}>
                                {brand.isActive ? 'مفعل' : 'غير مفعل'}
                              </span>
                            </td>
                            <td className="align-middle">
                              <div className="d-flex justify-content-center align-items-center gap-2">
                                <button
                                  className="btn-action edit"
                                  onClick={() => navigate(`/brands/edit/${brand.id}`)}
                                  title="تعديل البراند"
                                >
                                  <Edit2 size={16} strokeWidth={2.5} />
                                </button>
                                <button
                                  className="btn-action delete"
                                  onClick={() => handleDelete(brand.id)}
                                  title="حذف البراند"
                                >
                                  <Trash2 size={16} strokeWidth={2.5} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="text-center py-3">
                            <div className="empty-state">
                              <i className="fa fa-search-minus fa-3x text-secondary mb-3"></i>
                              <h6 className="text-secondary">لا توجد نتائج مطابقة لبحثك</h6>
                              <button className="btn btn-outline-primary btn-sm mt-2" onClick={resetTableState}>إعادة تعيين الفلاتر</button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Pagination */}
              {!isLoading && totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center px-3 py-3 border-top">
                  <div className="text-sm text-secondary">
                    عرض {((currentPage - 1) * itemsPerPage) + 1} إلى {Math.min(currentPage * itemsPerPage, totalCount)} من{' '}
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
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        if (
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1)
                        ) {
                          return (
                            <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                              <button className="page-link" onClick={() => handlePageChange(page)}>
                                {page}
                              </button>
                            </li>
                          )
                        } else if (page === currentPage - 2 || page === currentPage + 2) {
                          return (
                            <li key={page} className="page-item disabled">
                              <span className="page-link">...</span>
                            </li>
                          )
                        }
                        return null
                      })}
                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button
                          className="page-link"
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage === totalPages}
                        >
                          <i className="fa fa-chevron-right"></i>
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

      {/* النموذج (Modal) */}
      {showModal && (
        <>
          <div className="modal-backdrop fade show" onClick={closeModal} style={{ zIndex: 1040 }}></div>
          <div
            className="modal fade show d-block"
            tabIndex={-1}
            role="dialog"
            aria-modal={true}
            style={{ zIndex: 1050 }}
          >
            <div className="modal-dialog modal-lg modal-dialog-centered" role="document">
              <div className="modal-content modal-content-professional">

                <div className="modal-header modal-header-professional">
                  <div className="d-flex align-items-center gap-4">
                    <div className="bg-white p-2.5 shadow-sm d-flex align-items-center justify-content-center" style={{ borderRadius: '14px', width: '48px', height: '48px' }}>
                      <i className="fa fa-folder-plus text-primary" style={{ color: '#e91e63', fontSize: '1.2rem' }}></i>
                    </div>
                    <div className="text-end">
                      <h5 className="modal-title mb-0 text-white font-weight-bold">إضافة براند جديد</h5>
                      <p className="text-xs text-white mb-0" style={{ opacity: 0.8 }}>أدخل بيانات البراند وقم بربطه بالفئات المتاحة</p>
                    </div>
                  </div>
                  <button type="button" className="btn-close-modal" onClick={closeModal}>
                    <i className="fa fa-times"></i>
                  </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                  <div className="modal-body modal-body-professional">

                    {/* المعلومات الأساسية */}
                    <div className="form-section-premium shadow-sm">
                      <div className="d-flex align-items-center justify-content-between mb-4">
                        <h6 className="mb-0 text-sm font-weight-bold">
                          <i className="fa fa-info-circle me-2" style={{ color: '#e91e63' }}></i> المعلومات الأساسية
                        </h6>
                        <div className="d-flex align-items-center gap-3 bg-light px-3 py-1.5 rounded-pill border">
                          <span className={`text-xxs font-weight-bold ${watch('brand.isActive') ? 'text-success' : 'text-danger'}`}>
                            {watch('brand.isActive') ? 'نشط حالياً' : 'غير نشط'}
                          </span>
                          <div className="form-check form-switch p-0 m-0 d-flex align-items-center">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              style={{ cursor: 'pointer', margin: 0, width: '35px', height: '18px' }}
                              {...register('brand.isActive')}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-md-7">
                          <div className="form-group mb-4 text-end">
                            <label className="text-xs font-weight-bold text-secondary mb-2 d-block">اسم البراند</label>
                            <div className={`input-group input-group-outline bg-white rounded-3 border ${errors.brand?.name ? 'border-danger' : ''}`}>
                              <input
                                type="text"
                                className="form-control ps-3 py-2.5 text-end"
                                placeholder="مثال: سامسونج"
                                style={{ direction: 'rtl' }}
                                {...register('brand.name')}
                              />
                            </div>
                            {errors.brand?.name && <span className="text-danger text-xxs mt-1 d-block">{errors.brand.name.message}</span>}
                          </div>

                          <div className="form-group mb-3 text-end">
                            <label className="text-xs font-weight-bold text-secondary mb-2 d-block">وصف البراند</label>
                            <div className="input-group input-group-outline bg-white rounded-3 border">
                              <textarea
                                rows={4}
                                className="form-control ps-3 py-2.5 text-end"
                                placeholder="أدخل وصفاً تعريفياً للبراند..."
                                style={{ direction: 'rtl' }}
                                {...register('brand.description')}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="col-md-5">
                          <div className="text-center">
                            <label className="text-xs font-weight-bold text-secondary mb-2 d-block">شعار البراند</label>
                            <div
                              className="image-picker-container shadow-none"
                              style={{ minHeight: '180px', borderRadius: '18px', borderStyle: 'dashed' }}
                              onClick={() => document.getElementById('brand-logo-input')?.click()}
                            >
                              {imagePreview ? (
                                <>
                                  <img src={imagePreview} alt="Preview" className="image-picker-preview" />
                                  <div className="image-picker-overlay">
                                    <div className="text-center">
                                      <i className="fa fa-camera fa-2x mb-2"></i>
                                      <p className="mb-0 text-xs font-weight-bold">تغيير الصورة</p>
                                    </div>
                                  </div>
                                </>
                              ) : (
                                <div className="image-picker-placeholder">
                                  <div className="bg-light p-3 rounded-circle mb-2">
                                    <i className="fa fa-cloud-upload-alt fa-2x text-secondary opacity-3"></i>
                                  </div>
                                  <h6 className="mb-1 text-dark text-xs">رفع الشعار</h6>
                                  <p className="text-xxs text-secondary">PNG, JPG حتى 2 ميجابايت</p>
                                </div>
                              )}
                              <input id="brand-logo-input" type="file" accept="image/*" onChange={handleImageChange} className="d-none" />
                            </div>
                            {imagePreview && (
                              <button type="button" className="btn btn-link text-danger text-xxs p-0 mt-2" onClick={(e) => { e.stopPropagation(); setImagePreview(''); }}>
                                <i className="fa fa-trash-alt me-1"></i> حذف الصورة
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* الفئات والارتباطات */}
                    <div className="form-section-premium shadow-sm">
                      <h6 className="mb-4 text-sm font-weight-bold text-end">
                        <i className="fa fa-link me-2" style={{ color: '#e91e63' }}></i> الفئات والارتباطات
                      </h6>

                      {/* 🏷️ Selected Tags Preview */}
                      {selectedDetails.length > 0 && (
                        <div className="mb-4 text-end">
                          <label className="text-xs font-weight-bold text-secondary mb-3 d-block">الفئات المختارة حالياً:</label>
                          <div className="d-flex flex-wrap gap-2 justify-content-end">
                            {selectedDetails.map((sub) => (
                              <div key={sub.id} className="selected-tag">
                                <span className="ms-2" style={{ fontSize: '1rem' }}>{sub.icon}</span>
                                <span>{sub.name}</span>
                                <i
                                  className="fa fa-times-circle remove-tag-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    const currentIds = watch('subCategoryIds') || [];
                                    const filtered = currentIds.filter(id => String(id) !== String(sub.id));
                                    setValue('subCategoryIds', filtered);
                                  }}
                                ></i>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        className="association-card-btn d-flex align-items-center justify-content-between"
                        style={selectedCount > 0 ? { borderColor: '#e91e63', background: '#fce4ec' } : {}}
                        onClick={openSubModal}
                      >             <div className="d-flex align-items-center gap-3">
                          <div className={`p-2.5 rounded-xl ${selectedCount > 0 ? 'text-white' : 'bg-white text-secondary border'}`}
                            style={{ borderRadius: '12px', background: selectedCount > 0 ? '#e91e63' : '' }}>
                            <i className="fa fa-layer-group"></i>
                          </div>
                          <div className="text-start">
                            <h6 className="mb-0 text-sm font-weight-bold">تحديد الفئات المرتبطة</h6>
                            <p className="mb-0 text-xs text-secondary">
                              {selectedCount > 0 ? `تم اختيار ${selectedCount} فئة بنجاح` : 'اضغط للاختيار من الفئات المتاحة'}
                            </p>
                          </div>
                        </div>
                        <i className="fa fa-chevron-left text-secondary text-xs"></i>
                      </button>
                      {errors.subCategoryIds && <span className="text-danger text-xxs mt-2 d-block text-end">{errors.subCategoryIds.message}</span>}
                    </div>
                  </div>

                  <div className="modal-footer modal-footer-professional border-0 pt-0">
                    <button type="button" className="btn btn-light btn-sm px-4 rounded-pill" onClick={closeModal}>
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="btn btn-sm px-5 rounded-pill text-white"
                      style={{ background: 'linear-gradient(135deg, #e91e63 0%, #d81b60 100%)', border: 'none', fontWeight: 600 }}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          جاري الحفظ...
                        </>
                      ) : (
                        'حفظ البيانات'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Sub-Category Selection Modal (Premium) */}
      {showSubModal && (
        <div className="modal-overlay-custom">
          <div className="modal-content-custom">
            <div className="modal-header-custom" style={{ direction: 'rtl' }}>
              <div className="d-flex align-items-center gap-3">
                <div className="p-2 rounded-lg d-flex align-items-center justify-content-center"
                  style={{ borderRadius: '12px', width: '40px', height: '40px', background: '#fce4ec' }}>
                  <i className="fa fa-layer-group" style={{ color: '#e91e63' }}></i>
                </div>
                <div className="text-start">
                  <h5 className="mb-0 fw-bold">تحديد الفئات والارتباطات</h5>
                  <p className="text-xs text-secondary mb-0">اختر الفئات الفرعية التي ينتمي إليها هذا البراند</p>
                </div>
              </div>
              <div className="badge border px-3 py-2 rounded-pill bg-white shadow-sm" style={{ color: '#e91e63' }}>
                تم اختيار <span className="fw-bolder">{localSubIds.length}</span> فئة
              </div>
            </div>

            <div className="modal-body-custom">
              {subCategoryGroups.length > 0 ? (
                subCategoryGroups.map((group, gIndex) => (
                  <div key={gIndex} className="category-group-premium">
                    <div className="category-group-premium-header">
                      <span style={{ fontSize: '1.2rem' }}>
                        {group.mainCategoryIcon || (group as any).MainCategoryIcon || '📁'}
                      </span>
                      <h6 className="mb-0 fw-bold text-dark">{group.mainCategoryName}</h6>
                      <span className="badge bg-light text-secondary border rounded-pill text-xxs ms-auto">
                        {group.subCategories.length} فئة فرعية
                      </span>
                    </div>
                    <div className="sub-cat-grid-premium">
                      {group.subCategories.map((sub) => {
                        return (
                          <div
                            key={sub.id}
                            className={`sub-cat-item-premium ${localSubIds.map(String).includes(String(sub.id)) ? 'selected' : ''}`}
                            onClick={() => {
                              const isChecked = localSubIds.map(String).includes(String(sub.id));
                              if (isChecked) {
                                setLocalSubIds(localSubIds.filter(id => String(id) !== String(sub.id)));
                              } else {
                                setLocalSubIds([...localSubIds, sub.id]);
                              }
                            }}
                          >
                            <div className="d-flex align-items-center gap-2">
                              <span style={{ fontSize: '1.2rem' }}>{sub.icon || (sub as any).Icon || '🔖'}</span>
                              <span className="text-xs fw-bold">{sub.name}</span>
                            </div>
                            <div className="check-circle-premium"></div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-5">
                  <i className="fa fa-folder-open fa-3x text-lighter mb-3"></i>
                  <p className="text-muted">لا توجد فئات متاحة حالياً</p>
                </div>
              )}
            </div>

            <div className="modal-footer-custom d-flex gap-2">
              <button
                className="btn btn-light rounded-pill px-4 fw-bold"
                onClick={() => setShowSubModal(false)}
              >
                إلغاء
              </button>
              <button
                className="btn btn-primary rounded-pill px-5 fw-bold"
                style={{ background: '#e91e63', border: 'none' }}
                onClick={() => {
                  setValue('subCategoryIds', localSubIds);
                  setShowSubModal(false);
                }}
              >
                تم الاختيار
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}