import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import * as CategoryApi from '../api/CategoryApi'
import Swal from 'sweetalert2'
import IconPicker from '../components/IconPicker'
import MainCategoryIconPicker from '../components/MainCategoryIconPicker'
import ChipLoader from "../components/ChipLoader";


// ============================================
// الواجهات (Interfaces)
// ============================================
interface SubCategory {
    id?: number
    name: string
    icon?: string
    isActive: boolean
    // Audit Fields
    createdBy?: string
    createdById?: string
    createdAt?: string
    lastModifiedBy?: string
    lastModifiedById?: string
    lastModifiedAt?: string
}

interface Category {
    id: number
    name: string
    icon?: string
    isActive: boolean
    subCategories: SubCategory[]
    // Audit Fields
    createdBy?: string
    createdById?: string
    createdAt?: string
    lastModifiedBy?: string
    lastModifiedById?: string
    lastModifiedAt?: string
}

// ============================================
// مخططات التحقق (Zod Schemas)
// ============================================
const mainCategorySchema = z.object({
    name: z.string().min(1, 'اسم الفئة مطلوب').min(2, 'يجب أن يكون الاسم حرفين على الأقل'),
    icon: z.string().optional(), // أيقونة الفئة الرئيسية
    isActive: z.boolean(),
})

const subCategorySchema = z.object({
    name: z.string().min(1, 'اسم الفئة الفرعية مطلوب').min(2, 'يجب أن يكون الاسم حرفين على الأقل'),
    icon: z.string().optional(), // أيقونة الفئة الفرعية
    isActive: z.boolean(),
})

type MainCategoryFormValues = z.infer<typeof mainCategorySchema>;
type SubCategoryFormValues = z.infer<typeof subCategorySchema> & { id?: number };

// ============================================
// مكون فرعي: نموذج تعديل الفئة الفرعية
// SubCategoryEditForm
// ============================================
// هذا المكون ضروري لاستخدام useForm لكل صف بشكل مستقل
const SubCategoryEditForm = ({
    sub,
    onSave,
    onCancel,
    subIcon,
    onIconChange
}: {
    sub: SubCategory;
    onSave: (values: SubCategoryFormValues) => Promise<void>;
    onCancel: () => void;
    subIcon: string;
    onIconChange: (icon: string) => void;
}) => {
    const [showIconPicker, setShowIconPicker] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting }
    } = useForm<SubCategoryFormValues>({
        resolver: zodResolver(subCategorySchema),
        defaultValues: {
            id: sub.id,
            name: sub.name,
            isActive: sub.isActive
        }
    });

    return (
        <>
            {/* عمود # */}
            <td className="ps-3 align-middle">
                <span className="badge badge-sm bg-gradient-info">#</span>
            </td>

            {/* عمود اسم الفئة الفرعية + أيقونة صغيرة بجانبه */}
            <td className="align-middle">
                <div className="d-flex align-items-center gap-2">
                    {/* زر الأيقونة الصغير - ينقر لفتح الـ picker */}
                    <button
                        type="button"
                        onClick={() => setShowIconPicker(prev => !prev)}
                        style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '8px',
                            border: showIconPicker ? '1.5px solid #4f46e5' : '1.5px dashed #94a3b8',
                            background: showIconPicker ? '#eff0fe' : '#f8fafc',
                            cursor: 'pointer',
                            fontSize: '1.2rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            padding: 0,
                            transition: 'all 0.2s',
                        }}
                        title="انقر لتغيير الأيقونة"
                    >
                        {subIcon || '❓'}
                    </button>

                    {/* إنبوت الاسم */}
                    <div style={{ flex: 1 }}>
                        <input
                            type="text"
                            className={`form-control form-control-sm ${errors.name ? 'is-invalid' : ''}`}
                            placeholder="اسم الفئة الفرعية"
                            style={{
                                border: errors.name ? '1.5px solid #ef4444' : '1.5px solid #4f46e5',
                                backgroundColor: '#fff',
                                boxShadow: errors.name ? 'none' : '0 0 0 3px rgba(79,70,229,0.1)',
                                fontWeight: '600',
                                fontSize: '0.85rem',
                                borderRadius: '8px',
                            }}
                            {...register('name')}
                        />
                        {errors.name && (
                            <small className="text-danger d-block mt-1">
                                <i className="fa fa-exclamation-circle me-1"></i>
                                {errors.name.message}
                            </small>
                        )}
                    </div>
                </div>

                {/* منتقي الأيقونة - يظهر عند النقر على الزر الصغير */}
                {showIconPicker && (
                    <div style={{ marginTop: '8px' }}>
                        <IconPicker
                            selectedIcon={subIcon}
                            onSelectIcon={(icon) => {
                                onIconChange(icon);
                                setShowIconPicker(false);
                            }}
                        />
                    </div>
                )}
            </td>

            {/* عمود الحالة */}
            <td className="align-middle text-center">
                <div className="form-check form-switch mb-0 d-flex justify-content-center">
                    <input
                        type="checkbox"
                        className="form-check-input"
                        style={{ cursor: 'pointer' }}
                        {...register('isActive')}
                    />
                </div>
            </td>

            {/* عمود سجل التدقيق - يعرض البيانات القديمة عادي */}
            <td className="align-middle" style={{ fontSize: '0.72rem' }}>
                {sub.createdBy && (
                    <div className="d-flex align-items-center gap-1 mb-1">
                        <div style={{ width: '18px', height: '18px', background: '#ede9fe', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <i className="fa fa-user-plus" style={{ fontSize: '8px', color: '#7c3aed' }}></i>
                        </div>
                        {sub.createdById ? (
                            <a href={`/users-management/users-list/${sub.createdById}`} className="text-decoration-none font-weight-bold" style={{ color: '#4f46e5' }}>{sub.createdBy}</a>
                        ) : (
                            <span className="font-weight-bold text-dark">{sub.createdBy}</span>
                        )}
                        {sub.createdAt && <span className="text-secondary opacity-6">• {new Date(sub.createdAt).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                    </div>
                )}
                {sub.lastModifiedBy && (
                    <div className="d-flex align-items-center gap-1">
                        <div style={{ width: '18px', height: '18px', background: '#dcfce7', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <i className="fa fa-user-edit" style={{ fontSize: '8px', color: '#16a34a' }}></i>
                        </div>
                        {sub.lastModifiedById ? (
                            <a href={`/users-management/users-list/${sub.lastModifiedById}`} className="text-decoration-none font-weight-bold" style={{ color: '#059669' }}>{sub.lastModifiedBy}</a>
                        ) : (
                            <span className="font-weight-bold text-dark">{sub.lastModifiedBy}</span>
                        )}
                        {sub.lastModifiedAt && <span className="text-secondary opacity-6">• {new Date(sub.lastModifiedAt).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                    </div>
                )}
                {!sub.createdBy && !sub.lastModifiedBy && <span className="text-secondary opacity-5">—</span>}
            </td>

            {/* عمود الإجراءات - أزرار حفظ وإلغاء جنب بعض */}
            <td className="align-middle text-center">
                <div className="d-flex flex-row align-items-center justify-content-center gap-1">
                    <button
                        type="button"
                        className="btn btn-link text-success text-sm mb-0 px-2 font-weight-bold"
                        onClick={handleSubmit((data) => onSave({ ...data, id: sub.id }))}
                        disabled={isSubmitting}
                        title="حفظ"
                    >
                        {isSubmitting ? (
                            <><span className="spinner-border spinner-border-sm" style={{ width: '10px', height: '10px' }}></span></>
                        ) : (
                            <>حفظ<i className="fa fa-check me-1"></i></>
                        )}
                    </button>
                    <span className="text-secondary opacity-4">|</span>
                    <button
                        type="button"
                        className="btn btn-link text-danger text-sm mb-0 px-2 font-weight-bold"
                        onClick={onCancel}
                        title="إلغاء"
                    >
                        إلغاء <i className="fa fa-times me-1"></i>
                    </button>
                </div>
            </td>

        </>
    );
};


// ============================================
// المكون الرئيسي: EditCategoryPage
// ============================================

export default function EditCategoryPage() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [category, setCategory] = useState<Category | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    // حالات التعديل
    const [isEditingMain, setIsEditingMain] = useState(false)
    const [editingSubIndex, setEditingSubIndex] = useState<number | null>(null)
    const [showAddSubForm, setShowAddSubForm] = useState(false)

    // حالات الأيقونات
    const [mainCategoryIcon, setMainCategoryIcon] = useState<string>('') // أيقونة الفئة الرئيسية
    const [subCategoryIcons, setSubCategoryIcons] = useState<Record<number, string>>({}) // أيقونات الفئات الفرعية
    const [newSubIcon, setNewSubIcon] = useState<string>('') // أيقونة الفئة الفرعية الجديدة

    // ============================================
    // Forms setup for Main Category and Add Sub Category
    // ============================================
    const mainForm = useForm<MainCategoryFormValues>({
        resolver: zodResolver(mainCategorySchema),
        defaultValues: { name: '', isActive: true }
    });

    const addSubForm = useForm<SubCategoryFormValues>({
        resolver: zodResolver(subCategorySchema),
        defaultValues: { name: '', isActive: true }
    });


    // ============================================
    // جلب بيانات الفئة (قابل لإعادة الاستدعاء)
    // ============================================
    const fetchCategory = useCallback(async (silent = false) => {
        if (!silent) setIsLoading(true)
        try {
            const data = await CategoryApi.getMainCategoryById(id!)

            if (data) {
                const categoryData: Category = {
                    id: data.id ?? data.Id ?? data.ID,
                    name: data.name ?? data.Name ?? '',
                    icon: data.icon ?? data.Icon ?? '',
                    isActive: data.isActive ?? data.IsActive ?? true,
                    createdBy: data.createdBy ?? data.CreatedBy,
                    createdById: data.createdById ?? data.CreatedById,
                    createdAt: data.createdAt ?? data.CreatedAt,
                    lastModifiedBy: data.lastModifiedBy ?? data.LastModifiedBy,
                    lastModifiedById: data.lastModifiedById ?? data.LastModifiedById,
                    lastModifiedAt: data.lastModifiedAt ?? data.LastModifiedAt,
                    subCategories: Array.isArray(data.subCategories || data.SubCategories)
                        ? (data.subCategories || data.SubCategories).map((sub: any) => ({
                            id: sub.id ?? sub.Id ?? sub.ID,
                            name: sub.name ?? sub.Name ?? '',
                            icon: sub.icon ?? sub.Icon ?? '',
                            isActive: sub.isActive ?? sub.IsActive ?? true,
                            createdBy: sub.createdBy ?? sub.CreatedBy,
                            createdById: sub.createdById ?? sub.CreatedById,
                            createdAt: sub.createdAt ?? sub.CreatedAt,
                            lastModifiedBy: sub.lastModifiedBy ?? sub.LastModifiedBy,
                            lastModifiedById: sub.lastModifiedById ?? sub.LastModifiedById,
                            lastModifiedAt: sub.lastModifiedAt ?? sub.LastModifiedAt,
                        }))
                        : []
                }
                setCategory(categoryData)
                setMainCategoryIcon(categoryData.icon || '')

                const icons: Record<number, string> = {}
                categoryData.subCategories.forEach((sub, idx) => {
                    if (sub.icon) icons[idx] = sub.icon
                })
                setSubCategoryIcons(icons)

                mainForm.reset({
                    name: categoryData.name,
                    icon: categoryData.icon,
                    isActive: categoryData.isActive
                });
            } else {
                throw new Error('No valid data received')
            }
        } catch (error) {
            console.error('خطأ في جلب البيانات:', error)
            if (!silent) {
                Swal.fire({
                    title: 'خطأ',
                    text: 'تعذر تحميل بيانات الفئة',
                    icon: 'error',
                    confirmButtonText: 'موافق'
                }).then(() => navigate('/categories'))
            }
        } finally {
            if (!silent) setIsLoading(false)
        }
    }, [id, navigate, mainForm])

    useEffect(() => {
        if (id) fetchCategory()
    }, [id, fetchCategory])

    // ============================================
    // تحديث الفئة الرئيسية
    // ============================================
    const handleUpdateMainCategory = async (values: MainCategoryFormValues) => {
        try {
            await CategoryApi.saveMainCategory({
                ID: id ? parseInt(id) : 0,
                Name: values.name,
                Icon: mainCategoryIcon || "",
                IsActive: values.isActive,
                SubCategories: []
            })

            setIsEditingMain(false)
            // نجلب البيانات المحدثة بصمت في الخلفية لتحديث audit fields فوراً
            await fetchCategory(true)

            Swal.fire({
                title: "تم التحديث بنجاح",
                text: "تم تحديث بيانات الفئة الرئيسية في قاعدة البيانات.",
                icon: "success",
                confirmButtonText: "حسناً",
            });

        } catch (error: any) {
            Swal.fire({
                title: 'خطأ!',
                text: error?.response?.data?.message || 'حدث خطأ أثناء التحديث',
                icon: 'error',
                confirmButtonText: 'موافق',
            })
        }
    }

    // ============================================
    // تحديث فئة فرعية
    // ============================================
    const handleUpdateSubCategory = async (values: SubCategoryFormValues, index: number) => {
        try {
            // استخدام الـ Unified Endpoint لدمج التعديلات
            await CategoryApi.saveMainCategory({
                ID: id ? parseInt(id) : 0,
                Name: category?.name || "",
                Icon: category?.icon || "",
                IsActive: category?.isActive ?? true,
                SubCategories: [
                    {
                        ID: values.id || 0,
                        Name: values.name,
                        Icon: subCategoryIcons[index] || "",
                        IsActive: values.isActive
                    }
                ]
            })

            setEditingSubIndex(null)
            // نجلب البيانات المحدثة بصمت لتحديث audit fields فوراً
            await fetchCategory(true)

            const Toast = Swal.mixin({
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
            })
            Toast.fire({ icon: 'success', title: 'تم تحديث الفئة الفرعية بنجاح' })
        } catch (error: any) {
            Swal.fire({
                title: 'خطأ!',
                text: error?.response?.data?.message || 'حدث خطأ أثناء التحديث',
                icon: 'error',
            })
        }
    }

    // ============================================
    // إضافة فئة فرعية
    // ============================================
    const handleAddSubCategory = async (values: SubCategoryFormValues) => {
        try {
            // استخدام الـ Unified Endpoint لإضافة فئة فرعية
            await CategoryApi.saveMainCategory({
                ID: id ? parseInt(id) : 0,
                Name: category?.name || "",
                Icon: category?.icon || "",
                IsActive: category?.isActive ?? true,
                SubCategories: [
                    {
                        ID: 0,
                        Name: values.name,
                        Icon: newSubIcon || "",
                        IsActive: values.isActive
                    }
                ]
            })

            setShowAddSubForm(false)
            setNewSubIcon('')
            addSubForm.reset();
            // نجلب البيانات المحدثة بصمت — هيجيب الـ ID الجديد + audit fields تلقائياً
            await fetchCategory(true)

            const Toast = Swal.mixin({
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
            })
            Toast.fire({ icon: 'success', title: 'تم إضافة الفئة الفرعية بنجاح' })

        } catch (error: any) {
            Swal.fire({
                title: 'خطأ!',
                text: error?.response?.data?.message || 'حدث خطأ أثناء الإضافة',
                icon: 'error',
            })
        }
    }

    // ============================================
    // حذف فئة فرعية (لا يحتاج فورم)
    // ============================================
    const handleDeleteSubCategory = async (subCategory: SubCategory) => {
        const result = await Swal.fire({
            title: 'هل أنت متأكد؟',
            html: `سيتم حذف الفئة الفرعية <strong>"${subCategory.name}"</strong> نهائياً<br/>لن تتمكن من التراجع عن هذا الإجراء!`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'نعم، احذفها!',
            cancelButtonText: 'إلغاء'
        })

        if (result.isConfirmed) {
            try {
                await CategoryApi.deleteSubCategory(subCategory.id!)

                // نجلب البيانات المحدثة بصمت بعد الحذف
                await fetchCategory(true)

                const Toast = Swal.mixin({
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                })
                Toast.fire({ icon: 'success', title: `تم حذف "${subCategory.name}" بنجاح` })
            } catch (error: any) {
                Swal.fire({
                    title: 'خطأ!',
                    text: error?.response?.data?.message || 'حدث خطأ أثناء الحذف',
                    icon: 'error',
                })
            }
        }
    }

    // ============================================
    // حذف الفئة الرئيسية (لا يحتاج فورم)
    // ============================================
    const handleDeleteMainCategory = async () => {
        const result = await Swal.fire({
            title: 'هل أنت متأكد؟',
            html: `سيتم حذف الفئة <strong>"${category?.name}"</strong> وجميع الفئات الفرعية التابعة لها نهائياً<br/>لن تتمكن من التراجع عن هذا الإجراء!`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'نعم، احذفها!',
            cancelButtonText: 'إلغاء'
        })

        if (result.isConfirmed) {
            try {
                await CategoryApi.deleteMainCategory(id!)

                Swal.fire({
                    title: 'تم الحذف!',
                    text: 'تم حذف الفئة بنجاح.',
                    icon: 'success',
                    confirmButtonText: 'موافق'
                }).then(() => {
                    navigate('/categories')
                })
            } catch (error: any) {
                Swal.fire({
                    title: 'خطأ!',
                    text: error?.response?.data?.message || 'حدث خطأ أثناء محاولة الحذف',
                    icon: 'error',
                })
            }
        }
    }

    if (isLoading) {
        return (
            <div className="container-fluid py-4">
                <div className="row">
                    <div className="col-12">
                        <div className="card">
                            <div className="card-body text-center py-5">
                                <ChipLoader visible={isLoading} pageName="تعديل الفئة" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (!category) {
        return null
    }

    return (
        <div className="container-fluid py-4">
            <div className="row">
                <div className="col-12">

                    {/* العنوان */}
                    <div className="d-flex align-items-center mb-4">
                        <button
                            className="btn btn-icon btn-3 btn-outline-secondary me-3"
                            onClick={() => navigate('/categories')}
                        >
                            <span className="btn-inner--icon"><i className="fa fa-arrow-right"></i></span>
                        </button>
                        <div>
                            <h4 className="mb-0 font-weight-bolder mx-3">تعديل الفئة</h4>
                            <p className="text-sm text-muted mb-0 mx-3">إدارة بيانات الفئة الرئيسية والفئات الفرعية</p>
                        </div>
                    </div>

                    {/* ============================================ */}
                    {/* بيانات الفئة الرئيسية */}
                    {/* ============================================ */}
                    <div className="card mb-4 shadow-sm">
                        <div className="card-header p-3 bg-gradient-primary">
                            <div className="d-flex align-items-center justify-content-between center">
                                <div className="d-flex align-items-center ">
                                    <h6 className="mb-0 text-white font-weight-bolder">الفئة الرئيسية</h6>
                                    <i className="fa fa-tag text-white text-xl me-2"></i>
                                </div>
                                {!isEditingMain && (
                                    <button
                                        className="btn btn-sm btn-white mb-0 font-weight-bold"
                                        onClick={() => setIsEditingMain(true)}
                                    >
                                        تعديل
                                        <i className="fa fa-edit me-2"></i>
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="card-body p-4">
                            {isEditingMain ? (
                                <form onSubmit={mainForm.handleSubmit(handleUpdateMainCategory)}>
                                    <div className="row g-3">

                                        {/* اسم الفئة */}
                                        <div className="col-md-8">
                                            <label className="form-label text-sm font-weight-bold mb-1">
                                                اسم الفئة <span className="text-danger">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                className={`form-control form-control-lg ${mainForm.formState.errors.name ? 'is-invalid' : ''}`}
                                                placeholder="أدخل اسم الفئة..."
                                                style={{
                                                    border: mainForm.formState.errors.name ? '2px solid #ef4444' : '2px solid #d1d5db',
                                                    borderRadius: '8px',
                                                    backgroundColor: '#ffffff',
                                                    padding: '0.6rem 1rem',
                                                    fontSize: '1rem',
                                                    color: '#374151',
                                                    boxShadow: 'none',
                                                    outline: 'none',
                                                }}
                                                {...mainForm.register('name')}
                                            />

                                            {mainForm.formState.errors.name && (
                                                <div className="invalid-feedback">
                                                    {mainForm.formState.errors.name.message}
                                                </div>
                                            )}
                                        </div>

                                        {/* حالة الفئة */}
                                        <div className="col-md-4 d-flex flex-column justify-content-end">
                                            <label className="form-label text-sm font-weight-bold mb-1">الحالة</label>
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="form-check form-switch mb-0">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        id="main-active"
                                                        style={{ width: '2.5rem', height: '1.3rem', cursor: 'pointer' }}
                                                        {...mainForm.register('isActive')}
                                                    />
                                                </div>
                                                <span className={`badge ${mainForm.watch('isActive') ? 'bg-success' : 'bg-secondary'}`}
                                                    style={{ fontSize: '0.78rem' }}>
                                                    {mainForm.watch('isActive') ? 'مفعّل' : 'معطّل'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* أيقونة الفئة */}
                                        <div className="col-12">
                                            <label className="form-label text-sm font-weight-bold mb-1">أيقونة الفئة</label>
                                            <MainCategoryIconPicker
                                                selectedIcon={mainCategoryIcon}
                                                onSelectIcon={setMainCategoryIcon}
                                            />
                                        </div>

                                        {/* الأزرار */}
                                        <div className="col-12 d-flex justify-content-center gap-2 pt-2 border-top mt-1">
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary mb-0"
                                                onClick={() => {
                                                    setIsEditingMain(false);
                                                    mainForm.reset({ name: category.name, isActive: category.isActive });
                                                }}
                                            >
                                                إلغاء<i className="fa fa-times me-1"></i>
                                            </button>
                                            <button
                                                type="submit"
                                                className="btn btn-success mb-0"
                                                disabled={mainForm.formState.isSubmitting}
                                            >
                                                {mainForm.formState.isSubmitting
                                                    ? <><span className="spinner-border spinner-border-sm me-1"></span>حفظ...</>
                                                    : <>حفظ التعديلات<i className="fa fa-check me-1"></i></>}
                                            </button>
                                        </div>

                                    </div>
                                </form>




                            ) : (
                                <div className="row">
                                    <div className="col-md-8">
                                        <div className="info-item">
                                            <label className="text-xs text-uppercase text-secondary font-weight-bolder mb-2">
                                                اسم الفئة
                                                <i className="fa fa-font me-1"></i>
                                            </label>
                                            <div className="d-flex align-items-center gap-2">
                                                {category.icon && (
                                                    <span style={{ fontSize: '2rem' }}>{category.icon}</span>
                                                )}
                                                <h5 className="mb-0 font-weight-bold">{category.name}</h5>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-md-4">
                                        <div className="info-item">
                                            <label className="text-xs text-uppercase text-secondary font-weight-bolder mb-2">
                                                الحالة
                                                <i className="fa fa-toggle-on me-1"></i>
                                            </label>
                                            <div>
                                                {category.isActive ? (
                                                    <span className="badge bg-gradient-success px-3 py-2">
                                                        <i className="fa fa-check-circle me-1"></i>
                                                        مفعل
                                                    </span>
                                                ) : (
                                                    <span className="badge bg-gradient-secondary px-3 py-2">
                                                        <i className="fa fa-times-circle me-1"></i>
                                                        غير مفعل
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Audit Row for Main Category */}
                                    {(category.createdBy || category.lastModifiedBy) && (
                                        <div className="col-12 mt-3 pt-3 border-top">
                                            <div className="d-flex align-items-center gap-4 flex-wrap">
                                                {category.createdBy && (
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div className="d-flex align-items-center justify-content-center rounded-2" style={{ width: '26px', height: '26px', background: 'linear-gradient(135deg, #667eea, #764ba2)', flexShrink: 0 }}>
                                                            <i className="fa fa-user-plus text-white" style={{ fontSize: '10px' }}></i>
                                                        </div>
                                                        <div>
                                                            <p className="mb-0 text-xxs text-secondary">أُنشئ بواسطة</p>
                                                            <div className="d-flex align-items-center gap-1">
                                                                {category.createdById ? (
                                                                    <a href={`/users-management/users-list/${category.createdById}`} className="text-sm font-weight-bold text-decoration-none" style={{ color: '#4f46e5' }}>
                                                                        {category.createdBy}
                                                                    </a>
                                                                ) : (
                                                                    <span className="text-sm font-weight-bold text-dark">{category.createdBy}</span>
                                                                )}
                                                                {category.createdAt && (
                                                                    <span className="text-xxs text-secondary opacity-7">
                                                                        • {new Date(category.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                                {category.lastModifiedBy && (
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div className="d-flex align-items-center justify-content-center rounded-2" style={{ width: '26px', height: '26px', background: 'linear-gradient(135deg, #11998e, #38ef7d)', flexShrink: 0 }}>
                                                            <i className="fa fa-user-edit text-white" style={{ fontSize: '10px' }}></i>
                                                        </div>
                                                        <div>
                                                            <p className="mb-0 text-xxs text-secondary">آخر تعديل بواسطة</p>
                                                            <div className="d-flex align-items-center gap-1">
                                                                {category.lastModifiedById ? (
                                                                    <a href={`/users-management/users-list/${category.lastModifiedById}`} className="text-sm font-weight-bold text-decoration-none" style={{ color: '#059669' }}>
                                                                        {category.lastModifiedBy}
                                                                    </a>
                                                                ) : (
                                                                    <span className="text-sm font-weight-bold text-dark">{category.lastModifiedBy}</span>
                                                                )}
                                                                {category.lastModifiedAt && (
                                                                    <span className="text-xxs text-secondary opacity-7">
                                                                        • {new Date(category.lastModifiedAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    <div className="col-md-12 mt-3 pt-3 border-top text-center">
                                        <button
                                            className="btn btn-outline-danger mb-0 center"
                                            onClick={handleDeleteMainCategory}
                                        >
                                            حذف الفئة
                                            <i className="fa fa-trash me-3"></i>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ============================================ */}
                    {/* الفئات الفرعية */}
                    {/* ============================================ */}
                    <div className="card shadow-sm">
                        <div className="card-header p-3 bg-gradient-dark">
                            <div className="d-flex align-items-center justify-content-between">
                                <div className="d-flex align-items-center">
                                    <span className="badge bg-white text-dark ms-2 px-2 py-1">
                                        {category.subCategories.length}
                                    </span>
                                    <h6 className="mb-0 text-white font-weight-bolder">الفئات الفرعية</h6>
                                    <i className="fa fa-list text-white text-xl me-2"></i>
                                </div>
                                {!showAddSubForm && (
                                    <button
                                        className="btn btn-sm btn-white mb-0 font-weight-bold"
                                        onClick={() => setShowAddSubForm(true)}
                                    >
                                        إضافة فئة فرعية
                                        <i className="fa fa-plus me-2"></i>
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="card-body p-4">

                            {/* نموذج إضافة فئة فرعية */}
                            {showAddSubForm && (
                                <>
                                    {/* الخلفية الداكنة للنموذج المنبثق (Modal Backdrop) */}
                                    <div className="modal-backdrop fade show" onClick={() => setShowAddSubForm(false)} style={{ zIndex: 1040 }}></div>

                                    {/* نافذة النموذج المنبثق (Modal) */}
                                    <div
                                        className="modal fade show d-block"
                                        tabIndex={-1}
                                        role="dialog"
                                        aria-modal={true}
                                        style={{ zIndex: 1050 }}
                                    >
                                        <div className="modal-dialog modal-md modal-dialog-centered" role="document">
                                            <div className="modal-content modal-content-professional">

                                                {/* رأس النموذج (Header) */}
                                                <div className="modal-header modal-header-professional">
                                                    <div className="d-flex align-items-center">
                                                        <div className="modal-icon-wrapper me-3">
                                                            <i className="fa fa-tag"></i>
                                                        </div>
                                                        <div>
                                                            <h5 className="modal-title mb-0">إضافة فئة فرعية جديدة</h5>
                                                            <p className="text-xs text-white mb-0" style={{ opacity: 0.9 }}>
                                                                أدخل التفاصيل لإضافة فئة فرعية جديدة
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <button type="button" className="btn-close-modal" onClick={() => setShowAddSubForm(false)} aria-label="إغلاق">
                                                        <i className="fa fa-times"></i>
                                                    </button>
                                                </div>

                                                <form onSubmit={addSubForm.handleSubmit(handleAddSubCategory)}>

                                                    {/* جسم النموذج (Body) */}
                                                    <div className="modal-body modal-body-professional">
                                                        <div className="row">

                                                            {/* حقل اسم الفئة الفرعية */}
                                                            <div className="col-md-7">
                                                                <div className="form-group mb-0">
                                                                    <label className="form-control-label font-weight-bold mb-2">
                                                                        اسم الفئة الفرعية <span className="text-danger">*</span>
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        className={`form-control ${addSubForm.formState.errors.name ? 'is-invalid' : ''}`}
                                                                        placeholder="أدخل اسم الفئة الفرعية"
                                                                        {...addSubForm.register('name')}
                                                                    />
                                                                    {addSubForm.formState.errors.name && (
                                                                        <small className="text-danger d-block mt-1">{addSubForm.formState.errors.name.message}</small>
                                                                    )}
                                                                </div>

                                                                <div className="form-group mt-3">
                                                                    <label className="form-control-label font-weight-bold mb-2">
                                                                        أيقونة الفئة الفرعية
                                                                    </label>
                                                                    <IconPicker
                                                                        selectedIcon={newSubIcon}
                                                                        onSelectIcon={setNewSubIcon}
                                                                    />
                                                                </div>
                                                            </div>

                                                            {/* حقل حالة التفعيل - تم تعديل التباعد الرأسي هنا */}
                                                            <div className="col-md-5">
                                                                <div className="form-group mb-0">
                                                                    {/* 💡 تم تغيير mb-2 إلى mb-0 لوضع الزر تحته مباشرة */}
                                                                    <label className="form-control-label font-weight-bold mb-0">
                                                                        {addSubForm.watch('isActive') ? (
                                                                            <span className="text-success">مفعل</span>
                                                                        ) : (
                                                                            <span className="text-secondary">غير مفعل</span>
                                                                        )}
                                                                    </label>

                                                                    {/* 💡 تم تغيير mt-1 إلى mt-0 لتقليل الفراغ */}
                                                                    <div className="form-check form-switch ps-0 mt-0">
                                                                        <input
                                                                            type="checkbox"
                                                                            className="form-check-input ms-0"
                                                                            id="new-sub-active"
                                                                            {...addSubForm.register('isActive')}
                                                                        />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* تذييل النموذج (Footer) - يحتوي على أزرار الإلغاء والإضافة */}
                                                    <div className="modal-footer modal-footer-professional">
                                                        <button
                                                            type="button"
                                                            className="btn btn-light btn-sm"
                                                            onClick={() => setShowAddSubForm(false)}
                                                            disabled={addSubForm.formState.isSubmitting}
                                                        >
                                                            <i className="fa fa-times ms-2"></i>
                                                            إلغاء
                                                        </button>
                                                        <button
                                                            type="submit"
                                                            className="btn btn-success btn-sm"
                                                            disabled={addSubForm.formState.isSubmitting}
                                                        >
                                                            {addSubForm.formState.isSubmitting ? (
                                                                <>
                                                                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                                                    <span className="ms-2">جاري الإضافة...</span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <i className="fa fa-plus ms-2"></i>
                                                                    إضافة الفئة
                                                                </>
                                                            )}
                                                        </button>
                                                    </div>
                                                </form>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                            {/* قائمة الفئات الفرعية */}
                            {category.subCategories.length > 0 ? (
                                <div className="table-responsive">
                                    <table className="table table-hover align-items-center mb-0">
                                        <thead className="thead-light">
                                            <tr>
                                                <th className="text-uppercase text-secondary text-xs font-weight-bolder opacity-7 ps-3" style={{ width: '60px' }}>#</th>
                                                <th className="text-uppercase text-secondary text-xs font-weight-bolder opacity-7">اسم الفئة الفرعية</th>
                                                <th className="text-uppercase text-secondary text-xs font-weight-bolder opacity-7 text-center" style={{ width: '120px' }}>الحالة</th>
                                                <th className="text-uppercase text-secondary text-xs font-weight-bolder opacity-7" style={{ width: '220px' }}>سجل التدقيق</th>
                                                <th className="text-uppercase text-secondary text-xs font-weight-bolder opacity-7 text-center" style={{ width: '150px' }}>الإجراءات</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {category.subCategories.map((sub, index) => (
                                                <tr key={index}>
                                                    {editingSubIndex === index ? (
                                                        <SubCategoryEditForm
                                                            sub={sub}
                                                            onSave={(values) => handleUpdateSubCategory(values, index)}
                                                            onCancel={() => setEditingSubIndex(null)}
                                                            subIcon={subCategoryIcons[index] || ''}
                                                            onIconChange={(icon) => {
                                                                setSubCategoryIcons(prev => ({ ...prev, [index]: icon }));
                                                            }}
                                                        />
                                                    ) : (
                                                        <>
                                                            <td className="ps-3">
                                                                <span className="badge badge-sm bg-gradient-secondary">{index + 1}</span>
                                                            </td>
                                                            <td>
                                                                <div className="d-flex align-items-center gap-2">
                                                                    {sub.icon && (
                                                                        <span style={{ fontSize: '1.5rem' }}>{sub.icon}</span>
                                                                    )}
                                                                    <h6 className="mb-0 text-sm font-weight-bold">{sub.name}</h6>
                                                                </div>
                                                            </td>
                                                            <td className="align-middle text-center">
                                                                {sub.isActive ? (
                                                                    <span className="badge bg-gradient-success px-3 py-2">
                                                                        <i className="fa fa-check-circle me-1"></i>
                                                                        مفعل
                                                                    </span>
                                                                ) : (
                                                                    <span className="badge bg-gradient-secondary px-3 py-2">
                                                                        <i className="fa fa-times-circle me-1"></i>
                                                                        غير مفعل
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="align-middle" style={{ fontSize: '0.72rem' }}>
                                                                {sub.createdBy && (
                                                                    <div className="d-flex align-items-center gap-1 mb-1">
                                                                        <div style={{ width: '18px', height: '18px', background: '#ede9fe', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                                            <i className="fa fa-user-plus" style={{ fontSize: '8px', color: '#7c3aed' }}></i>
                                                                        </div>
                                                                        {sub.createdById ? (
                                                                            <a href={`/users-management/users-list/${sub.createdById}`} className="text-decoration-none font-weight-bold" style={{ color: '#4f46e5' }}>{sub.createdBy}</a>
                                                                        ) : (
                                                                            <span className="font-weight-bold text-dark">{sub.createdBy}</span>
                                                                        )}
                                                                        {sub.createdAt && <span className="text-secondary opacity-6">• {new Date(sub.createdAt).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                                                                    </div>
                                                                )}
                                                                {sub.lastModifiedBy && (
                                                                    <div className="d-flex align-items-center gap-1">
                                                                        <div style={{ width: '18px', height: '18px', background: '#dcfce7', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                                                            <i className="fa fa-user-edit" style={{ fontSize: '8px', color: '#16a34a' }}></i>
                                                                        </div>
                                                                        {sub.lastModifiedById ? (
                                                                            <a href={`/users-management/users-list/${sub.lastModifiedById}`} className="text-decoration-none font-weight-bold" style={{ color: '#059669' }}>{sub.lastModifiedBy}</a>
                                                                        ) : (
                                                                            <span className="font-weight-bold text-dark">{sub.lastModifiedBy}</span>
                                                                        )}
                                                                        {sub.lastModifiedAt && <span className="text-secondary opacity-6">• {new Date(sub.lastModifiedAt).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric', year: 'numeric' })}</span>}
                                                                    </div>
                                                                )}
                                                                {!sub.createdBy && !sub.lastModifiedBy && <span className="text-secondary opacity-5">—</span>}
                                                            </td>
                                                            <td className="align-middle text-center">
                                                                <button
                                                                    className="btn btn-link text-primary text-sm mb-0 px-3 font-weight-bold"
                                                                    onClick={() => setEditingSubIndex(index)}
                                                                    title="تعديل"
                                                                >
                                                                    تعديل
                                                                    <i className="fa fa-edit me-1"></i>
                                                                </button>
                                                                <button
                                                                    className="btn btn-link text-danger text-sm mb-0 px-3 font-weight-bold"
                                                                    onClick={() => handleDeleteSubCategory(sub)}
                                                                    title="حذف"
                                                                >
                                                                    حذف
                                                                    <i className="fa fa-trash me-1"></i>
                                                                </button>
                                                            </td>
                                                        </>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-5">
                                    <div className="icon icon-shape icon-xxl bg-gradient-light shadow border-radius-md mb-3 mx-auto">
                                        <i className="fa fa-folder-open text-secondary text-3xl"></i>
                                    </div>
                                    <h5 className="text-secondary font-weight-bold">لا توجد فئات فرعية</h5>
                                    <p className="text-sm text-muted mb-3">لم يتم إضافة أي فئات فرعية لهذه الفئة الرئيسية بعد</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
