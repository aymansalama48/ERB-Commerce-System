import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray, FormProvider, useFormContext, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import * as ProductApi from "../api/ProductApi";
import * as LookupApi from "../api/LookupApi";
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
    subCategoryIds?: number[];
}

// ============================================
// Schemas
// ============================================

const propertySchema = z.object({
    Title: z.string().min(1, "اسم الخاصية مطلوب"),
    Value: z.string().min(1, "قيمة الخاصية مطلوبة").max(200, "النص طويل جداً (بحد أقصى 200 حرف)"),
});

const variantImageSchema = z.object({
    File: z.any().optional(),
    IsMain: z.boolean(),
    PreviewUrl: z.string().optional(),
});

// Helper for Arabic numeric validation
const arabicNumberSchema = (label: string, isInt: boolean = false) =>
    z.any()
        .transform((val) => {
            if (typeof val === 'number') return val;
            const str = String(val).replace(/,/g, '.');
            return str === '' ? NaN : Number(str);
        })
        .refine((val) => !Number.isNaN(val), { message: "يجب إدخال رقم" })
        .refine((val) => val >= 0, { message: `${label} يجب أن يكون 0 أو أكثر` })
        .refine((val) => !isInt || Number.isInteger(val), { message: `${label} يجب أن يكون رقم صحيح` });

const variantSchema = z.object({
    SKU: z.string().min(1, "كود المنتج (SKU) مطلوب"),
    Color: z.string().min(1, "اللون مطلوب"),
    PurchasePrice: arabicNumberSchema("سعر الشراء"),
    Price: arabicNumberSchema("سعر البيع"),
    DiscountPercent: arabicNumberSchema("نسبة الخصم").refine((val) => val <= 100, { message: "النسبة لا تتعدى 100%" }),
    DiscountPrice: arabicNumberSchema("سعر الخصم"),
    Stock: arabicNumberSchema("الكمية", true),
    Images: z.array(variantImageSchema).min(1, "يجب إضافة صورة واحدة على الأقل"),
    Properties: z.array(propertySchema).optional(),
});

const productSchema = z.object({
    NameAR: z.string().min(3, "الاسم بالعربية مطلوب (3 أحرف ع الأقل)"),
    NameEN: z.string().min(3, "الاسم بالإنجليزية مطلوب (3 أحرف ع الأقل)"),
    Description: z.string().min(10, "الوصف مطلوب (10 أحرف ع الأقل)"),
    MainCategoryID: z.number().min(1, "يجب اختيار الفئة الرئيسية"),
    SubCategoryID: z.number().min(1, "يجب اختيار الفئة الفرعية"),
    BrandID: z.number().min(1, "يجب اختيار العلامة التجارية"),
    MainImage: z.any().refine((file) => file instanceof FileList ? file.length > 0 : !!file, "الصورة الرئيسية مطلوبة"),
    IsActive: z.boolean(),
    TaxID: z.number().optional(),
    Variants: z.array(variantSchema).min(1, "يجب إضافة متغير واحد على الأقل"),
});

type ProductFormValues = z.infer<typeof productSchema>;

const defaultValues: ProductFormValues = {
    NameAR: "",
    NameEN: "",
    Description: "",
    MainCategoryID: 0,
    SubCategoryID: 0,
    BrandID: 0,
    MainImage: undefined,
    IsActive: true,
    TaxID: 0,
    Variants: [
        {
            SKU: "",
            Color: "",
            PurchasePrice: 0,
            Price: 0,
            DiscountPercent: 0,
            DiscountPrice: 0,
            Stock: 0,
            Images: [],
            Properties: []
        },
    ],
};

// ============================================
// Components
// ============================================

const VariantItem = ({ index, removeVariant, selectedTaxPercentage }: { index: number, removeVariant: (index: number) => void, selectedTaxPercentage: number }) => {
    const { register, control, watch, setValue, getValues, formState: { errors } } = useFormContext<ProductFormValues>();

    // Local state for images to ensure immediate UI updates
    const [localImages, setLocalImages] = useState<Array<{ File: any, IsMain: boolean, PreviewUrl: string }>>([]);

    const { fields: propFields, append: appendProp, remove: removeProp } = useFieldArray({
        control,
        name: `Variants.${index}.Properties`
    });

    const { append: appendImage, remove: removeImage } = useFieldArray({
        control,
        name: `Variants.${index}.Images`
    });


    // Watch values for calculation using useWatch for better reactivity
    const priceWatch = useWatch({ control, name: `Variants.${index}.Price` });
    const percentWatch = useWatch({ control, name: `Variants.${index}.DiscountPercent` });
    const discountPriceWatch = useWatch({ control, name: `Variants.${index}.DiscountPrice` });

    useEffect(() => {
        const p = parseFloat(String(priceWatch || 0));
        const d = parseFloat(String(percentWatch || 0));
        let final = p;

        if (p > 0 && d > 0) {
            final = p - (p * (Math.min(d, 100) / 100));
        }

        const calculated = Number(final.toFixed(2));
        if (discountPriceWatch !== calculated) {
            setValue(`Variants.${index}.DiscountPrice`, calculated, { shouldValidate: true });
        }
    }, [priceWatch, percentWatch, discountPriceWatch, index, setValue]);

    // حساب السعر بعد الضريبة
    const priceAfterTax = useMemo(() => {
        const p = parseFloat(String(discountPriceWatch || 0));
        if (p > 0 && selectedTaxPercentage > 0) {
            return Number((p + (p * (selectedTaxPercentage / 100))).toFixed(2));
        }
        return p;
    }, [discountPriceWatch, selectedTaxPercentage]);

    // Sync local images with form state on mount
    useEffect(() => {
        const formImages = getValues(`Variants.${index}.Images`) || [];
        if (formImages.length > 0 && localImages.length === 0) {
            setLocalImages(formImages.map(img => ({
                File: img?.File || null,
                IsMain: img?.IsMain || false,
                PreviewUrl: img?.PreviewUrl || ''
            })));
        }
    }, [getValues, index, localImages.length]);

    const setVariantMainImage = (imgIndex: number) => {
        const updated = localImages.map((img, i) => ({
            ...img,
            IsMain: i === imgIndex
        }));
        setLocalImages(updated);
        // Sync with form state
        updated.forEach((img, i) => {
            setValue(`Variants.${index}.Images.${i}.IsMain`, img.IsMain);
        });
    };

    const handleImageRemove = (imgIndex: number) => {
        const wasMain = localImages[imgIndex]?.IsMain;
        const updated = localImages.filter((_, i) => i !== imgIndex);

        // If we removed the main image and there are other images left, set the first one as main
        if (wasMain && updated.length > 0) {
            updated[0].IsMain = true;
        }

        setLocalImages(updated);
        removeImage(imgIndex);

        // Final sync of main image status in form state if we reassigned it
        if (wasMain && updated.length > 0) {
            // After removeImage, the new first image is at index 0
            setValue(`Variants.${index}.Images.0.IsMain`, true);
        }
    };

    const variantError = errors.Variants?.[index];

    // Helper to get input classes (removed is-invalid to hide the red icon)
    const getInputClass = (filled: any) => `input-group input-group-outline ${filled ? 'is-filled' : ''}`;

    // Helper values for filled state
    const values = watch(`Variants.${index}`);

    return (
        <div className="card border mb-3 shadow-none subcategory-item">
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                <h6 className="text-sm font-weight-bold mb-0">متغير رقم {index + 1}</h6>
                <button
                    type="button"
                    className="btn btn-link text-danger p-0 mb-0"
                    onClick={() => removeVariant(index)}
                    title="حذف المتغير"
                >
                    <i className="fa fa-trash"></i> حذف
                </button>
            </div>

            <div className="card-body p-0">
                <div className="row">
                    <div className="col-md-3 mb-3 text-end">
                        <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-barcode me-1"></i> كود المنتج (SKU) <span className="text-danger">*</span></label>
                        <div className={getInputClass(values.SKU)}>
                            <input type="text" className="form-control text-end" {...register(`Variants.${index}.SKU`)} placeholder="مثال: PRD-001" />
                        </div>
                        {variantError?.SKU && <small className="text-danger text-xs">{variantError.SKU.message}</small>}
                    </div>
                    <div className="col-md-3 mb-3 text-end">
                        <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-palette me-1"></i> اللون أو المسمى <span className="text-danger">*</span></label>
                        <div className={getInputClass(values.Color)}>
                            <input type="text" className="form-control text-end" {...register(`Variants.${index}.Color`)} placeholder="مثال: أحمر / XL" />
                        </div>
                        {variantError?.Color && <small className="text-danger text-xs">{variantError.Color.message}</small>}
                    </div>
                    <div className="col-md-3 mb-3 text-end">
                        <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-cubes me-1"></i> الكمية (Stock) <span className="text-info text-xxs">(من فواتير الشراء فقط)</span></label>
                        <div className={getInputClass(true)}>
                            <input type="number" className="form-control text-end bg-light" {...register(`Variants.${index}.Stock`, { valueAsNumber: true })} readOnly style={{ cursor: 'not-allowed' }} />
                        </div>
                        {variantError?.Stock && <small className="text-danger text-xs d-block mt-1 font-weight-bold">{variantError.Stock.message}</small>}
                    </div>
                    <div className="col-md-3 mb-3 text-end">
                        <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-shopping-cart me-1"></i> سعر الشراء <span className="text-info text-xxs">(من فواتير الشراء فقط)</span></label>
                        <div className={getInputClass(true)}>
                            <input type="number" step="any" className="form-control text-end bg-light" {...register(`Variants.${index}.PurchasePrice`, { valueAsNumber: true })} readOnly style={{ cursor: 'not-allowed' }} />
                        </div>
                        {variantError?.PurchasePrice && <small className="text-danger text-xs d-block mt-1 font-weight-bold">{variantError.PurchasePrice.message}</small>}
                    </div>

                    <div className="col-md-3 mb-3 text-end">
                        <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-tag me-1"></i> سعر البيع <span className="text-danger">*</span></label>
                        <div className={getInputClass(true)}>
                            <input
                                type="number"
                                step="any"
                                className="form-control text-end"
                                {...register(`Variants.${index}.Price`, {
                                    valueAsNumber: true
                                })}
                            />
                        </div>
                        {variantError?.Price && <small className="text-danger text-xs d-block mt-1 font-weight-bold">{variantError.Price.message}</small>}
                    </div>
                    <div className="col-md-3 mb-3 text-end">
                        <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-percent me-1"></i> نسبة الخصم (%)</label>
                        <div className={getInputClass(true)}>
                            <input
                                type="number"
                                step="any"
                                max="100"
                                className="form-control text-end"
                                {...register(`Variants.${index}.DiscountPercent`, {
                                    valueAsNumber: true
                                })}
                            />
                        </div>
                        {variantError?.DiscountPercent && <small className="text-danger text-xs d-block mt-1 font-weight-bold">{variantError.DiscountPercent.message}</small>}
                    </div>
                    <div className="col-md-3 mb-3 text-end">
                        <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-money-bill-wave me-1"></i> السعر بعد الخصم</label>
                        <div className="input-group input-group-outline is-filled text-end">
                            <input type="text" readOnly className="form-control bg-light text-end font-weight-bold" value={`${discountPriceWatch || 0} ج.م`} />
                        </div>
                    </div>
                    <div className="col-md-3 mb-3 text-end">
                        <label className="form-label text-xs font-weight-bold mb-1 text-secondary"><i className="fa fa-hand-holding-usd me-1"></i> السعر النهائي (بعد الضريبة)</label>
                        <div className="input-group input-group-outline is-filled text-end">
                            <input type="text" readOnly className="form-control bg-light text-end font-weight-bold text-primary" value={`${priceAfterTax || 0} ج.م`} />
                        </div>
                    </div>
                </div>

                <div className="mt-2">
                    <button
                        className="btn btn-sm btn-outline-secondary w-100 text-end d-flex justify-content-between align-items-center mb-0 py-2 px-3"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#collapseProps-${index}`}
                        aria-expanded="false"
                        style={{ borderRadius: '10px', borderStyle: 'solid', borderWidth: '1px' }}
                    >
                        <span><i className="fa fa-list-ul me-2 text-primary"></i> <span className="font-weight-bold">الخصائص الإضافية (PROPERTIES)</span></span>
                        <i className="fa fa-chevron-down text-xs"></i>
                    </button>
                    <div className="collapse mt-2" id={`collapseProps-${index}`}>
                        <div className="card card-body bg-light p-3">
                            <div className="text-secondary text-xs mb-3">
                                <i className="fa fa-info-circle me-1"></i> أضف خصائص ومميزات اضافيه للمنتج (مثال: نوع الذاكرة، حجم الشاشة).
                            </div>
                            <div className="row">
                                {propFields.length === 0 ? (
                                    <div className="col-12">
                                        <div className="text-center py-4 border border-2 border-dashed rounded-3 bg-white mb-3" style={{ borderColor: '#e9ecef !important' }}>
                                            <i className="fa fa-list-ul text-muted mb-2 d-block fa-2x"></i>
                                            <p className="text-secondary mb-0 text-sm">لا توجد خصائص مضافة حالياً لهذا المتغير</p>
                                        </div>
                                    </div>
                                ) : (
                                    propFields.map((prop, pIndex) => (
                                        <div key={prop.id} className="col-12 mb-3">
                                            <div className="row g-3">
                                                <div className="col-md-5 text-end">
                                                    <label className="form-label text-xs font-weight-bold mb-1 text-secondary">اسم الخاصية <span className="text-danger">*</span></label>
                                                    <div className="input-group input-group-outline is-filled">
                                                        <input
                                                            type="text"
                                                            className="form-control text-end"
                                                            placeholder="مثال: المعالج"
                                                            {...register(`Variants.${index}.Properties.${pIndex}.Title`)}
                                                        />
                                                    </div>
                                                    {variantError?.Properties?.[pIndex]?.Title && <small className="text-danger text-xs d-block mt-1">{variantError.Properties[pIndex]?.Title?.message}</small>}
                                                </div>
                                                <div className="col-md-5 text-end">
                                                    <label className="form-label text-xs font-weight-bold mb-1 text-secondary">قيمة الخاصية</label>
                                                    <div className="input-group input-group-outline is-filled">
                                                        <input
                                                            type="text"
                                                            className="form-control text-end"
                                                            placeholder="مثال: Intel i7"
                                                            {...register(`Variants.${index}.Properties.${pIndex}.Value`)}
                                                        />
                                                    </div>
                                                    {variantError?.Properties?.[pIndex]?.Value && <small className="text-danger text-xs d-block mt-1">{variantError.Properties[pIndex]?.Value?.message}</small>}
                                                </div>
                                                <div className="col-md-2 d-flex align-items-end pb-1">
                                                    <button
                                                        type="button"
                                                        className="btn btn-link text-danger mb-0 p-2 w-100 font-weight-bold"
                                                        onClick={() => removeProp(pIndex)}
                                                        title="حذف الخاصية"
                                                    >
                                                        <i className="fa fa-trash ms-1"></i> حذف
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                            <button type="button" className="btn btn-sm btn-outline-primary mb-0 mt-2" onClick={() => appendProp({ Title: "", Value: "" })}>
                                <i className="fa fa-plus me-1"></i> إضافة خاصية جديدة
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-4">
                    <button
                        className="btn btn-sm btn-outline-secondary w-100 text-end d-flex justify-content-between align-items-center mb-0 py-2 px-3"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#collapseImages-${index}`}
                        aria-expanded="false"
                        style={{ borderRadius: '10px', borderStyle: 'solid', borderWidth: '1px' }}
                    >
                        <span><i className="fa fa-images me-2 text-primary"></i> <span className="font-weight-bold">صور المتغير (VARIANT IMAGES)</span></span>
                        <i className="fa fa-chevron-down text-xs"></i>
                    </button>

                    <div className="collapse mt-2" id={`collapseImages-${index}`}>
                        <div className="variant-image-manager p-3 border border-2 border-dashed rounded-3 bg-white mb-3" style={{ borderColor: '#e9ecef !important' }}>
                            <div className="d-flex justify-content-between align-items-center mb-3 px-1 border-bottom pb-2">
                                <span className="text-xxs text-muted"><i className="fa fa-info-circle me-1"></i> يمكنك اختيار عدة صور معاً</span>
                                <span className="text-xs font-weight-bold text-dark text-uppercase">المعرض (Gallery)</span>
                            </div>

                            <div className="row g-3 justify-content-center">
                                {localImages.map((localImg, imgIndex) => {
                                    const isMain = localImg?.IsMain || false;
                                    const preview = localImg?.PreviewUrl;

                                    return (
                                        <div key={imgIndex} className="col-md-2 col-sm-4 col-6">
                                            <div className={`position-relative rounded-3 overflow-hidden shadow-sm border ${isMain ? 'border-primary border-3 shadow-md' : 'border-light'}`} style={{ height: '140px' }}>
                                                <img src={preview} alt="variant" className="w-100 h-100 object-fit-cover" />

                                                {/* Action Buttons Overlay */}
                                                <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-between transition-all">
                                                    {/* Delete Button (Top Right) */}
                                                    <div className="d-flex justify-content-end p-1">
                                                        <button
                                                            type="button"
                                                            className="btn btn-icon-only btn-rounded btn-danger btn-xs mb-0 shadow-sm d-flex align-items-center justify-content-center"
                                                            style={{ width: '24px', height: '24px', minWidth: '24px', zIndex: 10 }}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleImageRemove(imgIndex);
                                                            }}
                                                            title="حذف الصورة"
                                                        >
                                                            <i className="fa fa-trash-alt" style={{ fontSize: '10px' }}></i>
                                                        </button>
                                                    </div>

                                                    {/* Set Main Button (Bottom Bar) */}
                                                    <div className="p-0">
                                                        <button
                                                            type="button"
                                                            className={`btn btn-xs mb-0 w-100 rounded-0 py-2 border-0 font-weight-bold text-xxs ${isMain ? 'bg-gradient-primary text-white' : 'bg-dark text-white hover-bg-dark opacity-90'}`}
                                                            onClick={() => setVariantMainImage(imgIndex)}
                                                        >
                                                            {isMain ? (
                                                                <><i className="fa fa-check-circle me-1"></i> الأساسية</>
                                                            ) : (
                                                                'تعيين كافتراضية'
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>

                                                {isMain && (
                                                    <div className="position-absolute top-0 start-0 m-1">
                                                        <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '20px', height: '20px' }}>
                                                            <i className="fa fa-star text-xxs"></i>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}

                                {/* Centered Upload Button Box */}
                                <div className="col-md-2 col-sm-4 col-6">
                                    <label className="w-100 h-100 d-flex flex-column align-items-center justify-content-center border border-2 border-dashed border-primary rounded-3 cursor-pointer hover-bg-light transition-all mb-0 shadow-xs"
                                        style={{ height: '140px', minHeight: '140px', backgroundColor: '#f8f9fa' }}>
                                        <div className="bg-white rounded-circle p-2 shadow-xs mb-2 border">
                                            <i className="fa fa-plus text-primary"></i>
                                        </div>
                                        <span className="text-xs font-weight-bolder text-primary">إضافة صور</span>
                                        <span className="text-xxs text-secondary mt-1">المعرض</span>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            hidden
                                            onChange={(e) => {
                                                if (e.target.files) {
                                                    const files = Array.from(e.target.files);
                                                    const existingCount = localImages.length;

                                                    files.forEach((file, fIdx) => {
                                                        const previewUrl = URL.createObjectURL(file);
                                                        // Only set as main if it's the very first image overall
                                                        const isMain = existingCount === 0 && fIdx === 0;

                                                        setLocalImages(prev => [...prev, { File: file, IsMain: isMain, PreviewUrl: previewUrl }]);
                                                        appendImage({ File: file, IsMain: isMain, PreviewUrl: previewUrl });
                                                    });
                                                    e.target.value = '';
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>

                            {localImages.length === 0 && (
                                <div className="text-center py-2 mt-2">
                                    <p className="text-xs text-muted mb-0">يرجى اختيار صور للمنتج، أول صورة يتم رفعها هي الافتراضية</p>
                                </div>
                            )}
                        </div>
                    </div>
                    {variantError?.Images && (
                        <div className="text-center mt-2">
                            <small className="text-danger font-weight-bold">{variantError.Images.message}</small>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// ============================================
// Main Page Component
// ============================================
export default function AddProductPage() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'info' | 'variants' | 'images'>('info');

    // Data State
    const [mainCategories, setMainCategories] = useState<MainCategory[]>([]);
    const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [taxes, setTaxes] = useState<any[]>([]);
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [mainImagePreview, setMainImagePreview] = useState<string | null>(null);

    const methods = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues,
        mode: "onChange"
    });

    const {
        register,
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
        watch,
        trigger,
    } = methods;

    const { fields: variantFields, append: appendVariant, remove: removeVariant } = useFieldArray({
        control,
        name: "Variants",
    });

    const selectedMainCategoryId = watch("MainCategoryID");
    const selectedSubCategoryId = watch("SubCategoryID");
    const mainImageFile = watch("MainImage");
    const nameAR = watch("NameAR");
    const nameEN = watch("NameEN");
    const description = watch("Description");
    const selectedTaxId = watch("TaxID");

    const selectedTaxPercentage = useMemo(() => {
        const tax = taxes.find(t => t.id === selectedTaxId);
        return tax ? tax.percentage : 0;
    }, [selectedTaxId, taxes]);

    useEffect(() => {
        if (mainImageFile && mainImageFile.length > 0) {
            setMainImagePreview(URL.createObjectURL(mainImageFile[0]));
        } else {
            setMainImagePreview(null);
        }
    }, [mainImageFile]);

    // Fetch Initial Data (MainCategories)
    useEffect(() => {
        const fetchData = async () => {
            setIsLoadingData(true);
            try {
                const mainCatData = await LookupApi.getMainCategoriesLookup(true);
                setMainCategories(mainCatData);

                const taxesData = await LookupApi.getTaxesLookup();
                setTaxes(taxesData);
            } catch (error) {
                console.error("Error fetching data:", error);
                Swal.fire({ icon: 'error', title: 'خطأ', text: 'حدث خطأ في جلب البيانات الأساسية' });
            } finally {
                setIsLoadingData(false);
            }
        };
        fetchData();
    }, []);

    // Fetch SubCategories
    useEffect(() => {
        if (!selectedMainCategoryId) {
            setSubCategories([]);
            setBrands([]);
            return;
        }
        const fetchSubCategories = async () => {
            try {
                const items = await LookupApi.getSubCategoriesLookup(selectedMainCategoryId);
                setSubCategories(items);
            } catch (error) {
                console.error("Error fetching subcategories:", error);
            }
        };
        fetchSubCategories();
    }, [selectedMainCategoryId]);

    // Fetch Brands
    useEffect(() => {
        if (!selectedSubCategoryId) {
            setBrands([]);
            return;
        }
        const fetchBrands = async () => {
            try {
                const items = await LookupApi.getBrandsLookup(selectedSubCategoryId);
                setBrands(items);
            } catch (error) {
                console.error("Error fetching brands:", error);
            }
        };
        fetchBrands();
    }, [selectedSubCategoryId]);

    const onSubmit = async (data: ProductFormValues) => {
        const formData = new FormData();
        formData.append("NameAR", data.NameAR);
        formData.append("NameEN", data.NameEN);
        formData.append("Description", data.Description || "");
        formData.append("SubCategoryID", data.SubCategoryID.toString());
        formData.append("BrandID", data.BrandID.toString());
        formData.append("IsActive", (data.IsActive ?? true).toString());
        formData.append("TaxID", (data.TaxID || 0).toString());

        if (data.MainImage && data.MainImage instanceof FileList && data.MainImage.length > 0) {
            formData.append("MainImage", data.MainImage[0]);
        }

        data.Variants.forEach((variant, vIndex) => {
            formData.append(`Variants[${vIndex}].SKU`, variant.SKU);
            formData.append(`Variants[${vIndex}].Color`, variant.Color);
            formData.append(`Variants[${vIndex}].PurchasePrice`, variant.PurchasePrice.toString());
            formData.append(`Variants[${vIndex}].Price`, variant.Price.toString());
            formData.append(`Variants[${vIndex}].DiscountPrice`, (variant.DiscountPrice || 0).toString());
            formData.append(`Variants[${vIndex}].DiscountPercent`, (variant.DiscountPercent || 0).toString());
            formData.append(`Variants[${vIndex}].Stock`, variant.Stock.toString());

            variant.Properties?.forEach((prop, pIndex) => {
                formData.append(`Variants[${vIndex}].Properties[${pIndex}].Title`, prop.Title);
                formData.append(`Variants[${vIndex}].Properties[${pIndex}].Value`, prop.Value || "");
            });

            variant.Images?.forEach((img, iIndex) => {
                if (img.File) {
                    formData.append(`Variants[${vIndex}].Images[${iIndex}].File`, img.File);
                }
                formData.append(`Variants[${vIndex}].Images[${iIndex}].IsMain`, img.IsMain.toString());
            });
        });

        try {
            await ProductApi.createProduct(formData);

            Swal.fire({
                icon: 'success',
                title: 'تم الإضافة',
                text: 'تم إضافة المنتج بنجاح',
                timer: 2000,
                showConfirmButton: false
            }).then(() => navigate('/products/list'));

        } catch (error: any) {
            console.error("Error submitting product:", error);
            const errorMessage = error.response?.data?.title || error.response?.data?.message || "حدث خطأ أثناء إضافة المنتج";
            Swal.fire({ icon: 'error', title: 'خطأ', text: errorMessage });
        }
    };

    const handleNext = async () => {
        let valid = false;
        if (activeTab === 'info') {
            valid = await trigger(['NameAR', 'NameEN', 'Description', 'MainCategoryID', 'SubCategoryID', 'BrandID', 'IsActive']);
            if (valid) setActiveTab('variants');
        } else if (activeTab === 'variants') {
            valid = await trigger('Variants');
            if (valid) setActiveTab('images');
        } else if (activeTab === 'images') {
            valid = await trigger('MainImage');
            if (valid) await handleSubmit(onSubmit as any)();
        }
    };

    const handleBack = () => {
        if (activeTab === 'variants') setActiveTab('info');
        else if (activeTab === 'images') setActiveTab('variants');
        else navigate(-1);
    };

    // Helper to get input classes for main form (removed is-invalid)
    const getInputClass = (filled: any) => `input-group input-group-outline ${filled ? 'is-filled' : ''}`;

    return (
        <FormProvider {...methods}>
            <div className="container-fluid py-4">
                <div className="row">
                    <div className="col-12 mx-auto">
                        <div className="card categories-card">

                            <div className="card-header-professional">
                                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                                    <h5 className="mb-0 text-white">إضافة منتج جديد</h5>
                                    <button className="btn btn-white btn-sm shadow-sm" onClick={() => navigate(-1)}>
                                        <i className="fa fa-arrow-right ms-2"></i> العودة
                                    </button>
                                </div>
                            </div>

                            <div className="card-body">
                                <form>
                                    <div className="nav-wrapper position-relative end-0 mb-4">
                                        <ul className="nav nav-pills nav-fill p-1" role="tablist" style={{ background: '#f8f9fa', borderRadius: '0.75rem' }}>
                                            <li className="nav-item">
                                                <a
                                                    className={`nav-link mb-0 px-0 py-1 cursor-pointer ${activeTab === 'info' ? 'active bg-white shadow' : ''}`}
                                                    onClick={() => setActiveTab('info')}
                                                    style={{ borderRadius: '0.5rem', transition: 'all 0.3s ease' }}
                                                >
                                                    <i className="fa fa-info-circle ms-2" style={{ color: activeTab === 'info' ? '#e91e63' : '#344767' }}></i>
                                                    <span className="ms-1 font-weight-bold" style={{ color: activeTab === 'info' ? '#344767' : '#7b809a' }}>البيانات الأساسية</span>
                                                    {Object.keys(errors).some(k => ['NameAR', 'NameEN', 'Description', 'BrandID'].includes(k)) && <span className="text-danger ms-2">•</span>}
                                                </a>
                                            </li>
                                            <li className="nav-item">
                                                <a
                                                    className={`nav-link mb-0 px-0 py-1 cursor-pointer ${activeTab === 'variants' ? 'active bg-white shadow' : ''}`}
                                                    onClick={() => setActiveTab('variants')}
                                                    style={{ borderRadius: '0.5rem', transition: 'all 0.3s ease' }}
                                                >
                                                    <i className="fa fa-tags ms-2" style={{ color: activeTab === 'variants' ? '#e91e63' : '#344767' }}></i>
                                                    <span className="ms-1 font-weight-bold" style={{ color: activeTab === 'variants' ? '#344767' : '#7b809a' }}>المتغيرات (Variants)</span>
                                                    {errors.Variants && <span className="text-danger ms-2">•</span>}
                                                </a>
                                            </li>
                                            <li className="nav-item">
                                                <a
                                                    className={`nav-link mb-0 px-0 py-1 cursor-pointer ${activeTab === 'images' ? 'active bg-white shadow' : ''}`}
                                                    onClick={() => setActiveTab('images')}
                                                    style={{ borderRadius: '0.5rem', transition: 'all 0.3s ease' }}
                                                >
                                                    <i className="fa fa-image ms-2" style={{ color: activeTab === 'images' ? '#e91e63' : '#344767' }}></i>
                                                    <span className="ms-1 font-weight-bold" style={{ color: activeTab === 'images' ? '#344767' : '#7b809a' }}>الصورة الرئيسية</span>
                                                    {errors.MainImage && <span className="text-danger ms-2">•</span>}
                                                </a>
                                            </li>
                                        </ul>
                                    </div>

                                    <div className="tab-content">
                                        <div className={activeTab === 'info' ? 'd-block' : 'd-none'}>
                                            <div className="form-section">
                                                <div className="section-header">
                                                    <h6 className="mb-0">المعلومات الأساسية</h6>
                                                    <i className="fa fa-info-circle me-2"></i>
                                                </div>
                                                <div className="section-content">
                                                    {isLoadingData ? <div className="text-center py-5"><ChipLoader visible={isLoadingData} pageName="إضافة منتج" /></div> : (

                                                        <div className="row">
                                                            <div className="col-12 mb-3">
                                                                <div className="form-check form-switch ps-0">
                                                                    <label className="form-check-label text-body ms-3 text-truncate w-80 mb-0" htmlFor="flexSwitchCheckDefault">تفعيل المنتج (Is Active)</label>
                                                                    <input className="form-check-input ms-auto" type="checkbox" id="flexSwitchCheckDefault" {...register("IsActive")} />
                                                                </div>
                                                            </div>
                                                            <div className="col-md-6 mb-4">
                                                                <label className="form-label mb-2">الاسم بالعربية <span className="text-danger">*</span></label>
                                                                <div className={getInputClass(nameAR)}>
                                                                    <input type="text" className="form-control" {...register("NameAR")} placeholder="اسم المنتج..." />
                                                                </div>
                                                                {errors.NameAR && <small className="text-danger d-block mt-1">{errors.NameAR.message}</small>}
                                                            </div>
                                                            <div className="col-md-6 mb-4">
                                                                <label className="form-label mb-2">الاسم بالإنجليزية <span className="text-danger">*</span></label>
                                                                <div className={getInputClass(nameEN)}>
                                                                    <input type="text" className="form-control" {...register("NameEN")} placeholder="Product Name..." />
                                                                </div>
                                                                {errors.NameEN && <small className="text-danger d-block mt-1">{errors.NameEN.message}</small>}
                                                            </div>
                                                            <div className="col-12 mb-4">
                                                                <label className="form-label mb-2">الوصف <span className="text-danger">*</span></label>
                                                                <div className={getInputClass(description)}>
                                                                    <textarea className="form-control" rows={4} {...register("Description")} placeholder="وصف تفصيلي للمنتج..." />
                                                                </div>
                                                                {errors.Description && <small className="text-danger d-block mt-1">{errors.Description.message}</small>}
                                                            </div>
                                                            <div className="col-md-4 mb-4">
                                                                <label className="form-label mb-2">الفئة الرئيسية <span className="text-danger">*</span></label>
                                                                <div className={getInputClass(watch('MainCategoryID'))}>
                                                                    <select className="form-control" {...register("MainCategoryID", { valueAsNumber: true })}>
                                                                        <option value={0}>اختر الفئة الرئيسية...</option>
                                                                        {mainCategories.map(mc => <option key={mc.id} value={mc.id}>{mc.name}</option>)}
                                                                    </select>
                                                                </div>
                                                                {errors.MainCategoryID && <small className="text-danger d-block mt-1">{errors.MainCategoryID.message}</small>}
                                                            </div>
                                                            <div className="col-md-4 mb-4">
                                                                <label className="form-label mb-2">الفئة الفرعية <span className="text-danger">*</span></label>
                                                                <div className={getInputClass(watch('SubCategoryID'))}>
                                                                    <select className="form-control" {...register("SubCategoryID", { valueAsNumber: true })} disabled={!selectedMainCategoryId}>
                                                                        <option value={0}>اختر الفئة الفرعية...</option>
                                                                        {subCategories.map(sc => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
                                                                    </select>
                                                                </div>
                                                                {errors.SubCategoryID && <small className="text-danger d-block mt-1">{errors.SubCategoryID.message}</small>}
                                                            </div>
                                                            <div className="col-md-4 mb-4">
                                                                <label className="form-label mb-2">العلامة التجارية <span className="text-danger">*</span></label>
                                                                <div className={getInputClass(watch('BrandID'))}>
                                                                    <select className="form-control" {...register("BrandID", { valueAsNumber: true })} disabled={!selectedSubCategoryId}>
                                                                        <option value={0}>اختر العلامة التجارية...</option>
                                                                        {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                                                                    </select>
                                                                </div>
                                                                {errors.BrandID && <small className="text-danger d-block mt-1">{errors.BrandID.message}</small>}
                                                            </div>
                                                            <div className="col-md-12 mb-4">
                                                                <label className="form-label mb-2">نوع الضريبة المطبقة</label>
                                                                <div className={getInputClass(watch('TaxID'))}>
                                                                    <select className="form-control" {...register("TaxID", { valueAsNumber: true })}>
                                                                        {taxes.map(t => <option key={t.id} value={t.id}>{t.name} </option>)}
                                                                    </select>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className={activeTab === 'variants' ? 'd-block' : 'd-none'}>
                                            <div className="form-section">
                                                <div className="section-header d-flex justify-content-between align-items-center">
                                                    <div className="d-flex align-items-center">
                                                        <h6 className="mb-0">إدارة المتغيرات</h6>
                                                        <i className="fa fa-tags me-2"></i>
                                                    </div>
                                                </div>
                                                <div className="section-content">
                                                    {variantFields.map((field, index) => (
                                                        <VariantItem
                                                            key={field.id}
                                                            index={index}
                                                            removeVariant={removeVariant}
                                                            selectedTaxPercentage={selectedTaxPercentage}
                                                        />
                                                    ))}
                                                    {errors.Variants && <p className="text-danger text-center mt-2">{errors.Variants.message}</p>}
                                                    {variantFields.length === 0 && <p className="text-center text-secondary py-4">لا توجد متغيرات. أضف واحداً على الأقل.</p>}

                                                    <div className="text-center mt-4">
                                                        <button type="button" className="btn btn-sm btn-primary mb-0" onClick={() => appendVariant({ SKU: "", Color: "", PurchasePrice: 0, Price: 0, DiscountPercent: 0, DiscountPrice: 0, Stock: 0, Images: [], Properties: [] })}>
                                                            <i className="fa fa-plus me-1"></i> إضافة متغير
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className={activeTab === 'images' ? 'd-block' : 'd-none'}>
                                            <div className="form-section">
                                                <div className="section-header">
                                                    <h6 className="mb-0">الصورة الرئيسية للمنتج</h6>
                                                    <i className="fa fa-images me-2"></i>
                                                </div>
                                                <div className="section-content text-center py-4">
                                                    <div className="mb-4 d-flex justify-content-center">
                                                        {mainImagePreview ? (
                                                            <img src={mainImagePreview} alt="main-preview" className="img-thumbnail shadow" style={{ maxHeight: '300px', maxWidth: '100%' }} />
                                                        ) : (
                                                            <div className="border border-dashed p-5 rounded text-secondary bg-light">
                                                                <i className="fa fa-image fa-3x mb-3"></i>
                                                                <p>لم يتم اختيار صورة بعد</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="col-md-6 mx-auto">
                                                        <label className="form-label">رفع الصورة الرئيسية <span className="text-danger">*</span></label>
                                                        <input type="file" className="form-control" accept="image/*" {...register("MainImage")} />
                                                        {errors.MainImage && <small className="text-danger d-block mt-2">{errors.MainImage.message as string}</small>}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="card-footer d-flex justify-content-end mt-3 p-3">
                                        <button type="button" className="btn btn-light ms-2" onClick={handleBack}>
                                            {activeTab === 'info' ? 'إلغاء' : 'سابق'}
                                        </button>
                                        <button type="button" className="btn btn-primary" disabled={isSubmitting} onClick={handleNext}>
                                            {isSubmitting ? (
                                                <><span className="spinner-border spinner-border-sm me-2"></span> جاري الحفظ...</>
                                            ) : (
                                                <>{activeTab === 'images' ? <>حفظ المنتج <i className="fa fa-save me-2"></i></> : <>التالي <i className="fa fa-arrow-left me-2"></i></>}</>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </FormProvider>
    );
}
