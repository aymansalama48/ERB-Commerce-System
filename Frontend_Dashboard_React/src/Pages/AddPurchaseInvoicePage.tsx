import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useFieldArray, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import * as LookupApi from "../api/LookupApi";
import * as ProductApi from "../api/ProductApi";
import * as PurchaseInvoiceApi from "../api/PurchaseInvoiceApi";
import * as InventoryApi from "../api/InventoryApi";
import { BASE_URL } from "../api/ApiConfig";
import Swal from 'sweetalert2';
import ChipLoader from "../components/ChipLoader";
import { AlertTriangle, PackageX, X, Search, PlusCircle } from 'lucide-react';
import SearchableSelect from "../components/SearchableSelect";
import ProductSelectionModal from "../components/ProductSelectionModal";

interface Supplier {
    id: number;
    name: string;
}

interface ProductProperty {
    id: number;
    title: string;
    value: string;
}

interface Variant {
    id: number;
    sku?: string;
    color: string;
    purchasePrice: number;
    productVariantProperties?: ProductProperty[];
    properties?: ProductProperty[];
    productVariantImages?: { id: number, imageUrl: string, isMain: boolean }[];
}

interface Product {
    id: number;
    nameAR: string;
    nameEN?: string;
    variants?: Variant[];
    productVariants?: Variant[];
    mainImageUrl?: string;
}

// ============================================
// Schemas
// ============================================

const invoiceItemSchema = z.object({
    productID: z.number().min(1, "يجب اختيار المنتج"),
    productVariantID: z.number().min(1, "يجب اختيار النوع"),
    quantity: z.string().min(1, "ادخل الكمية").refine(v => !isNaN(Number(v)) && Number(v) > 0, "يجب أن تكون الكمية أكبر من 0"),
    unitPrice: z.string().min(1, "ادخل السعر").refine(v => !isNaN(Number(v)) && Number(v) >= 0, "السعر لا يمكن أن يكون سالباً"),
});

const invoiceSchema = z.object({
    supplierId: z.number().min(1, "يجب اختيار المورد"),
    invoiceNumber: z.string().min(1, "رقم الفاتورة مطلوب"),
    purchaseDate: z.string().min(1, "تاريخ الشراء مطلوب"),
    purchaseInvoiceItems: z.array(invoiceItemSchema).min(1, "يجب إضافة صنف واحد على الأقل"),
});

type InvoiceFormValues = {
    supplierId: number;
    invoiceNumber: string;
    purchaseDate: string;
    purchaseInvoiceItems: {
        productID: number;
        productVariantID: number;
        quantity: string;
        unitPrice: string;
    }[];
};

// ============================================
// Main Page Component
// ============================================

export default function AddPurchaseInvoicePage() {
    const navigate = useNavigate();
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [productSearchTerm, setProductSearchTerm] = useState("");
    const [isLoadingSearch, setIsLoadingSearch] = useState(false);
    const [supplierSearchTerm, setSupplierSearchTerm] = useState("");
    const [isLoadingSuppliers, setIsLoadingSuppliers] = useState(false);
    const [showProductModal, setShowProductModal] = useState(false);


    const methods = useForm<InvoiceFormValues>({
        resolver: zodResolver(invoiceSchema),
        defaultValues: {
            supplierId: 0,
            invoiceNumber: "",
            purchaseDate: new Date().toISOString().split('T')[0],
            purchaseInvoiceItems: [{ productID: 0, productVariantID: 0, quantity: "1", unitPrice: "0" }]
        }
    });

    const { register, control, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = methods;
    const { fields, append, remove } = useFieldArray({
        control,
        name: "purchaseInvoiceItems"
    });

    const watchedItems = watch("purchaseInvoiceItems") || [];
    const totalAmount = watchedItems.reduce((sum, item) => sum + ((Number(item?.quantity) || 0) * (Number(item?.unitPrice) || 0)), 0);

    const searchProducts = async (term: string) => {
        setIsLoadingSearch(true);
        try {
            const items = await ProductApi.getProductsForSelection(term);
            setProducts(items || []);
        } catch (error) {
            console.error("Error searching products:", error);
        } finally {
            setIsLoadingSearch(false);
        }
    };

    const searchSuppliers = async (term: string) => {
        setIsLoadingSuppliers(true);
        try {
            const items = await LookupApi.getSuppliersLookup(term);
            setSuppliers(items || []);
        } catch (error) {
            console.error("Error searching suppliers:", error);
        } finally {
            setIsLoadingSuppliers(false);
        }
    };
    const [showAlertsModal, setShowAlertsModal] = useState(false);

    const fetchData = async () => {
        setIsLoading(true);
        setError(null);

        try {
            // Initial fetch for suppliers and products
            await Promise.all([
                searchSuppliers(""),
                searchProducts("")
            ]);
        } catch (error) {
            console.error("Error fetching data:", error);
            setError("تعذر تحميل البيانات اللازمة للفاتورة، تأكد من الاتصال بالسيرفر");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();

        const randomNum = Math.floor(100000 + Math.random() * 900000);
        setValue("invoiceNumber", `INV - ${randomNum} `);
    }, [setValue]);

    // البحث في الموردين مع Debounce
    useEffect(() => {
        if (isLoading) return;
        const timer = setTimeout(() => {
            searchSuppliers(supplierSearchTerm);
        },);
        return () => clearTimeout(timer);
    }, [supplierSearchTerm, isLoading]);

    // البحث في المنتجات مع Debounce
    useEffect(() => {
        if (isLoading) return; // لاتبحث أثناء التحميل الأولي
        const timer = setTimeout(() => {
            searchProducts(productSearchTerm);
        },);
        return () => clearTimeout(timer);
    }, [productSearchTerm, isLoading]);

    const handleSelectFromModal = (product: any, variant: any) => {
        // التحقق مما إذا كان الصنف موجوداً بالفعل في القائمة
        const exists = watchedItems.some(item =>
            item.productVariantID === (variant.id || variant.ID)
        );

        if (exists) {
            Swal.fire({
                icon: 'info',
                title: 'موجود بالفعل',
                text: 'هذا الصنف مضاف بالفعل في الفاتورة',
                toast: true,
                position: 'top-end',
                timer: 3000,
                showConfirmButton: false
            });
            setShowProductModal(false);
            setShowAlertsModal(false);
            return;
        }

        // إذا كان الصنف افتراضي (productID: 0)، نقوم بتحديثه بدلاً من إضافة صف جديد
        const emptyIndex = watchedItems.findIndex(item => item.productID === 0);

        if (emptyIndex !== -1) {
            setValue(`purchaseInvoiceItems.${emptyIndex}.productID`, product.id || product.ID);
            setValue(`purchaseInvoiceItems.${emptyIndex}.productVariantID`, variant.id || variant.ID);
            setValue(`purchaseInvoiceItems.${emptyIndex}.unitPrice`, String(variant.purchasePrice || variant.PurchasePrice || 0));
        } else {
            append({
                productID: product.id || product.ID,
                productVariantID: variant.id || variant.ID,
                quantity: "1",
                unitPrice: String(variant.purchasePrice || variant.PurchasePrice || 0)
            });
        }

        // تحديث مصفوفة المنتجات لضمان ظهور المنتج في الـ SearchableSelect الخاص بالسطر
        const productToAdd = {
            id: product.id || product.ID,
            nameAR: product.nameAR || product.NameAR,
            mainImageUrl: product.mainImageUrl || product.MainImageUrl,
            variants: product.variants || product.Variants || product.productVariants || product.ProductVariants || [variant]
        };

        if (!products.find(p => (p.id || (p as any).ID) === productToAdd.id)) {
            setProducts(prev => [productToAdd as any, ...prev]);
        }

        setShowProductModal(false);
        setShowAlertsModal(false);
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'success',
            title: `تم إضافة ${productToAdd.nameAR} - ${variant.color || 'افتراضي'} `,
            showConfirmButton: false,
            timer: 2000
        });
    };

    const onSubmit = async (data: InvoiceFormValues) => {
        setIsLoading(true);
        try {
            const payload = {
                supplierId: data.supplierId,
                invoiceNumber: data.invoiceNumber,
                purchaseDate: data.purchaseDate,
                totalAmount: totalAmount,
                purchaseInvoiceItems: data.purchaseInvoiceItems.map(item => ({
                    productVariantID: item.productVariantID,
                    quantity: Number(item.quantity),
                    unitPrice: Number(item.unitPrice)
                }))
            };

            await PurchaseInvoiceApi.createPurchaseInvoice(payload);
            Swal.fire({
                icon: 'success',
                title: 'تم بنجاح',
                text: 'تم تسجيل فاتورة الشراء وتحديث المخزون بنجاح',
                confirmButtonText: 'حسناً',
                timer: 2000
            });
            navigate("/purchase-orders");
        } catch (error: any) {
            console.error("Submit error:", error);
            Swal.fire({
                icon: 'error',
                title: 'فشل العملية',
                text: error.response?.data?.message || 'حدث خطأ أثناء حفظ الفاتورة',
                confirmButtonText: 'إلغاء'
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return <ChipLoader visible={isLoading} pageName="إضافة فاتورة مشتريات" />;
    }

    if (error) {
        return (
            <div className="text-center py-5">
                <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                <h6 className="text-secondary">{error}</h6>
                <button className="btn btn-primary btn-sm mt-3" onClick={fetchData}>حاول مرة أخرى</button>
            </div>
        );
    }


    return (
        <FormProvider {...methods}>
            <div className="container-fluid py-3">
                <div className="row">
                    <div className="col-12">
                        <div className="card shadow-sm border-0">
                            <div className="card-header p-3 bg-gradient-primary d-flex justify-content-between align-items-center">
                                <h5 className="mb-0 text-white font-weight-bolder">إضافة فاتورة مشتريات جديدة</h5>
                                <button className="btn btn-sm btn-white mb-0" onClick={() => navigate(-1)}>
                                    <i className="fa fa-arrow-right ms-1"></i> العودة
                                </button>
                            </div>
                            <div className="card-body p-4 pt-3">
                                <form onSubmit={handleSubmit(onSubmit)}>
                                    <div className="row mb-3">
                                        <div className="col-md-4 mb-2">
                                            <label className="form-label font-weight-bold mb-1">المورد <span className="text-danger">*</span></label>
                                            <SearchableSelect
                                                options={suppliers.map(s => ({ id: s.id, name: s.name }))}
                                                value={watch("supplierId")}
                                                placeholder="ابحث عن مورد..."
                                                isLoading={isLoadingSuppliers}
                                                onSearchChange={(val) => setSupplierSearchTerm(val)}
                                                error={!!errors.supplierId}
                                                onChange={(val) => setValue("supplierId", val)}
                                            />
                                            {errors.supplierId && <small className="text-danger d-block mt-1 font-weight-bold">{errors.supplierId.message}</small>}
                                        </div>
                                        <div className="col-md-4 mb-2">
                                            <div className="d-flex justify-content-between align-items-center mb-1">
                                                <label className="form-label font-weight-bold mb-0">رقم الفاتورة <span className="text-danger">*</span></label>
                                                <button
                                                    type="button"
                                                    className="btn btn-link text-info text-xxs p-0 mb-0 font-weight-bold"
                                                    onClick={() => {
                                                        const randomNum = Math.floor(100000 + Math.random() * 900000);
                                                        setValue("invoiceNumber", `INV - ${randomNum} `);
                                                    }}
                                                >
                                                    <i className="fa fa-magic ms-1 text-xs"></i> توليد
                                                </button>
                                            </div>
                                            <div className="input-group input-group-outline is-filled">
                                                <input type="text" className="form-control" {...register("invoiceNumber")} placeholder="رقم الفاتورة..." />
                                            </div>
                                            {errors.invoiceNumber && <small className="text-danger d-block mt-1 font-weight-bold">{errors.invoiceNumber.message}</small>}
                                        </div>
                                        <div className="col-md-4 mb-2">
                                            <label className="form-label font-weight-bold mb-1">تاريخ الشراء <span className="text-danger">*</span></label>
                                            <div className="input-group input-group-outline is-filled">
                                                <input type="date" className="form-control" {...register("purchaseDate")} />
                                            </div>
                                            {errors.purchaseDate && <small className="text-danger d-block mt-1 font-weight-bold">{errors.purchaseDate.message}</small>}
                                        </div>
                                    </div>

                                    <div className="items-section-container border-top pt-3 mt-2">
                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                            <h6 className="mb-0 font-weight-bolder text-primary">
                                                <i className="fa fa-list-check ms-2"></i> أصناف الفاتورة
                                            </h6>
                                            <div className="d-flex gap-2">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary mb-0 rounded-pill px-3"
                                                    onClick={() => append({ productID: 0, productVariantID: 0, quantity: "1", unitPrice: "0" })}
                                                    title="إضافة سطر لإدخال يدوي"
                                                >
                                                    <i className="fa fa-plus ms-1"></i> إضافة صف جديد
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-warning mb-0 rounded-pill px-3"
                                                    onClick={() => setShowAlertsModal(true)}
                                                    title="جلب المنتجات الناقصة من المخازن"
                                                >
                                                    <AlertTriangle size={14} className="ms-1" /> إضافة النواقص (المخزون)
                                                </button>
                                            </div>
                                        </div>

                                        <div className="table-responsive" style={{ overflow: 'visible' }}>
                                            <table className="table align-items-center mb-0">
                                                <thead>
                                                    <tr className="bg-light">
                                                        <th className="text-uppercase text-dark text-xxs font-weight-bolder opacity-7 ps-3 py-3" style={{ width: '25%' }}>المنتج</th>
                                                        <th className="text-uppercase text-dark text-xxs font-weight-bolder opacity-7 ps-3 py-3" style={{ width: '25%' }}>النوع/المقاس</th>
                                                        <th className="text-uppercase text-dark text-xxs font-weight-bolder opacity-7 text-center">الكمية</th>
                                                        <th className="text-uppercase text-dark text-xxs font-weight-bolder opacity-7 text-center">سعر الوحدة</th>
                                                        <th className="text-uppercase text-dark text-xxs font-weight-bolder opacity-7 text-center">الإجمالي</th>
                                                        <th className="text-secondary opacity-7"></th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {fields.map((field, index) => {
                                                        const selectedProductID = Number(watchedItems[index]?.productID || 0);
                                                        const selectedProduct = products.find(p => p.id === selectedProductID);
                                                        const productVariants = selectedProduct?.productVariants || selectedProduct?.variants || [];

                                                        return (
                                                            <tr key={field.id} className="item-row border-bottom">
                                                                <td className="ps-3 py-2 align-middle">
                                                                    <SearchableSelect
                                                                        options={products.map(p => ({
                                                                            id: p.id,
                                                                            name: p.nameAR,
                                                                            image: p.mainImageUrl ? (p.mainImageUrl.startsWith('http') ? p.mainImageUrl : `${BASE_URL}/${p.mainImageUrl}`) : undefined
                                                                        }))}
                                                                        value={selectedProductID}
                                                                        placeholder="ابحث عن منتج..."
                                                                        isLoading={isLoadingSearch}
                                                                        onSearchChange={(val) => setProductSearchTerm(val)}
                                                                        error={!!errors.purchaseInvoiceItems?.[index]?.productID}
                                                                        onChange={(val) => {
                                                                            setValue(`purchaseInvoiceItems.${index}.productID`, val);
                                                                            setValue(`purchaseInvoiceItems.${index}.productVariantID`, 0);
                                                                        }}
                                                                    />
                                                                    {
                                                                        errors.purchaseInvoiceItems?.[index]?.productID && (
                                                                            <small className="text-danger d-block mt-1 font-weight-bold">{errors.purchaseInvoiceItems[index]?.productID?.message}</small>
                                                                        )
                                                                    }
                                                                </td >
                                                                <td className="ps-3 py-2 align-middle">
                                                                    <SearchableSelect
                                                                        disabled={!selectedProductID}
                                                                        options={productVariants.map(v => {
                                                                            // دعم الحقول المختلفة من الـ API
                                                                            const colorName = v.color || (v as any).Color || "نوع غير مسمى";
                                                                            const pPrice = v.purchasePrice || (v as any).PurchasePrice || 0;
                                                                            const sku = v.sku || (v as any).SKU || "";

                                                                            const propsArr = v.productVariantProperties || v.properties || (v as any).Properties || [];
                                                                            const propsSummary = propsArr.map((p: any) => `${p.title}: ${p.value}`).join(' - ');

                                                                            const variantImages = v.productVariantImages || (v as any).images || (v as any).Images || [];
                                                                            const mainImg = variantImages.find((img: any) => img.isMain) || variantImages[0];
                                                                            const imgPath = mainImg?.imageUrl || mainImg?.ImageUrl;

                                                                            return {
                                                                                id: v.id || (v as any).ID,
                                                                                name: `${colorName} ${propsSummary ? `| ${propsSummary}` : ''}`,
                                                                                subText: sku ? `SKU: ${sku}` : `السعر: ${pPrice} ج.م`,
                                                                                image: imgPath ? (imgPath.startsWith('http') ? imgPath : `${BASE_URL}/${imgPath}`) : undefined
                                                                            };
                                                                        })}
                                                                        value={Number(watchedItems[index]?.productVariantID || 0)}
                                                                        placeholder={selectedProductID ? "اختر النوع..." : "---"}
                                                                        error={!!errors.purchaseInvoiceItems?.[index]?.productVariantID}
                                                                        onChange={(vId) => {
                                                                            // التحقق من التكرار
                                                                            const isDuplicate = watchedItems.some((item, idx) => idx !== index && Number(item.productVariantID) === vId);
                                                                            if (isDuplicate && vId !== 0) {
                                                                                Swal.fire({
                                                                                    icon: 'warning',
                                                                                    title: 'تكرار الصنف',
                                                                                    text: 'هذا الصنف مضاف بالفعل في سطر آخر',
                                                                                    toast: true,
                                                                                    position: 'top-end',
                                                                                    timer: 3000,
                                                                                    showConfirmButton: false
                                                                                });
                                                                                setValue(`purchaseInvoiceItems.${index}.productVariantID`, 0);
                                                                                return;
                                                                            }

                                                                            setValue(`purchaseInvoiceItems.${index}.productVariantID`, vId);
                                                                            const variant = productVariants.find(v => (v.id || (v as any).ID) === vId);
                                                                            if (variant) {
                                                                                setValue(`purchaseInvoiceItems.${index}.unitPrice`, String(variant.purchasePrice || (variant as any).PurchasePrice || 0));
                                                                            }
                                                                        }}
                                                                    />
                                                                    {errors.purchaseInvoiceItems?.[index]?.productVariantID && (
                                                                        <small className="text-danger d-block mt-1 font-weight-bold">{errors.purchaseInvoiceItems[index]?.productVariantID?.message}</small>
                                                                    )}
                                                                </td>
                                                                <td className="text-center py-2 align-middle">
                                                                    <div className="input-group input-group-outline is-filled mx-auto" style={{ maxWidth: '85px' }}>
                                                                        <input type="number" className="form-control text-center font-weight-bold py-2" {...register(`purchaseInvoiceItems.${index}.quantity` as const)} />
                                                                    </div>
                                                                    {errors.purchaseInvoiceItems?.[index]?.quantity && (
                                                                        <small className="text-danger d-block mt-1 font-weight-bold">{errors.purchaseInvoiceItems[index]?.quantity?.message}</small>
                                                                    )}
                                                                </td>
                                                                <td className="text-center py-2 align-middle">
                                                                    <div className="input-group input-group-outline is-filled mx-auto" style={{ maxWidth: '110px' }}>
                                                                        <input type="number" step="any" className="form-control text-center font-weight-bold py-2" {...register(`purchaseInvoiceItems.${index}.unitPrice` as const)} />
                                                                    </div>
                                                                    {errors.purchaseInvoiceItems?.[index]?.unitPrice && (
                                                                        <small className="text-danger d-block mt-1 font-weight-bold">{errors.purchaseInvoiceItems[index]?.unitPrice?.message}</small>
                                                                    )}
                                                                </td>
                                                                <td className="text-center py-2 align-middle">
                                                                    <span className="text-sm font-weight-bolder text-dark">
                                                                        {((Number(watchedItems[index]?.quantity) || 0) * (Number(watchedItems[index]?.unitPrice) || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })} ج.م
                                                                    </span>
                                                                </td>
                                                                <td className="text-center py-2 pe-3 align-middle">
                                                                    <button type="button" className="btn btn-link text-danger p-0 mb-0" onClick={() => remove(index)}>
                                                                        <i className="fa fa-trash-can text-lg"></i>
                                                                    </button>
                                                                </td>
                                                            </tr >
                                                        );
                                                    })}
                                                </tbody >
                                            </table >
                                        </div >
                                        {
                                            fields.length === 0 && (
                                                <div className="text-center py-5 bg-gray-100 mt-2 border-radius-lg border border-dashed">
                                                    <p className="text-secondary font-weight-bold mb-0">لم يتم إضافة أي أصناف بعد، اضغط على "صنف جديد" للبدء</p>
                                                </div>
                                            )
                                        }
                                        {errors.purchaseInvoiceItems && <div className="text-center mt-3"><small className="text-danger font-weight-bold">{errors.purchaseInvoiceItems.message}</small></div>}
                                    </div >

                                    <div className="row mt-4 align-items-center">
                                        <div className="col-md-7">
                                            <div className="d-flex gap-3">
                                                <button type="submit" className="btn bg-gradient-primary px-5 py-3 mb-0" disabled={isSubmitting}>
                                                    {isSubmitting ? <span className="spinner-border spinner-border-sm ms-2"></span> : <i className="fa fa-save ms-2 text-xs"></i>}
                                                    حفظ واعتماد الفاتورة
                                                </button>
                                                <button type="button" className="btn btn-outline-secondary px-4 py-3 mb-0" onClick={() => navigate(-1)}>
                                                    إلغاء
                                                </button>
                                            </div>
                                        </div>
                                        <div className="col-md-5">
                                            <div className="card shadow-none bg-gray-100 p-3 border-radius-lg border">
                                                <div className="d-flex justify-content-between mb-2">
                                                    <span className="text-sm font-weight-bold">عدد الأصناف:</span>
                                                    <span className="text-sm font-weight-bolder text-dark">{fields.length}</span>
                                                </div>
                                                <div className="d-flex justify-content-between align-items-center border-top pt-2">
                                                    <span className="h6 mb-0 font-weight-bolder">الإجمالي النهائي:</span>
                                                    <span className="h5 mb-0 text-primary font-weight-bolder">{totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} ج.م</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Modals */}
                                    <ProductSelectionModal
                                        isOpen={showProductModal}
                                        onClose={() => setShowProductModal(false)}
                                        onSelect={handleSelectFromModal}
                                    />

                                    <StockAlertsModal
                                        isOpen={showAlertsModal}
                                        onClose={() => setShowAlertsModal(false)}
                                        onSelect={handleSelectFromModal}
                                    />
                                </form >
                            </div >
                        </div >
                    </div >
                </div >
            </div >

            <style>{`
                .bg-gradient-primary { background-image: linear-gradient(195deg, #EC407A 0%, #D81B60 100%); }
                .card { border-radius: 1rem; }
                .btn { border-radius: 0.5rem; transition: all 0.2s ease; }
                .btn:hover { transform: translateY(-1px); }
                select.form-control { appearance: auto; padding-right: 1rem !important; }
                .table td { vertical-align: middle; border-bottom: none !important; }
                .table thead th { border-bottom: 2px solid #f0f2f5 !important; }
                .item-row:hover { background-color: #fbfbfb; }

                /* Custom Scrollbar for the table if needed */
                .table-responsive::-webkit-scrollbar { height: 6px; }
                .table-responsive::-webkit-scrollbar-thumb { background: #d2d6da; border-radius: 10px; }
            `}</style>
        </FormProvider >
    );
}

/**
 * مكون مودال لعرض نواقص المخزون
 */
function StockAlertsModal({ isOpen, onClose, onSelect }: { isOpen: boolean, onClose: () => void, onSelect: (p: any, v: any) => void }) {
    const [type, setType] = useState<'low' | 'out'>('low');
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        if (!isOpen) return;
        const fetchAlerts = async () => {
            setLoading(true);
            try {
                const res = await InventoryApi.getInventoryAlerts(type, searchTerm);
                setProducts(res || []);
            } catch (err) {
                console.error("Error fetching alerts:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAlerts();
    }, [isOpen, type, searchTerm]);

    if (!isOpen) return null;

    return (
        <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1100 }}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
                <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '20px', overflow: 'hidden' }}>
                    <div className="modal-header border-0 bg-light p-3 d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-2">
                            <div className="p-2 rounded-circle bg-white shadow-sm" style={{ color: type === 'out' ? '#ef4444' : '#f97316' }}>
                                {type === 'out' ? <PackageX size={20} /> : <AlertTriangle size={20} />}
                            </div>
                            <h6 className="modal-title font-weight-bolder mb-0">نواقص ومنتهيات المخزون</h6>
                        </div>
                        <button type="button" className="btn-close text-dark" onClick={onClose}>
                            <X size={20} />
                        </button>
                    </div>

                    <div className="modal-body p-0">
                        {/* Tabs & Search */}
                        <div className="px-3 py-2 border-bottom d-flex align-items-center justify-content-between bg-white flex-wrap gap-2">
                            <div className="nav nav-pills nav-pills-primary gap-1">
                                <button className={`btn btn-sm mb-0 rounded-pill px-4 ${type === 'low' ? 'bg-gradient-warning' : 'btn-link text-warning'}`} onClick={() => setType('low')}>النواقص</button>
                                <button className={`btn btn-sm mb-0 rounded-pill px-4 ${type === 'out' ? 'bg-gradient-danger' : 'btn-link text-danger'}`} onClick={() => setType('out')}>المنتهي</button>
                            </div>
                            <div className="input-group input-group-outline bg-light rounded-pill px-3 align-items-center" style={{ width: '250px' }}>
                                <Search size={16} className="text-secondary" />
                                <input
                                    type="text"
                                    className="form-control border-0 ps-2"
                                    placeholder="بحث بالنواقص..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ height: '36px' }}
                                />
                            </div>
                        </div>

                        {/* List Area */}
                        <div style={{ maxHeight: '450px', overflowY: 'auto', padding: '1rem' }}>
                            {loading ? (
                                <div className="text-center py-5">
                                    <div className="spinner-border text-primary"></div>
                                    <p className="mt-2 text-secondary">جاري جلب النواقص...</p>
                                </div>
                            ) : products.length > 0 ? (
                                <div className="list-group list-group-flush gap-2">
                                    {products.map((p) => (
                                        <div key={p.id} className="p-3 border rounded-3 bg-white hover-shadow-sm transition-all mb-2">
                                            <div className="d-flex align-items-center gap-3 mb-2">
                                                <img
                                                    src={p.mainImageUrl ? (p.mainImageUrl.startsWith('http') ? p.mainImageUrl : `${BASE_URL.replace('/api', '')}/${p.mainImageUrl}`) : "https://via.placeholder.com/100"}
                                                    className="rounded-3"
                                                    style={{ width: '45px', height: '45px', objectFit: 'cover' }}
                                                    alt={p.nameAR}
                                                />
                                                <div className="flex-grow-1">
                                                    <h6 className="mb-0 text-sm font-weight-bold">{p.nameAR}</h6>
                                                    <small className="text-xs text-secondary">{p.brandName} | {p.categoryPath}</small>
                                                </div>
                                            </div>
                                            <div className="row g-2 mt-1 ps-5">
                                                {(p.alertVariants || []).map((v: any) => (
                                                    <div key={v.id} className="col-12 d-flex align-items-center justify-content-between p-2 bg-gray-100 rounded-2">
                                                        <div className="d-flex align-items-center gap-2">
                                                            <span className="badge bg-white text-dark border text-xxs font-weight-bold">{v.color}</span>
                                                            <span className={`badge text-xxs ${v.stock <= 0 ? 'bg-danger-soft text-danger' : 'bg-warning-soft text-warning'}`}>
                                                                المخزون: {v.stock}
                                                            </span>
                                                        </div>
                                                        <button
                                                            className="btn btn-sm btn-white mb-0 shadow-none border-radius-lg border"
                                                            onClick={() => onSelect(p, v)}
                                                        >
                                                            <PlusCircle size={14} className="ms-1" /> إضافة
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-5 opacity-5">
                                    <PackageX size={48} className="mb-2" />
                                    <p className="font-weight-bold">لا يوجد نواقص مطابقة</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="modal-footer bg-light border-0">
                        <button className="btn btn-link text-dark mb-0 font-weight-bold" onClick={onClose}>إغلاق</button>
                    </div>
                </div>
            </div>
            <style>{`
                .bg-danger-soft { background-color: #fef2f2; }
                .bg-warning-soft { background-color: #fff7ed; }
                .hover-shadow-sm:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
                .transition-all { transition: all 0.2s; }
            `}</style>
        </div>
    );
}
