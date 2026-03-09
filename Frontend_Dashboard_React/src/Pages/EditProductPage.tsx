import { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import * as ProductApi from "../api/ProductApi";
import * as LookupApi from "../api/LookupApi";
import { BASE_URL } from "../api/ApiConfig";
import Swal from 'sweetalert2';
import ChipLoader from "../components/ChipLoader";


// ============================================
// Interfaces
// ============================================
interface MainCategory {
    id: number;
    name: string;
}

interface SubCategory {
    id: number;
    name: string;
}

interface Brand {
    id: number;
    name: string;
}

interface ProductVariantImage {
    id: number;
    imageUrl: string;
    isMain?: boolean;
}

interface ProductVariant {
    id: number;
    sku: string;
    color: string;
    purchasePrice: number;
    price: number;
    discountPrice: number;
    discountPercent: number;
    stock: number;
    finalPrice: number;
    productVariantImages: ProductVariantImage[];
    images?: ProductVariantImage[];
    properties?: Array<{ id: number, title: string, value: string }>;
    productVariantProperties?: Array<{ id: number, title: string, value: string }>;
    // Audit Fields
    createdBy?: string;
    createdById?: string;
    createdAt?: string;
    lastModifiedBy?: string;
    lastModifiedById?: string;
    lastModifiedAt?: string;
}

interface Product {
    id: number;
    nameAR: string;
    nameEN: string;
    description: string;
    mainImageUrl: string;
    isActive: boolean;
    subCategory: {
        id: number;
        nameAR: string;
        mainCategory: {
            id: number;
            nameAR: string;
        };
    };
    brand: {
        id: number;
        nameAR: string;
    };
    taxID?: number;
    productVariants: ProductVariant[];
    // Audit Fields
    createdBy?: string;
    createdById?: string;
    createdAt?: string;
    lastModifiedBy?: string;
    lastModifiedById?: string;
    lastModifiedAt?: string;
}

// ============================================
// Constants & Helpers
// ============================================
const ArabicMessages = {
    nameRequired: "الاسم مطلوب",
    descRequired: "الوصف مطلوب (10 أحرف على الأقل)",
    titleRequired: "العنوان مطلوب",
    valueRequired: "القيمة مطلوبة",
    skuRequired: "كود المنتج مطلوب",
    colorRequired: "اللون مطلوب",
    priceRequired: "يجب إدخال السعر",
};

// ============================================
// Schemas
// ============================================

const infoSchema = z.object({
    nameAR: z.string().min(3, "الاسم بالعربية مطلوب (3 أحرف ع الأقل)"),
    nameEN: z.string().min(3, "الاسم بالإنجليزية مطلوب (3 أحرف ع الأقل)"),
    description: z.string().min(10, "الوصف مطلوب (10 أحرف ع الأقل)"),
    isActive: z.boolean(),
    taxID: z.number().optional(),
});

const categorySchema = z.object({
    mainCategoryID: z.number().min(1, "يجب اختيار الفئة الرئيسية"),
    subCategoryID: z.number().min(1, "يجب اختيار الفئة الفرعية"),
    brandID: z.number().min(1, "يجب اختيار العلامة التجارية"),
});

type InfoFormValues = z.infer<typeof infoSchema>;
type CategoryFormValues = z.infer<typeof categorySchema>;

const propertySchema = z.object({
    id: z.number().optional(),
    title: z.string().min(1, ArabicMessages.titleRequired),
    value: z.string().min(1, ArabicMessages.valueRequired)
});

// Helper for Arabic numeric validation
const arabicNumberSchema = (label: string, isInt: boolean = false) =>
    z.any()
        .transform((val) => {
            if (typeof val === 'number') return val;
            if (val === undefined || val === null || val === '') return NaN; // Return NaN for empty to trigger refinement
            const str = String(val).replace(/,/g, '.');
            return str === '' ? NaN : Number(str);
        })
        .refine((val) => !Number.isNaN(val), { message: `يجب إدخال ${label} بشكل صحيح` })
        .refine((val) => val >= 0, { message: `${label} لا يمكن أن يكون أقل من 0` })
        .refine((val) => !isInt || Number.isInteger(val), { message: `${label} يجب أن يكون رقماً صحيحاً بدون كسور` });

const variantEditSchema = z.object({
    id: z.number(),
    sku: z.string().min(1, "كود المنتج (SKU) مطلوب"),
    color: z.string().min(1, "اللون أو المسمى مطلوب"),
    price: arabicNumberSchema("سعر البيع"),
    discountPercent: arabicNumberSchema("نسبة الخصم").refine((val) => val <= 100, { message: "النسبة لا يمكن أن تتخطى 100%" }),
    discountPrice: z.number().optional(),
    properties: z.array(propertySchema)
});

type VariantFormValues = z.infer<typeof variantEditSchema>;

// ============================================
// Main Page Component
// ============================================
export default function EditProductPage() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState<Product | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Edit states for sections
    const [isEditingInfo, setIsEditingInfo] = useState(false);
    const [isEditingCategory, setIsEditingCategory] = useState(false);

    // Data lists
    const [mainCategories, setMainCategories] = useState<MainCategory[]>([]);
    const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [taxes, setTaxes] = useState<any[]>([]);

    // Image preview states
    const [tempImageFile, setTempImageFile] = useState<File | null>(null);
    const [tempImagePreview, setTempImagePreview] = useState<string | null>(null);

    // Variant Edit State
    const [editingVariantId, setEditingVariantId] = useState<number | null>(null);
    const [isAddingVariant, setIsAddingVariant] = useState(false);
    const [managingImagesVariantId, setManagingImagesVariantId] = useState<number | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const addVariantRef = useRef<HTMLDivElement>(null);

    const emptyVariant: ProductVariant = {
        id: 0,
        sku: "",
        color: "",
        purchasePrice: 0,
        price: 0,
        discountPrice: 0,
        discountPercent: 0,
        stock: 0,
        finalPrice: 0,
        productVariantImages: [],
        properties: []
    };

    // Forms
    const infoForm = useForm<InfoFormValues>({
        resolver: zodResolver(infoSchema),
        defaultValues: {
            nameAR: "",
            nameEN: "",
            description: "",
            isActive: true,
            taxID: 0
        }
    });

    const categoryForm = useForm<CategoryFormValues>({
        resolver: zodResolver(categorySchema),
        defaultValues: {
            mainCategoryID: 0,
            subCategoryID: 0,
            brandID: 0
        }
    });

    const watchTaxID = infoForm.watch("taxID");
    const selectedTaxPercentage = useMemo(() => {
        const tax = taxes.find(t => t.id === watchTaxID);
        return tax ? tax.percentage : 0;
    }, [watchTaxID, taxes]);

    // Scroll to new variant form when it opens
    useEffect(() => {
        if (isAddingVariant && addVariantRef.current) {
            setTimeout(() => {
                addVariantRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            },);
        }
    }, [isAddingVariant]);

    const fetchProductData = async () => {
        if (!id) return;
        setIsLoading(true);
        try {
            const data = await ProductApi.getProductById(id);
            setProduct(data);

            infoForm.reset({
                nameAR: data.nameAR,
                nameEN: data.nameEN,
                description: data.description,
                isActive: data.isActive,
                taxID: data.taxID || 0
            });

            categoryForm.reset({
                mainCategoryID: data.subCategory?.mainCategory?.id || 0,
                subCategoryID: data.subCategory?.id || 0,
                brandID: data.brand?.id || 0
            });

            const mainCatArray = await LookupApi.getMainCategoriesLookup(true);
            setMainCategories(mainCatArray);

            const taxesData = await LookupApi.getTaxesLookup();
            setTaxes(taxesData);

            if (data.subCategory?.mainCategory?.id) {
                const subsArray = await LookupApi.getSubCategoriesLookup(data.subCategory.mainCategory.id);
                setSubCategories(subsArray);
            }

            if (data.subCategory?.id) {
                const brandsArray = await LookupApi.getBrandsLookup(data.subCategory.id);
                setBrands(brandsArray);
            }
        } catch (error) {
            console.error("Error fetching product data:", error);
            Swal.fire({ icon: 'error', title: 'خطأ', text: 'تعذر تحميل بيانات المنتج' });
            navigate('/products');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProductData();
    }, [id]);

    // Update subcategories when main category changes
    useEffect(() => {
        const subscription = categoryForm.watch((value, { name }) => {
            if (!name) return; // Ignore form resets
            if (name === "mainCategoryID" && value.mainCategoryID) {
                const fetchSubs = async () => {
                    try {
                        const items = await LookupApi.getSubCategoriesLookup(value.mainCategoryID as number);
                        setSubCategories(items);
                        categoryForm.setValue("subCategoryID", 0);
                        categoryForm.setValue("brandID", 0);
                        setBrands([]);
                    } catch (e) { console.error(e); }
                };
                fetchSubs();
            }
            if (name === "subCategoryID" && value.subCategoryID) {
                const fetchBrands = async () => {
                    try {
                        const items = await LookupApi.getBrandsLookup(value.subCategoryID as number);
                        setBrands(items);
                        categoryForm.setValue("brandID", 0);
                    } catch (e) { console.error(e); }
                };
                fetchBrands();
            }
        });
        return () => subscription.unsubscribe();
    }, [categoryForm]);

    // Handle updates
    const onUpdateInfo = async (data: InfoFormValues) => {
        setIsSaving(true);
        try {
            // Send as JSON object to match [FromBody] in C# with PascalCase
            const payload = {
                NameAR: data.nameAR,
                NameEN: data.nameEN,
                Description: data.description,
                IsActive: data.isActive,
                TaxID: data.taxID || 0
            };

            const responseData = await ProductApi.updateProductInfo(id as string, payload);
            setProduct(prev => prev ? ({
                ...prev,
                nameAR: data.nameAR,
                nameEN: data.nameEN,
                description: data.description,
                isActive: data.isActive,
                taxID: data.taxID || 0
            }) : null);
            setIsEditingInfo(false);
            Swal.fire({
                icon: 'success',
                title: 'تم التحديث',
                text: responseData?.message || 'تم تحديث البيانات الأساسية بنجاح',
                timer: 1500,
                showConfirmButton: false
            });
        } catch (error: any) {
            console.error("Error updating info:", error);
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: error.response?.data?.message || 'حدث خطأ أثناء التحديث'
            });
        } finally {
            setIsSaving(false);
        }
    };

    const onUpdateCategory = async (data: CategoryFormValues) => {
        setIsSaving(true);
        try {
            const payload = {
                SubCategoryID: data.subCategoryID,
                BrandID: data.brandID
            };
            const responseData = await ProductApi.updateProductCategory(id as string, payload);

            // Refresh to get full objects or update manually
            // Instead of reloading, let's just refresh data
            fetchProductData();

            setIsEditingCategory(false);
            Swal.fire({
                icon: 'success',
                title: 'تم التحديث',
                text: responseData?.message || 'تم تحديث التصنيف والبراند بنجاح',
                timer: 1500,
                showConfirmButton: false
            });
        } catch (error: any) {
            console.error("Error updating category:", error);
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: error.response?.data?.message || 'حدث خطأ أثناء التحديث'
            });
        } finally {
            setIsSaving(false);
        }
    };

    const updateMainImage = async () => {
        if (!tempImageFile) return;

        setIsSaving(true);
        try {
            const formData = new FormData();
            formData.append("MainImage", tempImageFile);

            const responseData = await ProductApi.replaceMainImage(id as string, formData);

            setProduct(prev => prev ? ({
                ...prev,
                mainImageUrl: responseData?.data || responseData // Assume returning new URL
            }) : null);

            setTempImageFile(null);
            setTempImagePreview(null);

            Swal.fire({
                icon: 'success',
                title: 'تم التحديث',
                text: responseData?.message || 'تم تحديث الصورة الرئيسية',
                timer: 1500,
                showConfirmButton: false
            });

            // Refresh to get correct URL
            fetchProductData();
        } catch (error: any) {
            console.error("Error updating main image:", error);
            Swal.fire({ icon: 'error', title: 'خطأ', text: error.response?.data?.message || 'حدث خطأ أثناء التحديث' });
        } finally {
            setIsSaving(false);
        }
    };

    const onUpdateVariant = async (data: VariantFormValues, localImages?: { file: File; isMain: boolean }[]) => {
        setIsSaving(true);
        try {
            const formData = new FormData();
            formData.append("Id", data.id.toString());
            formData.append("Sku", data.sku);
            formData.append("Color", data.color);
            formData.append("Price", data.price.toString());
            formData.append("DiscountPercent", (data.discountPercent ?? 0).toString());

            // Append Properties using PascalCase keys
            if (data.properties && data.properties.length > 0) {
                data.properties.forEach((prop, index) => {
                    formData.append(`Properties[${index}].Title`, prop.title);
                    formData.append(`Properties[${index}].Value`, prop.value);
                });
            }

            // Append Images for new variant using PascalCase keys
            if (localImages && localImages.length > 0) {
                localImages.forEach((img, index) => {
                    formData.append(`Images[${index}].File`, img.file);
                    formData.append(`Images[${index}].IsMain`, img.isMain.toString());
                });
            }

            // The 'id' in the URL is the ProductId
            const responseData = await ProductApi.updateVariant(id as string, formData);

            Swal.fire({
                icon: 'success',
                title: 'تم التحديث',
                text: responseData?.message || 'تمت العملية بنجاح',
                timer: 1500,
                showConfirmButton: false
            });

            setEditingVariantId(null);
            setIsAddingVariant(false);
            fetchProductData();
        } catch (error: any) {
            console.error("Error updating variant:", error);
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: error.response?.data?.message || error.response?.data || 'حدث خطأ أثناء الاتصال بالسيرفر'
            });
        } finally {
            setIsSaving(false);
        }
    };

    const deleteVariant = async (variantId: number) => {
        const result = await Swal.fire({
            title: 'هل أنت متأكد؟',
            text: "سيتم حذف هذا المتغير نهائياً!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'نعم، احذف',
            cancelButtonText: 'إلغاء'
        });

        if (result.isConfirmed) {
            setIsSaving(true);
            try {
                // Correctly passing variantId only
                await ProductApi.deleteVariant(variantId);
                setProduct(prev => prev ? ({
                    ...prev,
                    productVariants: prev.productVariants.filter(v => v.id !== variantId)
                }) : null);
                Swal.fire('تم الحذف!', 'تم حذف المتغير بنجاح', 'success');
            } catch (error: any) {
                console.error("Delete Variant Error:", error);
                Swal.fire('خطأ', error.response?.data?.message || 'فشل حذف المتغير', 'error');
            } finally {
                setIsSaving(false);
            }
        }
    };

    const handleVariantImageDelete = async (_variantId: number, imageId: number) => {
        try {
            await ProductApi.deleteVariantImage(imageId);
            fetchProductData();
            const Toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
            Toast.fire({ icon: 'success', title: 'تم حذف الصورة' });
        } catch (error) {
            Swal.fire('خطأ', 'تعذر حذف الصورة', 'error');
        }
    };

    const handleVariantImageUpload = async (variantId: number, file: File) => {
        const formData = new FormData();
        formData.append("image", file);
        try {
            await ProductApi.uploadVariantImage(variantId, formData);
            fetchProductData();
            const Toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
            Toast.fire({ icon: 'success', title: 'تم رفع الصورة بنجاح' });
        } catch (error) {
            Swal.fire('خطأ', 'تعذر رفع الصورة', 'error');
        }
    };

    const handleSetVariantMainImage = async (variantId: number, imageId: number) => {
        try {
            await ProductApi.setVariantMainImage(variantId, imageId);
            fetchProductData();
            const Toast = Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
            Toast.fire({ icon: 'success', title: 'تم التحديث بنجاح' });
        } catch (error) {
            Swal.fire('خطأ', 'تعذر تحديث الصورة الأساسية', 'error');
        }
    };

    if (isLoading) {
        return (
            <div className="container-fluid py-4">
                <div className="card shadow-sm border-0">
                    <div className="card-body text-center py-5">
                        <ChipLoader visible={isLoading} pageName="تعديل المنتج" />
                    </div>
                </div>
            </div>
        );
    }

    if (!product) return null;

    // Normalize variants to handle both naming conventions (productVariants or variants)
    const variants: ProductVariant[] = (product as any).productVariants || (product as any).variants || [];

    return (
        <div className="container-fluid py-4">
            {/* Header */}
            <div className="d-flex align-items-center mb-4 ">
                <button
                    className="btn btn-icon btn-3 btn-outline-secondary "
                    onClick={() => navigate(-1)}
                >
                    <span className="btn-inner--icon"><i className="fa fa-arrow-right"></i></span>
                </button>
                <div>
                    <h4 className="mb-0 font-weight-bolder me-2">تعديل المنتج</h4>
                    <p className="text-sm text-muted mb-0 me-2">إدارة كافة تفاصيل المنتج وبكل قسم على حدة</p>
                </div>
            </div>

            <div className="row">
                <div className="col-lg-8">
                    {/* Section 1: Basic Information */}
                    <div className="card shadow-sm border-0 mb-4 overflow-hidden">
                        <div className="card-header p-3 bg-gradient-primary d-flex justify-content-between align-items-center">
                            <h6 className="mb-0 text-white font-weight-bolder">المعلومات الأساسية</h6>
                            {!isEditingInfo && (
                                <button className="btn btn-sm btn-white mb-0" onClick={() => setIsEditingInfo(true)}>
                                    تعديل <i className="fa fa-edit ms-1"></i>
                                </button>
                            )}
                        </div>
                        <div className="card-body p-4">
                            {isEditingInfo ? (
                                <form onSubmit={infoForm.handleSubmit(onUpdateInfo)}>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label font-weight-bold">الاسم بالعربية</label>
                                            <div className="input-group input-group-outline is-filled">
                                                <input type="text" className="form-control" {...infoForm.register("nameAR")} />
                                            </div>
                                            {infoForm.formState.errors.nameAR && <small className="text-danger">{infoForm.formState.errors.nameAR.message}</small>}
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label font-weight-bold">الاسم بالإنجليزية</label>
                                            <div className="input-group input-group-outline is-filled">
                                                <input type="text" className="form-control text-start" dir="ltr" {...infoForm.register("nameEN")} />
                                            </div>
                                            {infoForm.formState.errors.nameEN && <small className="text-danger">{infoForm.formState.errors.nameEN.message}</small>}
                                        </div>
                                        <div className="col-12 mb-3">
                                            <label className="form-label font-weight-bold">الوصف</label>
                                            <div className="input-group input-group-outline is-filled">
                                                <textarea className="form-control" rows={4} {...infoForm.register("description")} />
                                            </div>
                                            {infoForm.formState.errors.description && <small className="text-danger">{infoForm.formState.errors.description.message}</small>}
                                        </div>
                                        <div className="col-12 mb-3">
                                            <div className="form-check form-switch ps-0 mb-3">
                                                <input className="form-check-input ms-auto" type="checkbox" id="isActiveSwitch" {...infoForm.register("isActive")} />
                                                <label className="form-check-label text-body ms-3" htmlFor="isActiveSwitch">حالة المنتج (نشط / غير نشط)</label>
                                            </div>
                                            <label className="form-label font-weight-bold">نوع الضريبة المطبقة</label>
                                            <div className="input-group input-group-outline is-filled">
                                                <select className="form-control" {...infoForm.register("taxID", { valueAsNumber: true })}>
                                                    {taxes.map(t => <option key={t.id} value={t.id}>{t.name} </option>)}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="d-flex justify-content-center gap-2 mt-3 pt-3 border-top">
                                        <button type="submit" className="btn btn-success mb-0" disabled={isSaving}>
                                            {isSaving && <span className="spinner-border spinner-border-sm me-2"></span>}
                                            حفظ التعديلات <i className="fa fa-check ms-1"></i>
                                        </button>
                                        <button type="button" className="btn btn-outline-secondary mb-0" onClick={() => {
                                            if (product) {
                                                infoForm.reset({
                                                    nameAR: product.nameAR,
                                                    nameEN: product.nameEN,
                                                    description: product.description,
                                                    isActive: product.isActive,
                                                    taxID: product.taxID || 0
                                                });
                                            }
                                            setIsEditingInfo(false);
                                        }}>إلغاء</button>
                                    </div>
                                </form>
                            ) : (
                                <div className="row">
                                    <div className="col-md-6 mb-4">
                                        <div className="info-item">
                                            <label className="text-xs text-uppercase text-secondary font-weight-bolder mb-1 d-block">اسم المنتج (AR)</label>
                                            <h6 className="font-weight-bold mb-0">{product.nameAR}</h6>
                                        </div>
                                    </div>
                                    <div className="col-md-6 mb-4">
                                        <div className="info-item">
                                            <label className="text-xs text-uppercase text-secondary font-weight-bolder mb-1 d-block">اسم المنتج (EN)</label>
                                            <h6 className="font-weight-bold mb-0">{product.nameEN}</h6>
                                        </div>
                                    </div>
                                    <div className="col-12 mb-4">
                                        <label className="text-xs text-uppercase text-secondary font-weight-bolder mb-1 d-block">الوصف</label>
                                        <p className="text-sm text-dark mb-0" style={{ whiteSpace: 'pre-line' }}>{product.description}</p>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="text-xs text-uppercase text-secondary font-weight-bolder mb-1 d-block">الحالة</label>
                                        <span className={`badge badge-sm ${product.isActive ? 'bg-gradient-success' : 'bg-gradient-secondary'}`}>
                                            {product.isActive ? 'نشط' : 'غير نشط'}
                                        </span>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="text-xs text-uppercase text-secondary font-weight-bolder mb-1 d-block">الضريبة المطبقة</label>
                                        <h6 className="font-weight-bold mb-0">
                                            {(() => {
                                                const tax = taxes.find(t => t.id === product.taxID);
                                                return tax ? `${tax.name}` : "بدون ضريبة (0%)";
                                            })()}
                                        </h6>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Section 2: Categories & Brands */}
                    <div className="card shadow-sm border-0 mb-4 overflow-hidden">
                        <div className="card-header p-3 bg-gradient-dark d-flex justify-content-between align-items-center">
                            <h6 className="mb-0 text-white font-weight-bolder">التصنيف والعلامة التجارية</h6>
                            {!isEditingCategory && (
                                <button className="btn btn-sm btn-white mb-0" onClick={() => setIsEditingCategory(true)}>
                                    تعديل <i className="fa fa-edit ms-1"></i>
                                </button>
                            )}
                        </div>
                        <div className="card-body p-4">
                            {isEditingCategory ? (
                                <form onSubmit={categoryForm.handleSubmit(onUpdateCategory)}>
                                    <div className="row">
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label font-weight-bold">الفئة الرئيسية</label>
                                            <div className="input-group input-group-outline is-filled">
                                                <select className="form-control" {...categoryForm.register("mainCategoryID", { valueAsNumber: true })}>
                                                    <option value={0}>اختر الفئة...</option>
                                                    {mainCategories.map(c => (
                                                        <option key={c.id} value={c.id}>
                                                            {(c as any).nameAR || (c as any).name || (c as any).nameAr}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label font-weight-bold">الفئة الفرعية</label>
                                            <div className="input-group input-group-outline is-filled">
                                                <select className="form-control" {...categoryForm.register("subCategoryID", { valueAsNumber: true })}>
                                                    <option value={0}>اختر الفرعية...</option>
                                                    {subCategories.map(c => (
                                                        <option key={c.id} value={c.id}>
                                                            {(c as any).nameAR || (c as any).name || (c as any).nameAr}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label font-weight-bold">العلامة التجارية</label>
                                            <div className="input-group input-group-outline is-filled">
                                                <select className="form-control" {...categoryForm.register("brandID", { valueAsNumber: true })}>
                                                    <option value={0}>اختر البراند...</option>
                                                    {brands.map(b => (
                                                        <option key={b.id} value={b.id}>
                                                            {(b as any).nameAR || (b as any).name || (b as any).nameAr}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="d-flex justify-content-center gap-2 mt-3 pt-3 border-top">
                                        <button type="submit" className="btn btn-dark mb-0" disabled={isSaving}>
                                            {isSaving && <span className="spinner-border spinner-border-sm me-2"></span>}
                                            حفظ التغييرات <i className="fa fa-check ms-1"></i>
                                        </button>
                                        <button type="button" className="btn btn-outline-secondary mb-0" onClick={async () => {
                                            if (product) {
                                                const mainId = (product.subCategory?.mainCategory as any)?.id || 0;
                                                const subId = (product.subCategory as any)?.id || 0;
                                                const brandId = (product.brand as any)?.id || 0;

                                                // Restore the form values
                                                categoryForm.reset({
                                                    mainCategoryID: mainId,
                                                    subCategoryID: subId,
                                                    brandID: brandId
                                                });

                                                // Restore the sub-lists for the original selections
                                                if (mainId) {
                                                    const items = await LookupApi.getSubCategoriesLookup(mainId);
                                                    setSubCategories(items);
                                                }
                                                if (subId) {
                                                    const items = await LookupApi.getBrandsLookup(subId);
                                                    setBrands(items);
                                                }
                                            }
                                            setIsEditingCategory(false);
                                        }}>إلغاء</button>
                                    </div>
                                </form>
                            ) : (
                                <div className="row text-center">
                                    <div className="col-md-4 mb-3">
                                        <div className="bg-light p-3 rounded-3">
                                            <label className="text-xs text-uppercase text-secondary font-weight-bolder mb-1 d-block">الفئة الرئيسية</label>
                                            <h6 className="font-weight-bold mb-0 text-primary">
                                                {(product.subCategory?.mainCategory as any)?.nameAR || (product.subCategory?.mainCategory as any)?.name || (product.subCategory?.mainCategory as any)?.nameAr || "غير محدد"}
                                            </h6>
                                        </div>
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <div className="bg-light p-3 rounded-3">
                                            <label className="text-xs text-uppercase text-secondary font-weight-bolder mb-1 d-block">الفئة الفرعية</label>
                                            <h6 className="font-weight-bold mb-0 text-info">
                                                {(product.subCategory as any)?.nameAR || (product.subCategory as any)?.name || (product.subCategory as any)?.nameAr || "غير محدد"}
                                            </h6>
                                        </div>
                                    </div>
                                    <div className="col-md-4 mb-3">
                                        <div className="bg-light p-3 rounded-3">
                                            <label className="text-xs text-uppercase text-secondary font-weight-bolder mb-1 d-block">العلامة التجارية</label>
                                            <h6 className="font-weight-bold mb-0 text-success">
                                                {(product.brand as any)?.nameAR || (product.brand as any)?.name || (product.brand as any)?.nameAr || "غير محدد"}
                                            </h6>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    {/* Section 3: Main Image */}
                    <div className="card shadow-sm border-0 mb-4 overflow-hidden">
                        <div className="card-header p-3 bg-gradient-info">
                            <h6 className="mb-0 text-white font-weight-bolder">الصورة الرئيسية للمنتج</h6>
                        </div>
                        <div className="card-body p-4 text-center">
                            <div className="position-relative d-inline-block w-100">
                                {tempImagePreview ? (
                                    <div className="mb-3">
                                        <span className="badge bg-warning mb-2">معاينة الصورة الجديدة</span>
                                        <img
                                            src={tempImagePreview}
                                            alt="Preview"
                                            className="img-fluid border-radius-lg shadow-sm w-100"
                                            style={{ maxHeight: '300px', objectFit: 'cover', border: '2px dashed #fb8c00' }}
                                        />
                                    </div>
                                ) : (
                                    <img
                                        src={product.mainImageUrl ? (product.mainImageUrl.startsWith('http') ? product.mainImageUrl : `${BASE_URL}/${product.mainImageUrl}`) : "https://via.placeholder.com/400x400?text=No+Image"}
                                        alt={product.nameAR}
                                        className="img-fluid border-radius-lg shadow-sm w-100"
                                        style={{ maxHeight: '300px', objectFit: 'cover' }}
                                    />
                                )}

                                <div className="mt-3">
                                    {!tempImagePreview ? (
                                        <label className="btn btn-sm bg-gradient-info mb-0 w-100">
                                            <i className="fa fa-camera ms-1"></i> اختيار صورة جديدة
                                            <input
                                                type="file"
                                                hidden
                                                accept="image/*"
                                                onChange={(e) => {
                                                    if (e.target.files && e.target.files[0]) {
                                                        const file = e.target.files[0];
                                                        setTempImageFile(file);
                                                        setTempImagePreview(URL.createObjectURL(file));
                                                    }
                                                }}
                                            />
                                        </label>
                                    ) : (
                                        <div className="d-flex gap-2">
                                            <button
                                                className="btn btn-sm btn-success mb-0 flex-grow-1"
                                                onClick={updateMainImage}
                                                disabled={isSaving}
                                            >
                                                {isSaving ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fa fa-check ms-1"></i>}
                                                حفظ الصورة
                                            </button>
                                            <button
                                                className="btn btn-sm btn-outline-danger mb-0"
                                                onClick={() => {
                                                    setTempImageFile(null);
                                                    setTempImagePreview(null);
                                                }}
                                                disabled={isSaving}
                                            >
                                                إلغاء
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Stats / Summary Card */}
                    <div className="card shadow-sm border-0 border-radius-lg bg-gradient-dark text-white p-3 mb-4">
                        <h6 className="text-white mb-3 font-weight-bolder"><i className="fa fa-chart-pie me-2"></i> ملخص المتغيرات</h6>
                        <div className="d-flex justify-content-between align-items-center mb-3 bg-white-transparent p-2 rounded-2">
                            <span className="text-sm opacity-8">عدد المتغيرات</span>
                            <span className="h5 font-weight-bold mb-0 text-white">{variants.length}</span>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mb-3 bg-white-transparent p-2 rounded-2">
                            <span className="text-sm opacity-8">إجمالي المخزون</span>
                            <span className="h5 font-weight-bold mb-0 text-white">
                                {variants.reduce((sum, v) => sum + (v.stock || 0), 0)}
                            </span>
                        </div>
                        <div className="mt-3 p-2 bg-light-transparent rounded-2">
                            <p className="text-xxs opacity-7 mb-0 lh-sm">يتم تحديث هذه الإحصائيات تلقائياً بناءً على البيانات المسجلة لكل لون أو حجم للمنتج.</p>
                        </div>
                    </div>

                    {/* Audit Trail Card */}
                    <div className="card shadow-sm border-0 overflow-hidden">
                        <div className="card-header p-3 d-flex align-items-center gap-2" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d6a9f 100%)' }}>
                            <i className="fa fa-history text-white"></i>
                            <h6 className="mb-0 text-white font-weight-bolder">سجل التدقيق</h6>
                        </div>
                        <div className="card-body p-3 d-flex flex-column gap-3">

                            {/* Created By */}
                            <div className="d-flex align-items-start gap-2">
                                <div className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0 mt-1" style={{ width: '30px', height: '30px', background: 'linear-gradient(135deg, #667eea, #764ba2)', boxShadow: '0 4px 10px rgba(102,126,234,0.3)' }}>
                                    <i className="fa fa-user-plus text-white" style={{ fontSize: '11px' }}></i>
                                </div>
                                <div className="flex-grow-1">
                                    <p className="mb-0 text-xxs text-secondary font-weight-bold text-uppercase">أُنشئ بواسطة</p>
                                    {product.createdById ? (
                                        <a href={`/users-management/users-list/${product.createdById}`}
                                            className="text-sm font-weight-bold text-decoration-none d-flex align-items-center gap-1"
                                            style={{ color: '#4f46e5' }}
                                        >
                                            {product.createdBy || '—'}
                                            <i className="fa fa-external-link-alt text-xxs opacity-7"></i>
                                        </a>
                                    ) : (
                                        <p className="mb-0 text-sm font-weight-bold text-dark">{product.createdBy || '—'}</p>
                                    )}
                                    {product.createdAt && (
                                        <p className="mb-0 text-xxs text-secondary mt-1">
                                            <i className="fa fa-clock ms-1 opacity-6"></i>
                                            {new Date(product.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })}
                                            <span className="opacity-6 ms-1">
                                                {new Date(product.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Divider */}
                            <hr className="my-0" style={{ borderColor: '#f1f5f9' }} />

                            {/* Last Modified By */}
                            <div className="d-flex align-items-start gap-2">
                                <div className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0 mt-1" style={{ width: '30px', height: '30px', background: product.lastModifiedBy ? 'linear-gradient(135deg, #11998e, #38ef7d)' : '#f1f5f9', boxShadow: product.lastModifiedBy ? '0 4px 10px rgba(17,153,142,0.3)' : 'none' }}>
                                    <i className="fa fa-user-edit" style={{ fontSize: '11px', color: product.lastModifiedBy ? 'white' : '#94a3b8' }}></i>
                                </div>
                                <div className="flex-grow-1">
                                    <p className="mb-0 text-xxs text-secondary font-weight-bold text-uppercase">آخر تعديل بواسطة</p>
                                    {product.lastModifiedBy ? (
                                        <>
                                            {product.lastModifiedById ? (
                                                <a href={`/users-management/users-list/${product.lastModifiedById}`}
                                                    className="text-sm font-weight-bold text-decoration-none d-flex align-items-center gap-1"
                                                    style={{ color: '#059669' }}
                                                >
                                                    {product.lastModifiedBy}
                                                    <i className="fa fa-external-link-alt text-xxs opacity-7"></i>
                                                </a>
                                            ) : (
                                                <p className="mb-0 text-sm font-weight-bold text-dark">{product.lastModifiedBy}</p>
                                            )}
                                            {product.lastModifiedAt && (
                                                <p className="mb-0 text-xxs text-secondary mt-1">
                                                    <i className="fa fa-clock ms-1 opacity-6"></i>
                                                    {new Date(product.lastModifiedAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })}
                                                    <span className="opacity-6 ms-1">
                                                        {new Date(product.lastModifiedAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </p>
                                            )}
                                        </>
                                    ) : (
                                        <p className="mb-0 text-sm text-secondary opacity-6">لا يوجد تعديلات بعد</p>
                                    )}
                                </div>
                            </div>

                        </div>
                    </div>

                </div>
            </div>

            <div className="row mt-4">
                <div className="col-12">
                    <div className="card shadow-sm border-0 mb-4">
                        <div className="card-header p-3 bg-gradient-secondary d-flex justify-content-between align-items-center">
                            <h6 className="mb-0 text-white font-weight-bolder">قائمة المتغيرات (الألوان والأسعار)</h6>
                            <div className="d-flex align-items-center gap-3">
                                <span className="badge bg-white text-dark">{variants.length} متغير</span>
                                {!isAddingVariant && (
                                    <button className="btn btn-sm btn-white mb-0" onClick={() => setIsAddingVariant(true)}>
                                        إضافة متغير جديد <i className="fa fa-plus ms-1"></i>
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="card-body p-4 bg-light-gray">
                            <div className="row">
                                {variants.map((variant, idx) => (
                                    <div className="col-12 mb-4" key={variant.id || idx}>
                                        {managingImagesVariantId === variant.id ? (
                                            <VariantImageManager
                                                variant={variant}
                                                onClose={() => setManagingImagesVariantId(null)}
                                                onDeleteImage={(imgId) => handleVariantImageDelete(variant.id, imgId)}
                                                onUploadImage={(file) => handleVariantImageUpload(variant.id, file)}
                                                onSetMainImage={(imgId) => handleSetVariantMainImage(variant.id, imgId)}
                                                isSubmitting={isSaving}
                                            />
                                        ) : editingVariantId === variant.id ? (
                                            <VariantEditForm
                                                variant={variant}
                                                onSave={onUpdateVariant}
                                                onCancel={() => setEditingVariantId(null)}
                                                isSubmitting={isSaving}
                                                selectedTaxPercentage={selectedTaxPercentage}
                                            />
                                        ) : (
                                            <div className="card shadow-sm border-0 border-radius-lg overflow-hidden h-100 bg-white variant-card">
                                                <div className="card-body p-0">
                                                    <div className="row g-0">
                                                        {/* 1. Main Image (Left side for RTL, visually prominent) */}
                                                        <div className="col-md-3 bg-light d-flex align-items-center justify-content-center p-3 border-divider-left position-relative">
                                                            {(() => {
                                                                const vImages = (variant.productVariantImages?.length ? variant.productVariantImages : variant.images) || [];
                                                                const mainImg = vImages.find(i => i.isMain) || vImages[0];
                                                                const imgSrc = mainImg?.imageUrl
                                                                    ? (mainImg.imageUrl.startsWith('http') ? mainImg.imageUrl : `${BASE_URL}/${mainImg.imageUrl}`)
                                                                    : "https://via.placeholder.com/300";

                                                                return (
                                                                    <div className="main-variant-img-wrapper shadow-sm cursor-pointer" onClick={() => setPreviewImage(imgSrc)}>
                                                                        <img src={imgSrc} alt="Main" className="img-fluid border-radius-lg w-100" style={{ height: '240px', objectFit: 'cover' }} />
                                                                        <div className="img-overlay-hint"><i className="fa fa-search-plus"></i></div>
                                                                        <span className="badge bg-gradient-success position-absolute bottom-0 end-0 m-4">الصورة الافتراضية</span>
                                                                    </div>
                                                                );
                                                            })()}
                                                        </div>

                                                        {/* 2. Content & Secondary Images (Right side) */}
                                                        <div className="col-md-9 p-4">
                                                            <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-3">
                                                                <div className="d-flex align-items-center">
                                                                    <div className="bg-gradient-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2 mx-3" style={{ width: '40px', height: '40px' }}>
                                                                        <span className="font-weight-bold">#{idx + 1}</span>
                                                                    </div>
                                                                    <div>
                                                                        <h5 className="mb-0 font-weight-bolder">{variant.color}</h5>
                                                                        <span className="text-secondary text-xs">SKU: <span className="text-dark font-weight-bold">{variant.sku}</span></span>
                                                                    </div>
                                                                </div>
                                                                <div className="d-flex gap-2">
                                                                    <button className="btn btn-icon-only btn-rounded btn-outline-info" onClick={() => setEditingVariantId(variant.id)} title="تعديل">
                                                                        <i className="fa fa-edit"></i>
                                                                    </button>
                                                                    <button className="btn btn-icon-only btn-rounded btn-outline-danger" onClick={() => deleteVariant(variant.id)} title="حذف">
                                                                        <i className="fa fa-trash"></i>
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            <div className="row">
                                                                <div className="col-lg-5">
                                                                    <label className="text-xxs font-weight-bolder text-secondary text-uppercase mb-2 d-block">الأسعار والمخزون</label>
                                                                    <div className="price-info-grid">
                                                                        {/* 1. Price After Discount (Main & Most Important) */}
                                                                        <div className="price-item p-2 rounded-3 border bg-gradient-success mb-2 text-center shadow-sm">
                                                                            <span className="text-xs text-white opacity-8 d-block">السعر النهائي (بعد الخصم والضريبة)</span>
                                                                            <span className="font-weight-bolder text-white h5 mb-0">
                                                                                {variant.finalPrice} ج.م
                                                                            </span>
                                                                        </div>

                                                                        {/* 2. Selling Price & Purchase Price (Side-by-side) */}
                                                                        <div className="d-flex gap-2 mb-2">
                                                                            <div className="price-item p-2 rounded-3 border flex-fill text-center bg-white">
                                                                                <span className="text-xs text-secondary d-block">سعر البيع</span>
                                                                                <span className="font-weight-bold text-dark">{variant.price} ج.م</span>
                                                                            </div>
                                                                            <div className="price-item p-1 flex-fill text-center">
                                                                                <button
                                                                                    className="btn btn-outline-secondary btn-xs mb-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center p-2"
                                                                                    style={{ borderRadius: '10px', textTransform: 'none' }}
                                                                                    onClick={() => Swal.fire({
                                                                                        title: 'معلومات الشراء',
                                                                                        html: `سعر الشراء المسجل: <b class="text-success">${variant.purchasePrice} ج.م</b><br/><small class="text-muted">يتم التعديل من فواتير الشراء فقط</small>`,
                                                                                        icon: 'info',
                                                                                        confirmButtonText: 'إغلاق'
                                                                                    })}
                                                                                >
                                                                                    <span className="text-xxs text-secondary mb-1">معلومات الشراء</span>
                                                                                    <span className="font-weight-bold text-dark text-xs"><i className="fa fa-info-circle me-1"></i> عرض السعر</span>
                                                                                </button>
                                                                            </div>
                                                                        </div>

                                                                        {/* 3. Discount % & Stock (Sub-info) */}
                                                                        <div className="d-flex gap-2">
                                                                            <div className="price-item p-2 rounded-3 border flex-fill text-center bg-light-gray-soft">
                                                                                <span className="text-xs text-secondary d-block">الخصم</span>
                                                                                <span className="font-weight-bold text-danger">%{variant.discountPercent}</span>
                                                                            </div>
                                                                            <div className="price-item p-2 rounded-3 border flex-fill text-center bg-light-gray-soft">
                                                                                <span className="text-xs text-secondary d-block">المخزون</span>
                                                                                <span className={`font-weight-bold ${variant.stock > 0 ? 'text-success' : 'text-danger'}`}>{variant.stock}</span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    {(() => {
                                                                        const props = variant.productVariantProperties || variant.properties || (variant as any).Properties || [];
                                                                        if (props.length === 0) return null;
                                                                        return (
                                                                            <div className="mt-4 pt-3 border-top text-start" dir="rtl">
                                                                                <label className="text-xxs font-weight-bolder text-secondary text-uppercase mb-3 d-block">الخصائص والمميزات</label>
                                                                                <div className="d-flex flex-wrap gap-2">
                                                                                    {props.map((p: any, i: number) => (
                                                                                        <div key={p.id || i} className="property-badge shadow-xs">
                                                                                            <span className="property-title">
                                                                                                {(p.title || p.Title)}:
                                                                                            </span>
                                                                                            <span className="property-value">
                                                                                                {(p.value || p.Value)}
                                                                                            </span>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })()}
                                                                </div>

                                                                <div className="col-lg-7 border-start ps-4">
                                                                    <label className="text-xxs font-weight-bolder text-secondary text-uppercase mb-2 d-block">باقي الصور</label>
                                                                    <div className="d-flex flex-wrap gap-2 gallery-row overflow-auto pb-2">
                                                                        {(() => {
                                                                            const vImages = (variant.productVariantImages?.length ? variant.productVariantImages : variant.images) || [];
                                                                            const mainImgInBlock = vImages.find(i => i.isMain) || vImages[0];
                                                                            const otherImages = vImages.filter(img => img.id !== mainImgInBlock?.id);
                                                                            if (otherImages.length === 0) return <div className="text-center w-100 py-3 text-muted border border-dashed rounded-3 text-xs">لا توجد صور إضافية</div>;

                                                                            return otherImages.map((img, i) => {
                                                                                const sUrl = img.imageUrl.startsWith('http') ? img.imageUrl : `${BASE_URL}/${img.imageUrl}`;
                                                                                return (
                                                                                    <div key={img.id || i} className="gallery-item-wrapper" onClick={() => setPreviewImage(sUrl)}>
                                                                                        <img src={sUrl} className="gallery-thumb rounded-3 shadow-xs" style={{ width: '80px', height: '80px', objectFit: 'cover' }} />
                                                                                        <div className="gallery-hover-hint"><i className="fa fa-search"></i></div>
                                                                                    </div>
                                                                                );
                                                                            });
                                                                        })()}
                                                                    </div>
                                                                    <div className="mt-4 pt-2 border-top">
                                                                        <button className="btn btn-xs btn-outline-primary mb-0 w-100" onClick={() => setManagingImagesVariantId(variant.id)}>
                                                                            <i className="fa fa-images me-1"></i> إدارة كافة الصور
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Audit Footer Strip */}
                                                    {(variant.createdBy || variant.lastModifiedBy) && (
                                                        <div className="d-flex align-items-center justify-content-between px-4 py-2 border-top" style={{ background: '#f8fafc', fontSize: '0.72rem' }}>
                                                            {/* Created By */}
                                                            {variant.createdBy && (
                                                                <div className="d-flex align-items-center gap-1 text-secondary">
                                                                    <div className="d-flex align-items-center justify-content-center rounded-2" style={{ width: '20px', height: '20px', background: '#ede9fe', flexShrink: 0 }}>
                                                                        <i className="fa fa-user-plus" style={{ fontSize: '9px', color: '#7c3aed' }}></i>
                                                                    </div>
                                                                    <span className="opacity-7">أُنشئ بواسطة:</span>
                                                                    {variant.createdById ? (
                                                                        <a href={`/users-management/users-list/${variant.createdById}`} className="font-weight-bold text-decoration-none" style={{ color: '#4f46e5' }}>
                                                                            {variant.createdBy}
                                                                        </a>
                                                                    ) : (
                                                                        <span className="font-weight-bold text-dark">{variant.createdBy}</span>
                                                                    )}
                                                                    {variant.createdAt && (
                                                                        <span className="opacity-6 ms-1">• {new Date(variant.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                                                                    )}
                                                                </div>
                                                            )}

                                                            {/* Last Modified By */}
                                                            {variant.lastModifiedBy && (
                                                                <div className="d-flex align-items-center gap-1 text-secondary">
                                                                    <div className="d-flex align-items-center justify-content-center rounded-2" style={{ width: '20px', height: '20px', background: '#dcfce7', flexShrink: 0 }}>
                                                                        <i className="fa fa-user-edit" style={{ fontSize: '9px', color: '#16a34a' }}></i>
                                                                    </div>
                                                                    <span className="opacity-7">آخر تعديل:</span>
                                                                    {variant.lastModifiedById ? (
                                                                        <a href={`/users-management/users-list/${variant.lastModifiedById}`} className="font-weight-bold text-decoration-none" style={{ color: '#059669' }}>
                                                                            {variant.lastModifiedBy}
                                                                        </a>
                                                                    ) : (
                                                                        <span className="font-weight-bold text-dark">{variant.lastModifiedBy}</span>
                                                                    )}
                                                                    {variant.lastModifiedAt && (
                                                                        <span className="opacity-6 ms-1">• {new Date(variant.lastModifiedAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}

                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="card-footer p-0 overflow-hidden bg-gray-100 border-top">
                            {!isAddingVariant ? (
                                <div className="p-3 text-center">
                                    <button className="btn bg-gradient-primary mb-0 px-5" onClick={() => setIsAddingVariant(true)}>
                                        <i className="fa fa-plus-circle ms-2"></i> إضافة متغير (لون/سعر) جديد للمنتج
                                    </button>
                                </div>
                            ) : (
                                <div className="p-0 border-0" ref={addVariantRef}>
                                    <VariantEditForm
                                        variant={emptyVariant}
                                        onSave={onUpdateVariant}
                                        onCancel={() => setIsAddingVariant(false)}
                                        isSubmitting={isSaving}
                                        selectedTaxPercentage={selectedTaxPercentage}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Image Preview Modal Overlay */}
            {previewImage && (
                <div className="image-preview-overlay" onClick={() => setPreviewImage(null)}>
                    <div className="preview-content position-relative" onClick={e => e.stopPropagation()}>
                        <img src={previewImage} className="img-fluid border-radius-lg shadow-xl" style={{ maxHeight: '90vh' }} alt="Preview" />
                    </div>
                </div>
            )}

            {/* Custom Styles for this section */}
            <style>{`
                .variant-card { transition: all 0.3s ease; }
                .variant-card:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.08) !important; }
                .main-variant-img-wrapper { position: relative; border-radius: 12px; overflow: hidden; }
                .img-overlay-hint { 
                    position: absolute; top: 0; left: 0; width: 100%; height: 100%; 
                    background: rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center; 
                    opacity: 0; transition: opacity 0.3s; color: white; font-size: 2rem;
                }
                .main-variant-img-wrapper:hover .img-overlay-hint { opacity: 1; }
                
                .gallery-item-wrapper { position: relative; cursor: pointer; transition: transform 0.2s; }
                .gallery-item-wrapper:hover { transform: scale(1.05); z-index: 5; }
                .gallery-hover-hint {
                    position: absolute; top: 0; left: 0; width: 100%; height: 100%;
                    background: rgba(94, 114, 228, 0.4); display: flex; align-items: center; justify-content: center;
                    opacity: 0; transition: opacity 0.2s; color: white; border-radius: 8px;
                }
                .gallery-item-wrapper:hover .gallery-hover-hint { opacity: 1; }

                .property-badge { 
                    background: linear-gradient(145deg, #f8f9fa, #ffffff); 
                    border: 1px solid #e9ecef; 
                    border-radius: 10px; 
                    padding: 10px 16px; 
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
                    display: flex; 
                    align-items: center; 
                    gap: 10px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
                }
                .property-badge:hover { 
                    transform: translateY(-2px);
                    background: #ffffff; 
                    border-color: #5e72e4; 
                    box-shadow: 0 8px 15px rgba(94, 114, 228, 0.1); 
                }
                .property-title { color: #8898aa; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
                .property-value { color: #2d3436; font-size: 0.9rem; font-weight: 800; }

                .image-preview-overlay {
                    position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                    background: rgba(0,0,0,0.85); z-index: 9999; display: flex; align-items: center; justify-content: center;
                    backdrop-filter: blur(5px); animation: fadeIn 0.3s ease;
                }
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

                .bg-light-gray { background-color: #f8f9fa !important; }
                .bg-light-gray-soft { background-color: #f3f4f6 !important; }
                .bg-white-transparent { background-color: rgba(255,255,255,0.1) !important; }
                .bg-light-transparent { background-color: rgba(255,255,255,0.05) !important; }
                .border-divider-left { border-left: 1px solid #efefef !important; }
                .shadow-xs { box-shadow: 0 2px 4px rgba(0,0,0,0.02) !important; }
                .cursor-pointer { cursor: pointer; }
                
                @media (max-width: 768px) {
                    .border-divider-left { border-left: none !important; border-bottom: 1px solid #efefef !important; }
                }
            `}</style>
        </div>
    );
}

// ============================================
// Variant Edit Form Sub-Component
// ============================================

function VariantEditForm({
    variant,
    onSave,
    onCancel,
    isSubmitting,
    selectedTaxPercentage
}: {
    variant: ProductVariant,
    onSave: (data: VariantFormValues, localImages?: { file: File; isMain: boolean }[]) => void,
    onCancel: () => void,
    isSubmitting: boolean,
    selectedTaxPercentage: number
}) {
    // Local state for images when adding a new variant
    const [localImages, setLocalImages] = useState<{ file: File; preview: string; isMain: boolean }[]>([]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            const newImages = files.map((file, index) => ({
                file,
                preview: URL.createObjectURL(file),
                isMain: localImages.length === 0 && index === 0 // Default first image as main
            }));
            setLocalImages(prev => [...prev, ...newImages]);
        }
    };

    const removeLocalImage = (index: number) => {
        setLocalImages(prev => {
            const updated = prev.filter((_, i) => i !== index);
            if (prev[index].isMain && updated.length > 0) {
                updated[0].isMain = true;
            }
            return updated;
        });
    };

    const setAsMainLocal = (index: number) => {
        setLocalImages(prev => prev.map((img, i) => ({ ...img, isMain: i === index })));
    };

    const { register, control, handleSubmit, watch, formState: { errors }, setValue: localSetValue } = useForm<VariantFormValues>({
        resolver: zodResolver(variantEditSchema),
        defaultValues: {
            id: variant.id,
            sku: variant.sku,
            color: variant.color,
            price: variant.price || 0,
            discountPercent: variant.discountPercent || 0,
            discountPrice: variant.discountPrice || 0,
            properties: variant.productVariantProperties || variant.properties || (variant as any).Properties || []
        }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "properties"
    });

    const watchedPrice = watch("price");
    const watchedDiscount = watch("discountPercent");

    // Process watched values as numbers for the calculation
    const numPrice = typeof watchedPrice === 'string' ? parseFloat((watchedPrice as string).replace(/,/g, '.')) : (Number(watchedPrice) || 0);
    const numDiscount = typeof watchedDiscount === 'string' ? parseFloat((watchedDiscount as string).replace(/,/g, '.')) : (Number(watchedDiscount) || 0);
    const calculatedDiscountPrice = isNaN(numPrice) ? 0 : (numPrice - (numPrice * (isNaN(numDiscount) ? 0 : numDiscount) / 100));

    // Sync calculated value to the form field so it gets sent to backend
    useEffect(() => {
        localSetValue("discountPrice", calculatedDiscountPrice);
    }, [calculatedDiscountPrice, localSetValue]);

    const finalPriceWithTax = useMemo(() => {
        if (calculatedDiscountPrice > 0 && selectedTaxPercentage > 0) {
            return Number((calculatedDiscountPrice + (calculatedDiscountPrice * (selectedTaxPercentage / 100))).toFixed(2));
        }
        return calculatedDiscountPrice;
    }, [calculatedDiscountPrice, selectedTaxPercentage]);

    return (
        <div className={`card ${variant.id === 0 ? 'border shadow-none mb-3 bg-white' : 'border-0 shadow-lg border-radius-lg overflow-hidden'}`}
            style={variant.id === 0 ? { borderRadius: '15px' } : { border: '2px solid #5e72e4 !important' }}>

            <div className={`card-header p-3 ${variant.id === 0 ? 'bg-light border-bottom' : 'bg-gradient-primary'} d-flex justify-content-between align-items-center`}>
                <h6 className={`mb-0 font-weight-bolder ${variant.id === 0 ? 'text-dark' : 'text-white'}`}>
                    {variant.id === 0 ? (
                        <><i className="fa fa-plus-circle me-2 text-primary"></i> إضافة متغير جديد للمنتج</>
                    ) : (
                        <><i className="fa fa-edit me-2 text-white"></i> تعديل المتغير: {variant.color}</>
                    )}
                </h6>
                <button className={`btn btn-sm ${variant.id === 0 ? 'btn-outline-secondary' : 'btn-white'} mb-0`} onClick={onCancel}>إغلاق</button>
            </div>

            <div className="card-body p-4">
                <form onSubmit={handleSubmit((data: VariantFormValues) => onSave(data, variant.id === 0 ? localImages.map(img => ({ file: img.file, isMain: img.isMain })) : undefined))}>
                    <div className="row">
                        {/* Row 1: 4 columns (3-3-3-3) */}
                        {/* 1. SKU */}
                        <div className="col-md-3 mb-3 text-end">
                            <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-barcode me-1"></i> كود المنتج (SKU) *</label>
                            <div className="input-group input-group-outline is-filled">
                                <input type="text" className="form-control text-end" {...register("sku")} placeholder="مثال: PRD-001" />
                            </div>
                            {errors.sku && <small className="text-danger text-xs">{errors.sku.message}</small>}
                        </div>

                        {/* 2. Color */}
                        <div className="col-md-3 mb-3 text-end">
                            <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-palette me-1"></i> اللون أو المسمى *</label>
                            <div className="input-group input-group-outline is-filled">
                                <input type="text" className="form-control text-end" {...register("color")} placeholder="مثال: أحمر / XL" />
                            </div>
                            {errors.color && <small className="text-danger text-xs">{errors.color.message}</small>}
                        </div>

                        {/* 3. Stock */}
                        <div className="col-md-3 mb-3 text-end">
                            <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-cubes me-1"></i> الكمية (Stock)</label>
                            <div className="input-group input-group-outline is-filled">
                                <input
                                    type="text"
                                    className="form-control text-end bg-light"
                                    value={variant.stock}
                                    readOnly
                                    style={{ cursor: 'not-allowed' }}
                                    title="يتم التعديل من فواتير الشراء فقط"
                                />
                            </div>
                            <small className="text-info text-xxs d-block mt-1">تُعدل من فواتير الشراء فقط</small>
                        </div>

                        {/* 4. Purchase Price */}
                        <div className="col-md-3 mb-3 text-end">
                            <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-shopping-cart me-1"></i> سعر الشراء</label>
                            <div className="input-group input-group-outline is-filled">
                                <input
                                    type="text"
                                    className="form-control text-end bg-light"
                                    value={variant.purchasePrice}
                                    readOnly
                                    style={{ cursor: 'not-allowed' }}
                                    title="يتم التعديل من فواتير الشراء فقط"
                                />
                            </div>
                            <small className="text-info text-xxs d-block mt-1">يُعدل من فواتير الشراء فقط</small>
                        </div>

                        {/* Row 2: 3 columns (4-4-4) */}
                        {/* 5. Selling Price */}
                        <div className="col-md-3 mb-3 text-end">
                            <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-tag me-1"></i> سعر البيع *</label>
                            <div className="input-group input-group-outline is-filled">
                                <input type="text" className="form-control text-end" {...register("price")} placeholder="0.00" />
                            </div>
                            {errors.price && <small className="text-danger text-xs d-block mt-1">{errors.price.message}</small>}
                        </div>

                        {/* 6. Discount Percent */}
                        <div className="col-md-3 mb-3 text-end">
                            <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-percent me-1"></i> نسبة الخصم (%)</label>
                            <div className="input-group input-group-outline is-filled">
                                <input type="text" className="form-control text-end" {...register("discountPercent")} placeholder="0" />
                            </div>
                            {errors.discountPercent && <small className="text-danger text-xxs d-block mt-1">{errors.discountPercent.message}</small>}
                        </div>

                        {/* 7. Final Price */}
                        <div className="col-md-3 mb-3 text-end">
                            <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-money-bill-wave me-1"></i> السعر بعد الخصم</label>
                            <div className="input-group input-group-outline is-filled">
                                <input
                                    type="text"
                                    className="form-control text-end font-weight-bolder bg-light"
                                    style={{ color: '#2d3436' }}
                                    value={`${calculatedDiscountPrice.toFixed(2)} ج.م`}
                                    readOnly
                                />
                                <input type="hidden" {...register("discountPrice")} />
                            </div>
                        </div>

                        {/* 8. Final Price with Tax */}
                        <div className="col-md-3 mb-3 text-end">
                            <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-hand-holding-usd me-1"></i> السعر النهائي (بالضريبة)</label>
                            <div className="input-group input-group-outline is-filled">
                                <input
                                    type="text"
                                    className="form-control text-end font-weight-bolder bg-light text-primary"
                                    value={`${finalPriceWithTax.toFixed(2)} ج.م`}
                                    readOnly
                                />
                            </div>
                        </div>

                        {/* Properties Section */}
                        <div className="col-12 mt-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <div className="text-end">
                                    <label className="form-label font-weight-bold mb-0 text-secondary text-sm">
                                        الخصائص الإضافية (مثل: المقاس والخامة)
                                    </label>
                                    {fields.length === 0 && (
                                        <p className="text-xxs text-info mb-0 mt-1">
                                            <i className="fa fa-info-circle ms-1"></i> تلميح: يمكنك إضافة تفاصيل مثل "المقاس: XL" أو "الخامة: قطن" لتمييز هذا المتغير.
                                        </p>
                                    )}
                                </div>
                                <button type="button" className="btn btn-outline-primary btn-sm mb-0 px-4" style={{ borderColor: '#d81b60', color: '#d81b60' }} onClick={() => append({ title: "", value: "" })}>
                                    <i className="fa fa-plus ms-1"></i> إضافة خاصية
                                </button>
                            </div>

                            {fields.length === 0 ? (
                                <div className="text-center py-3 border-radius-lg border-2 border-dashed mb-3" style={{ background: '#f8f9fa' }}>
                                    <span className="text-secondary text-xs">لا توجد خصائص مضافة حالياً لهذا المتغير</span>
                                </div>
                            ) : (
                                <div className="row" dir="rtl">
                                    {fields.map((field, index) => (
                                        <div className="col-md-6 mb-3" key={field.id}>
                                            <div className="d-flex flex-column">
                                                <div className="d-flex gap-2 align-items-center">
                                                    <div className="input-group input-group-outline is-filled flex-grow-1">
                                                        <input type="text" placeholder="العنوان (مثلاً: الرامات)" className="form-control text-end" {...register(`properties.${index}.title`)} />
                                                    </div>
                                                    <div className="input-group input-group-outline is-filled flex-grow-1">
                                                        <input type="text" placeholder="القيمة (مثلاً: GB 2)" className="form-control text-end" {...register(`properties.${index}.value`)} />
                                                    </div>
                                                    <button type="button" className="btn btn-link text-danger mb-0 p-2" onClick={() => remove(index)}>
                                                        <i className="fa fa-trash"></i>
                                                    </button>
                                                </div>
                                                <div className="d-flex gap-2 pe-4">
                                                    <div className="flex-grow-1 text-end">
                                                        {errors.properties?.[index]?.title && <small className="text-danger text-xxs">{errors.properties[index]?.title?.message}</small>}
                                                    </div>
                                                    <div className="flex-grow-1 text-end">
                                                        {errors.properties?.[index]?.value && <small className="text-danger text-xxs">{errors.properties[index]?.value?.message}</small>}
                                                    </div>
                                                    <div style={{ width: '40px' }}></div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Image Upload for New Variant */}
                        {variant.id === 0 && (
                            <div className="col-12 mt-4 pt-3 border-top">
                                <label className="form-label font-weight-bold mb-3 d-block text-secondary">
                                    <i className="fa fa-images me-2"></i> صور المتغير (اختياري)
                                </label>
                                <div className="d-flex flex-wrap gap-3 align-items-start">
                                    {localImages.map((img, index) => (
                                        <div key={index} className="position-relative bg-white p-2 border-radius-md shadow-sm d-flex flex-column align-items-center" style={{ width: '120px' }}>
                                            <div className="rounded-2 overflow-hidden mb-2 shadow-xs" style={{ width: '100px', height: '100px' }}>
                                                <img src={img.preview} className="w-100 h-100" style={{ objectFit: 'cover' }} />
                                            </div>
                                            {img.isMain ? (
                                                <span className="badge bg-gradient-success text-xxs px-2 py-1 mb-1">أساسية</span>
                                            ) : (
                                                <button type="button" className="btn btn-link text-info text-xxs p-0 mb-1 font-weight-bold" onClick={() => setAsMainLocal(index)}>
                                                    تعيين أساسية
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                className="btn btn-icon-only btn-rounded btn-outline-danger position-absolute top-0 start-0 m-1"
                                                style={{ width: '22px', height: '22px', padding: 0, backgroundColor: 'white' }}
                                                onClick={() => removeLocalImage(index)}
                                            >
                                                <i className="fa fa-times text-xs"></i>
                                            </button>
                                        </div>
                                    ))}

                                    <label className="d-flex flex-column align-items-center justify-content-center border-radius-lg border-2 border-dashed bg-light-gray cursor-pointer" style={{ width: '120px', height: '120px' }}>
                                        <div className="text-center p-2">
                                            <i className="fa fa-plus-circle text-primary h4 mb-1"></i>
                                            <span className="text-xxs text-primary font-weight-bold d-block">إضافة صور</span>
                                        </div>
                                        <input type="file" hidden multiple accept="image/*" onChange={handleFileChange} />
                                    </label>
                                </div>
                                <div className="mt-2">
                                    <p className="text-xxs text-muted mb-0">
                                        <i className="fa fa-info-circle me-1"></i>
                                        يمكنك اختيار أكثر من صورة وتحديد الصورة الأساسية التي ستظهر أولاً للمستخدم.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Actions at the bottom right */}
                        <div className="col-12 mt-4 pt-4 border-top d-flex gap-2 justify-content-start flex-row-reverse align-items-center">
                            <button type="submit" className="btn bg-gradient-primary mb-0 px-5" disabled={isSubmitting}>
                                <i className="fa fa-save ms-2"></i>
                                {isSubmitting ? 'جاري الحفظ...' : (variant.id === 0 ? 'إضافة المتغير وحفظه' : 'حفظ التعديلات')}
                            </button>
                            <button type="button" className="btn btn-outline-secondary mb-0 px-5" onClick={onCancel}>
                                إلغاء
                            </button>
                        </div>
                    </div>
                </form>
            </div >
        </div >
    );
}

// ============================================
// Variant Image Manager Sub-Component
// ============================================

function VariantImageManager({
    variant,
    onClose,
    onDeleteImage,
    onUploadImage,
    onSetMainImage,
    isSubmitting
}: {
    variant: ProductVariant,
    onClose: () => void,
    onDeleteImage: (id: number) => void,
    onUploadImage: (file: File) => void,
    onSetMainImage: (id: number) => void,
    isSubmitting: boolean
}) {
    return (
        <div className="card border-0 shadow-lg border-radius-lg overflow-hidden mb-4" style={{ border: '2px solid #17c1e8 !important' }}>
            <div className="card-header p-3 bg-gradient-info d-flex justify-content-between align-items-center">
                <h6 className="mb-0 text-white font-weight-bolder"><i className="fa fa-images me-2"></i> إدارة صور المتغير: {variant.color}</h6>
                <button className="btn btn-sm btn-white mb-0" onClick={onClose}>إغلاق النافذة</button>
            </div>
            <div className="card-body p-4 bg-light-gray-soft">
                <div className="row">
                    <div className="col-12">
                        <label className="form-label font-weight-bold mb-3 d-block text-secondary">الصور الحالية المنسوبة لهذا المتغير</label>
                        <div className="d-flex flex-wrap gap-4 justify-content-center p-4 bg-white border-radius-lg shadow-inner">
                            {(() => {
                                const vImages = (variant.productVariantImages?.length ? variant.productVariantImages : variant.images) || [];
                                if (vImages.length === 0) return <div className="text-center py-5 text-muted">لا توجد صور لهذا المتغير بعد.. ابدأ بإضافة صور جديدة</div>;

                                return vImages.map((img) => (
                                    <div key={img.id} className="position-relative bg-white p-2 border-radius-md shadow-sm d-flex flex-column align-items-center variant-image-item" style={{ width: '150px' }}>
                                        <div className="image-container-fixed mb-2 rounded-2 overflow-hidden shadow-xs" style={{ width: '130px', height: '130px' }}>
                                            <img
                                                src={img.imageUrl?.startsWith('http') ? img.imageUrl : `${BASE_URL}/${img.imageUrl || ''}`}
                                                className="w-100 h-100"
                                                style={{ objectFit: 'cover' }}
                                                onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=No+Image'; }}
                                            />
                                        </div>
                                        {img.isMain ? (
                                            <span className="badge bg-gradient-success text-xxs px-3 py-1 mb-1">صورة أساسية</span>
                                        ) : (
                                            <button
                                                type="button"
                                                className="btn btn-link text-info text-xxs p-0 mb-1 font-weight-bold"
                                                onClick={() => onSetMainImage(img.id)}
                                                disabled={isSubmitting}
                                            >
                                                {isSubmitting ? 'جاري التحويل...' : 'تعيين كـ أساسية'}
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            className="btn btn-icon-only btn-rounded btn-outline-danger position-absolute top-0 start-0 m-1"
                                            style={{ width: '25px', height: '25px', padding: 0, backgroundColor: 'white' }}
                                            onClick={() => onDeleteImage(img.id)}
                                            disabled={isSubmitting}
                                        >
                                            <i className="fa fa-times text-xs"></i>
                                        </button>
                                    </div>
                                ));
                            })()}

                            {/* Upload New Image Box */}
                            <label className="d-flex flex-column align-items-center justify-content-center border-radius-lg border-2 border-dashed bg-light-gray cursor-pointer upload-new-box" style={{ width: '150px', height: '190px' }}>
                                <div className="text-center p-3">
                                    <i className="fa fa-plus-circle text-info h3 mb-2"></i>
                                    <span className="text-xs text-info font-weight-bold d-block">إضافة صورة جديدة</span>
                                    <p className="text-xxs text-secondary mt-1 mb-0">اسحب الصورة هنا أو اضغط للاختيار</p>
                                </div>
                                <input type="file" hidden accept="image/*" onChange={(e) => {
                                    if (e.target.files?.[0]) onUploadImage(e.target.files[0]);
                                }} disabled={isSubmitting} />
                            </label>
                        </div>
                    </div>
                </div>
            </div>
            <div className="card-footer p-3 bg-gray-100">
                <p className="text-xxs text-secondary mb-0">
                    <i className="fa fa-info-circle me-1"></i>
                    ملاحظة: الصورة الأساسية هي التي تظهر للمستخدم في واجهة المتجر كأول صورة للمنتج بهذا اللون.
                </p>
            </div>
        </div>
    );
}
