import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import * as BrandApi from '../api/BrandApi';
import { BASE_URL } from '../api/ApiConfig';
import Swal from "sweetalert2";
import ChipLoader from "../components/ChipLoader";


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



interface AuditInfo {
    createdBy?: string
    createdById?: string
    createdAt?: string
    lastModifiedBy?: string
    lastModifiedById?: string
    lastModifiedAt?: string
}

// ============================================
// مخطط التحقق من البيانات (Validation Schema) w/ Zod
// ============================================
// ============================================
// مخطط التحقق من البيانات (Validation Schema) w/ Zod
// ============================================
const brandSchema = z.object({
    brand: z.object({
        id: z.number(),
        name: z.string()
            .min(1, 'اسم البراند مطلوب')
            .min(2, 'يجب أن يكون الاسم حرفين على الأقل')
            .max(100, 'الاسم طويل جداً'),
        description: z.string().max(300, 'الوصف طويل جداً').optional(),
        isActive: z.boolean(),
    }),
    // Transform array of strings (from checkboxes) to numbers for API
    subCategoryIds: z.array(z.union([z.string(), z.number()])).min(1, 'يجب اختيار فئة فرعية واحدة على الأقل')
});

type BrandFormValues = z.infer<typeof brandSchema>;

// ============================================
// المكون الرئيسي: صفحة تعديل البراند
// ============================================
export default function EditBrandPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // ============================================
    // الحالات (States)
    // ============================================
    const [subCategoryGroups, setSubCategoryGroups] = useState<VmMainCategoryForBrand[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [auditInfo, setAuditInfo] = useState<AuditInfo>({})

    // حالات الصورة
    const [selectedImage, setSelectedImage] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string>('')
    const [currentLogoUrl, setCurrentLogoUrl] = useState<string | undefined>(undefined);
    const [showSubModal, setShowSubModal] = useState(false);
    const [localSubIds, setLocalSubIds] = useState<any[]>([]);

    const brandIdNumber = Number(id);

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
                id: 0,
                name: '',
                description: '',
                isActive: true,
            },
            subCategoryIds: []
        }
    });

    // ============================================
    // 🔗 API: جلب البيانات (GET)
    // ============================================
    const fetchBrandData = async (brandId: number) => {
        try {
            const fetchedBrand = await BrandApi.getBrandById(brandId);

            // تهيئة القيم في الفورم
            // التعامل مع احتمالية اختلاف حالة الأحرف (PascalCase vs camelCase) من الـ API
            const b = fetchedBrand as any; // تجاوز الـ TypeScript مؤقتاً للوصول للخصائص بأسماء مختلفة

            const brandName = b.name || b.Name || '';
            const brandDesc = b.description || b.Description || '';
            const brandActive = b.isActive !== undefined ? b.isActive : (b.IsActive !== undefined ? b.IsActive : true);
            const brandLogo = b.logoUrl || b.LogoUrl;

            // معالجة المصفوفة
            // الـ API يرجع "SubCategories" كمصفوفة كائنات (entity) وليس IDs فقط
            // لذلك نقوم بعمل map لاستخراج الـ id من كل كائن
            const rawSubCategories = b.subCategories || b.SubCategories || [];

            // استخراج الـ ID من كل كائن فئة فرعية
            // قد يكون الكائن { id: 1, name: "..." } أو { Id: 1, Name: "..." }
            const safeSubIds = Array.isArray(rawSubCategories)
                ? rawSubCategories.map((sub: any) => String(sub.id || sub.Id))
                : [];

            reset({
                brand: {
                    id: b.id || b.Id,
                    name: brandName,
                    description: brandDesc,
                    isActive: brandActive,
                },
                subCategoryIds: safeSubIds,
            });

            setCurrentLogoUrl(brandLogo);

            // حفظ بيانات الـ Audit
            setAuditInfo({
                createdBy: b.createdBy || b.CreatedBy,
                createdById: b.createdById || b.CreatedById,
                createdAt: b.createdAt || b.CreatedAt,
                lastModifiedBy: b.lastModifiedBy || b.LastModifiedBy,
                lastModifiedById: b.lastModifiedById || b.LastModifiedById,
                lastModifiedAt: b.lastModifiedAt || b.LastModifiedAt,
            });
        } catch (error) {
            console.error('خطأ في جلب بيانات البراند:', error);
            Swal.fire({
                title: "خطأ",
                text: "تعذر تحميل بيانات البراند. تأكد من الـ ID أو الاتصال بالسيرفر.",
                icon: "error",
                confirmButtonText: "موافق"
            });
            navigate('/brands');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchSubCategories = async () => {
        try {
            const fetchedData = await BrandApi.getSubCategoryOptions();

            if (Array.isArray(fetchedData)) {
                setSubCategoryGroups(fetchedData as VmMainCategoryForBrand[]);
            } else {
                setSubCategoryGroups([]);
            }
        } catch (error) {
            console.error('خطأ في جلب الفئات الفرعية:', error);
            setSubCategoryGroups([]);
        }
    };

    useEffect(() => {
        if (!isNaN(brandIdNumber) && brandIdNumber > 0) {
            fetchSubCategories();
            fetchBrandData(brandIdNumber);
        } else {
            Swal.fire({
                title: "خطأ",
                text: "معرّف براند غير صالح.",
                icon: "error",
                confirmButtonText: "موافق"
            });
            navigate('/brands');
        }
    }, [brandIdNumber, navigate, reset]);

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

    const handleRemoveImage = () => {
        setSelectedImage(null);
        setImagePreview('');
        setCurrentLogoUrl(undefined);
        // If we want to strictly tell backend to remove logo, we might need a flag.
        // Assuming undefined/empty logo handling in onSubmit logic below.
        const fileInput = document.getElementById('logo-file-input') as HTMLInputElement;
        if (fileInput) {
            fileInput.value = '';
        }
    }

    // ============================================
    // 🔗 API: تحديث البراند (PUT)
    // ============================================
    const onSubmit = async (values: BrandFormValues) => {
        try {
            const formData = new FormData();

            // 1️⃣ بيانات البراند
            formData.append("Id", values.brand.id.toString());
            formData.append("Name", values.brand.name);
            formData.append("Description", values.brand.description || "");
            formData.append("IsActive", values.brand.isActive.toString());

            // 2️⃣ المصفوفة (SubCategoryIds)
            if (values.subCategoryIds && Array.isArray(values.subCategoryIds)) {
                values.subCategoryIds.forEach((id) => {
                    formData.append("SubCategoryIds", id.toString());
                });
            }

            // 3️⃣ رفع الصورة الجديدة
            if (selectedImage) {
                formData.append("Logo", selectedImage);
            }
            // Note: If no new image and we removed the old one (currentLogoUrl undefined), 
            // backend should handle removal if logic exists. 
            // Current backend logic seems to only update if logo provided, or maybe clears if null sent?
            // We stick to sending if selectedImage exists.

            // 4️⃣ إرسال الطلب
            await BrandApi.saveBrand(formData);

            // 5️⃣ رسالة نجاح
            Swal.fire({
                title: "تم التحديث بنجاح",
                text: "تم تعديل بيانات البراند بنجاح.",
                icon: "success",
                confirmButtonText: "حسناً",
            });

            navigate('/brands');

        } catch (error: any) {
            console.error("خطأ في تحديث البراند:", error);
            Swal.fire({
                title: "خطأ!",
                text: error?.response?.data?.message || "حدث خطأ أثناء تحديث البراند",
                icon: "error",
                confirmButtonText: "موافق",
            });
        }
    };

    // ============================================
    // العرض (Render)
    // ============================================

    if (isLoading) {
        return (
            <div className="container-fluid py-5 text-center">
                <ChipLoader visible={isLoading} pageName="تعديل البراند" />
            </div>
        );
    }

    const selectedCount = (watch('subCategoryIds') || []).length;

    const openSubModal = () => {
        setLocalSubIds(watch('subCategoryIds') || []);
        setShowSubModal(true);
    };

    const selectedSubIds = watch('subCategoryIds') || [];

    // Helper to get selected subcategory details for preview
    const getSelectedSubCategoryDetails = () => {
        const selected = [];
        const ids = selectedSubIds.map(String);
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

    return (
        <div className="container-fluid py-4">
            <style>{`
                .edit-brand-container {
                    max-width: 1000px;
                    margin: 0 auto;
                }
                .card-header-premium {
                    background: linear-gradient(135deg, #e91e63 0%, #d81b60 100%);
                    padding: 2.5rem 2rem;
                    border-radius: 24px 24px 0 0;
                    position: relative;
                    overflow: hidden;
                }
                .card-header-premium::before {
                    content: '';
                    position: absolute;
                    top: -50%;
                    right: -10%;
                    width: 300px;
                    height: 300px;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 50%;
                    pointer-events: none;
                }
                .premium-form-card {
                    background: #ffffff;
                    border-radius: 24px;
                    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.05);
                    border: 1px solid #e2e8f0;
                    overflow: hidden;
                }
                .section-container {
                    background: #ffffff;
                    border-radius: 20px;
                    padding: 1.5rem;
                    border: 1px solid #e2e8f0;
                    margin-bottom: 20px;
                    transition: all 0.3s ease;
                }
                .section-container:hover {
                    box-shadow: 0 10px 20px rgba(0,0,0,0.02);
                }
                .section-title {
                    font-size: 0.9rem;
                    font-weight: 700;
                    color: #1e293b;
                    margin-bottom: 1.25rem;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .section-title i {
                    color: #e91e63;
                    font-size: 1rem;
                }
                .image-picker-premium {
                    width: 100%;
                    height: 240px;
                    border: 2px dashed #e2e8f0;
                    border-radius: 20px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    background: #f8fafc;
                    position: relative;
                    overflow: hidden;
                }
                .image-picker-premium:hover {
                    border-color: #e91e63;
                    background: #fce4ec;
                }
                .image-preview-full {
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                    z-index: 1;
                    background: white;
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
                .association-card-btn.active {
                    border-color: #e91e63;
                    background: #fce4ec;
                }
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
                .sub-cat-item-premium:hover {
                    border-color: #e91e63;
                    background: #fdf2f8;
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
                .save-btn-premium {
                    background: linear-gradient(135deg, #e91e63 0%, #d81b60 100%);
                    color: white;
                    padding: 0.8rem 2.5rem;
                    border-radius: 14px;
                    border: none;
                    font-weight: 700;
                    box-shadow: 0 10px 20px rgba(233, 30, 99, 0.2);
                    transition: all 0.3s;
                }
                .save-btn-premium:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 15px 30px rgba(233, 30, 99, 0.3);
                }
                .selected-tag {
                    background: #f8fafc;
                    padding: 8px 16px;
                    border-radius: 12px;
                    font-size: 0.85rem;
                    font-weight: 600;
                    color: #334155;
                    display: flex;
                    align-items: center;
                    border: 1px solid #e2e8f0;
                    transition: all 0.2s ease;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
                }
                .selected-tag:hover {
                    background: #ffffff;
                    border-color: #e91e63;
                    color: #e91e63;
                    transform: translateY(-1px);
                    box-shadow: 0 4px 6px rgba(233, 30, 99, 0.1);
                }
                .remove-tag-btn {
                    margin-right: 10px;
                    color: #94a3b8;
                    cursor: pointer;
                    transition: color 0.2s;
                }
                .remove-tag-btn:hover {
                    color: #ef4444;
                }
                .brand-section-card {
                    background: white;
                    border-radius: 20px;
                    border: 1px solid #e2e8f0;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
                    margin-bottom: 24px;
                }
                .brand-section-header {
                    padding: 1.25rem 1.5rem;
                    border-bottom: 1px solid #e2e8f0;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }
                .brand-section-body {
                    padding: 1.5rem;
                }
            `}</style>

            <div className="edit-brand-container">
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="premium-form-card">
                        <div className="card-header-premium">
                            <div className="d-flex align-items-center justify-content-between flex-wrap gap-4 position-relative" style={{ zIndex: 1 }}>
                                <div className="d-flex align-items-center gap-4">
                                    <div className="bg-white p-3 shadow-lg d-flex align-items-center justify-content-center" style={{ width: '64px', height: '64px', borderRadius: '18px' }}>
                                        <i className="fa fa-edit" style={{ color: '#e91e63', fontSize: '1.5rem' }}></i>
                                    </div>
                                    <div className="text-end">
                                        <p className="mb-1 text-white font-weight-bolder">تعديل بيانات البراند</p>
                                        <p className="text-white opacity-8 text-sm mb-0">قم بتحديث المعلومات والارتباطات بكل سهولة</p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    className="btn btn-white btn-sm rounded-pill px-4 py-2 fw-bold shadow-sm d-flex align-items-center gap-2"
                                    style={{ color: '#e91e63' }}
                                    onClick={() => navigate('/brands')}
                                >
                                    العودة للقائمة <i className="fa fa-arrow-left"></i>
                                </button>
                            </div>
                        </div>

                        <div className="card-body p-4">
                            {/* المعلومات الأساسية */}
                            <div className="brand-section-card">
                                <div className="d-flex align-items-center justify-content-between mb-4">
                                    <h6 className="mb-0 text-sm font-weight-bold d-flex align-items-center gap-2">
                                        المعلومات الأساسية <i className="fa fa-info-circle" style={{ color: '#e91e63' }}></i>
                                    </h6>
                                    <div className="d-flex align-items-center gap-3 bg-light px-3 py-1.5 rounded-pill border shadow-sm">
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
                                <div className="brand-section-body">
                                    <div className="row">
                                        <div className="col-md-8">
                                            <div className="form-group mb-4 text-end">
                                                <label className="text-xs font-weight-bold text-secondary mb-2 d-block">اسم البراند</label>
                                                <div className={`input-group input-group-outline bg-white rounded-3 border ${errors.brand?.name ? 'border-danger' : ''}`}>
                                                    <input
                                                        type="text"
                                                        className="form-control ps-3 py-2.5 text-end"
                                                        placeholder="Nike"
                                                        style={{ direction: 'rtl' }}
                                                        {...register('brand.name')}
                                                    />
                                                </div>
                                                {errors.brand?.name && <span className="text-danger text-xxs mt-1 d-block">{errors.brand.name.message}</span>}
                                            </div>

                                            <div className="form-group text-end">
                                                <label className="text-xs font-weight-bold text-secondary mb-2 d-block">الوصف</label>
                                                <div className="input-group input-group-outline bg-white rounded-3 border">
                                                    <textarea
                                                        rows={4}
                                                        className="form-control ps-3 py-2.5 text-end"
                                                        placeholder="وصف البراند..."
                                                        style={{ direction: 'rtl' }}
                                                        {...register('brand.description')}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-4">
                                            <div className="text-center">
                                                <label className="text-xs font-weight-bold text-secondary mb-2 d-block">شعار البراند</label>
                                                <div
                                                    className="image-picker-premium mx-auto"
                                                    style={{ height: '180px', maxWidth: '200px' }}
                                                    onClick={() => document.getElementById('logo-file-input-edit')?.click()}
                                                >
                                                    {(imagePreview || currentLogoUrl) ? (
                                                        <img
                                                            src={imagePreview || (currentLogoUrl ? BASE_URL + currentLogoUrl : '')}
                                                            alt="Brand Logo"
                                                            className="image-preview-full"
                                                        />
                                                    ) : (
                                                        <div className="text-center p-3">
                                                            <i className="fa fa-camera fa-2x text-light opacity-5 mb-2"></i>
                                                            <p className="text-xxs text-secondary mb-0">اختر شعار</p>
                                                        </div>
                                                    )}
                                                    <input type="file" id="logo-file-input-edit" className="d-none" accept="image/*" onChange={handleImageChange} />
                                                </div>
                                                {(imagePreview || currentLogoUrl) && (
                                                    <button type="button" className="btn btn-link text-danger text-xxs mt-2 p-0" onClick={(e) => { e.stopPropagation(); handleRemoveImage(); }}>
                                                        إزالة الصورة
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* الفئات والارتباطات */}
                            <div className="brand-section-card">
                                <div className="brand-section-header">
                                    <h6 className="mb-0 text-sm font-weight-bold d-flex align-items-center gap-2">
                                        الفئات والارتباطات <i className="fa fa-link" style={{ color: '#e91e63' }}></i>
                                    </h6>
                                </div>
                                <div className="brand-section-body">
                                    {/* 🏷️ Preview Selected Items */}
                                    {selectedDetails.length > 0 && (
                                        <div className="mb-4 text-end">
                                            <label className="text-xs font-weight-bold text-secondary mb-3 d-block">الفئات المختارة حالياً:</label>
                                            <div className="d-flex flex-wrap gap-2 justify-content-start">
                                                {selectedDetails.map((sub) => (
                                                    <div key={sub.id} className="selected-tag" style={{ borderColor: '#e91e6320' }}>
                                                        <span className="ms-2" style={{ fontSize: '1.1rem' }}>{sub.icon}</span>
                                                        <span>{sub.name}</span>
                                                        <i
                                                            className="fa fa-times-circle remove-tag-btn"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                const currentIds = watch('subCategoryIds') || [];
                                                                const filtered = currentIds.filter(id => String(id) !== String(sub.id));
                                                                setValue('subCategoryIds', filtered);
                                                            }}
                                                            title="إزالة"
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
                                    >
                                        <div className="d-flex align-items-center gap-3">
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

                            {/* سجل التدقيق */}
                            {(auditInfo.createdBy || auditInfo.lastModifiedBy) && (
                                <div className="brand-section-card">
                                    <div className="brand-section-header">
                                        <h6 className="mb-0 text-sm font-weight-bold d-flex align-items-center gap-2">
                                            سجل التدقيق <i className="fa fa-history" style={{ color: '#e91e63' }}></i>
                                        </h6>
                                    </div>
                                    <div className="brand-section-body">
                                        <div className="row g-3">
                                            {auditInfo.createdBy && (
                                                <div className="col-md-6">
                                                    <div className="d-flex align-items-center gap-2 p-3 rounded-3" style={{ background: '#f5f3ff', border: '1px solid #ede9fe' }}>
                                                        <div style={{ width: '36px', height: '36px', background: '#ede9fe', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                            <i className="fa fa-user-plus" style={{ fontSize: '14px', color: '#7c3aed' }}></i>
                                                        </div>
                                                        <div>
                                                            <p className="mb-0 text-xs text-secondary">أضافه</p>
                                                            <div className="d-flex align-items-center gap-1">
                                                                {auditInfo.createdById ? (
                                                                    <a href={`/users-management/users-list/${auditInfo.createdById}`} className="text-decoration-none font-weight-bold text-sm" style={{ color: '#4f46e5' }}>{auditInfo.createdBy}</a>
                                                                ) : (
                                                                    <span className="font-weight-bold text-sm text-dark">{auditInfo.createdBy}</span>
                                                                )}
                                                                {auditInfo.createdAt && (
                                                                    <span className="text-secondary opacity-6 text-xs">• {new Date(auditInfo.createdAt).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                            {auditInfo.lastModifiedBy && (
                                                <div className="col-md-6">
                                                    <div className="d-flex align-items-center gap-2 p-3 rounded-3" style={{ background: '#f0fdf4', border: '1px solid #dcfce7' }}>
                                                        <div style={{ width: '36px', height: '36px', background: '#dcfce7', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                            <i className="fa fa-user-edit" style={{ fontSize: '14px', color: '#16a34a' }}></i>
                                                        </div>
                                                        <div>
                                                            <p className="mb-0 text-xs text-secondary">آخر تعديل بواسطة</p>
                                                            <div className="d-flex align-items-center gap-1">
                                                                {auditInfo.lastModifiedById ? (
                                                                    <a href={`/users-management/users-list/${auditInfo.lastModifiedById}`} className="text-decoration-none font-weight-bold text-sm" style={{ color: '#059669' }}>{auditInfo.lastModifiedBy}</a>
                                                                ) : (
                                                                    <span className="font-weight-bold text-sm text-dark">{auditInfo.lastModifiedBy}</span>
                                                                )}
                                                                {auditInfo.lastModifiedAt && (
                                                                    <span className="text-secondary opacity-6 text-xs">• {new Date(auditInfo.lastModifiedAt).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="mt-5 text-center">
                                <button
                                    type="submit"
                                    className="btn btn-primary px-6 py-3 rounded-pill fw-bold shadow-sm"
                                    disabled={isSubmitting}
                                    style={{ minWidth: '280px', background: 'linear-gradient(135deg, #e91e63 0%, #d81b60 100%)', border: 'none' }}
                                >
                                    {isSubmitting ? (
                                        <><span className="spinner-border spinner-border-sm me-2"></span> جاري الحفظ...</>
                                    ) : (
                                        'حفظ وتحديث التغييرات'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            {/* Modal الفئات الفرعية */}
            {showSubModal && (
                <div className="modal-overlay-custom" onClick={() => setShowSubModal(false)}>
                    <div className="modal-content-custom" onClick={e => e.stopPropagation()}>
                        <div className="modal-header-custom" style={{ direction: 'rtl' }}>
                            <div className="d-flex align-items-center gap-3">
                                <div className="p-2.5 rounded-xl border" style={{ borderRadius: '12px', background: 'rgba(233,30,99,0.1)', color: '#e91e63' }}>
                                    <i className="fa fa-th-list"></i>
                                </div>
                                <div className="text-start">
                                    <h5 className="mb-0 font-weight-bold">تحديد الفئات والارتباطات</h5>
                                    <p className="mb-0 text-xs text-secondary">قم بتحديد الفئات الفرعية التي ترغب في ربطها بهذا البراند</p>
                                </div>
                            </div>
                            <button className="btn btn-icon-only color-secondary m-0 bg-light-soft rounded-circle px-2" onClick={() => setShowSubModal(false)}>
                                <i className="fa fa-times"></i>
                            </button>
                        </div>
                        <div className="modal-body-custom">
                            {subCategoryGroups.length > 0 ? (
                                subCategoryGroups.map((group, index) => (
                                    <div key={index} className="category-group-premium">
                                        <div className="category-group-premium-header">
                                            <span style={{ fontSize: '1.4rem' }}>{group.mainCategoryIcon || (group as any).MainCategoryIcon || '📁'}</span>
                                            <div>
                                                <h6 className="mb-0 text-sm font-weight-bold">{group.mainCategoryName}</h6>
                                                <span className="text-xxs text-secondary">يحتوي على {group.subCategories.length} فئة فرعية</span>
                                            </div>
                                        </div>
                                        <div className="sub-cat-grid-premium">
                                            {group.subCategories.map((sub) => {
                                                const isChecked = localSubIds.map(String).includes(String(sub.id));
                                                return (
                                                    <div
                                                        key={sub.id}
                                                        className={`sub-cat-item-premium ${isChecked ? 'selected' : ''}`}
                                                        onClick={() => {
                                                            if (isChecked) {
                                                                setLocalSubIds(localSubIds.filter(id => String(id) !== String(sub.id)));
                                                            } else {
                                                                setLocalSubIds([...localSubIds, sub.id]);
                                                            }
                                                        }}
                                                    >
                                                        <div className="d-flex align-items-center gap-2 truncate-text" style={{ maxWidth: '140px' }}>
                                                            <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>{sub.icon || (sub as any).Icon || '🏷️'}</span>
                                                            <span className="text-xs font-weight-bold text-truncate">{sub.name}</span>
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
                                    <i className="fa fa-search fa-3x text-light mb-3"></i>
                                    <h6 className="text-secondary">لم نجد أي بيانات للفئات</h6>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer-custom">
                            <div className="me-auto text-start">
                                <span className="text-xs text-secondary font-weight-bold d-block">إجمالي المختار:</span>
                                <span className="text-sm font-weight-bold text-primary" style={{ color: '#e91e63 !important' }}>{localSubIds.length} فئات فرعية</span>
                            </div>
                            <button className="btn btn-light btn-sm rounded-pill px-4 m-0" onClick={() => setShowSubModal(false)}>إلغاء</button>
                            <button
                                className="save-btn-premium btn-sm px-5 m-0"
                                style={{ padding: '0.6rem 2.5rem' }}
                                onClick={() => {
                                    setValue('subCategoryIds', localSubIds);
                                    setShowSubModal(false);
                                }}
                            >
                                موافق، تم التحديد
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}