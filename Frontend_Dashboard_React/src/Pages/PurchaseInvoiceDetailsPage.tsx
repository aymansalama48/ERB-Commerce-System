import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import * as PurchaseInvoiceApi from "../api/PurchaseInvoiceApi";
import { BASE_URL } from "../api/ApiConfig";
import ChipLoader from "../components/ChipLoader";


// ============================================
// Interfaces — تطابق VmPurchaseInvoiceDetails و VmPurchaseInvoiceItem في الباك اند
// ============================================
interface VmPurchaseInvoiceItem {
    productName: string;
    sku: string;
    color: string;
    productImage: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

interface VmPurchaseInvoiceDetails {
    id: number;
    invoiceNumber: string;
    purchaseDate: string;
    totalAmount: number;
    createdBy: string;
    createdById: string;
    createdAt: string;
    supplierName: string;
    supplierPhone: string;
    supplierEmail: string;
    items: VmPurchaseInvoiceItem[];
}

// ============================================
// Main Component
// ============================================
export default function PurchaseInvoiceDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [invoice, setInvoice] = useState<VmPurchaseInvoiceDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchInvoiceDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await PurchaseInvoiceApi.getPurchaseInvoiceById(id!);
            setInvoice(data.data || data);
        } catch (err: unknown) {
            console.error("Error fetching invoice details:", err);
            setError("تعذر تحميل تفاصيل الفاتورة، تأكد من الاتصال بالسيرفر");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchInvoiceDetails();
    }, [id]);

    if (loading) return (
        <ChipLoader visible={loading} pageName="تفاصيل الفاتورة" />
    );


    if (error || !invoice) return (
        <div className="text-center py-5">
            <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
            <h6 className="text-secondary">{error || "لم يتم العثور على الفاتورة"}</h6>
            <button className="btn btn-primary btn-sm mt-3" onClick={fetchInvoiceDetails}>حاول مرة أخرى</button>
            <button className="btn btn-outline-primary btn-sm mt-3 ms-2" onClick={() => navigate(-1)}>العودة للقائمة</button>
        </div>
    );


    return (
        <div className="container-fluid py-4">
            <div className="row justify-content-center">
                <div className="col-lg-10">
                    <div className="card shadow-lg border-0 border-radius-xl overflow-hidden" id="printable-invoice">

                        {/* Header Section */}
                        <div className="card-header bg-gradient-dark p-4">
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h4 className="text-white mb-1 font-weight-bolder">تفاصيل فاتورة المشتريات</h4>
                                    <p className="text-white opacity-8 text-sm mb-0">رقم المرجع: {invoice.invoiceNumber}</p>
                                </div>
                                <div className="d-flex gap-2 no-print">
                                    <button className="btn btn-outline-white btn-sm mb-0 px-4" onClick={() => window.print()}>
                                        <i className="fa fa-print ms-1"></i> طباعة
                                    </button>
                                    <button className="btn btn-white btn-sm mb-0 px-4" onClick={() => navigate('/purchase-orders')}>
                                        <i className="fa fa-arrow-right ms-1"></i> العودة
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="card-body p-4">
                            {/* Info Blocks — Premium Redesign */}
                            <div className="row mb-4 g-3">

                                {/* Supplier Info Card */}
                                <div className="col-md-4">
                                    <div className="h-100 rounded-3 overflow-hidden" style={{
                                        background: 'white',
                                        border: '1px solid #e8edf5',
                                        boxShadow: '0 2px 12px rgba(0,0,0,0.04)'
                                    }}>
                                        {/* Card Top Accent */}
                                        <div className="px-4 pt-3 pb-2 d-flex align-items-center gap-3" style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" style={{
                                                width: '44px', height: '44px',
                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                boxShadow: '0 6px 16px rgba(102,126,234,0.35)'
                                            }}>
                                                <i className="fa fa-truck text-white" style={{ fontSize: '16px' }}></i>
                                            </div>
                                            <div>
                                                <p className="mb-0 text-xxs text-secondary font-weight-bold text-uppercase opacity-7">معلومات المورد</p>
                                                <h6 className="mb-0 font-weight-bolder text-dark" style={{ fontSize: '0.95rem' }}>
                                                    {invoice.supplierName || <span className="text-secondary">—</span>}
                                                </h6>
                                            </div>
                                        </div>
                                        {/* Card Data Rows */}
                                        <div className="px-4 py-3 d-flex flex-column gap-2">
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0" style={{ width: '28px', height: '28px', background: '#eff6ff' }}>
                                                    <i className="fa fa-phone-alt text-primary" style={{ fontSize: '11px' }}></i>
                                                </div>
                                                <div>
                                                    <p className="mb-0 text-xxs text-secondary">رقم الهاتف</p>
                                                    <p className="mb-0 text-sm font-weight-bold text-dark" style={{ direction: 'ltr', textAlign: 'right' }}>
                                                        {invoice.supplierPhone || <span className="text-secondary opacity-6">غير متوفر</span>}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0" style={{ width: '28px', height: '28px', background: '#f0fdf4' }}>
                                                    <i className="fa fa-envelope text-success" style={{ fontSize: '11px' }}></i>
                                                </div>
                                                <div>
                                                    <p className="mb-0 text-xxs text-secondary">البريد الإلكتروني</p>
                                                    <p className="mb-0 text-sm font-weight-bold text-dark" style={{ direction: 'ltr', textAlign: 'right' }}>
                                                        {invoice.supplierEmail || <span className="text-secondary opacity-6">غير متوفر</span>}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Invoice Info Card */}
                                <div className="col-md-4">
                                    <div className="h-100 rounded-3 overflow-hidden" style={{
                                        background: 'white',
                                        border: '1px solid #e8edf5',
                                        boxShadow: '0 2px 12px rgba(0,0,0,0.04)'
                                    }}>
                                        {/* Card Top Accent */}
                                        <div className="px-4 pt-3 pb-2 d-flex align-items-center gap-3" style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" style={{
                                                width: '44px', height: '44px',
                                                background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                                                boxShadow: '0 6px 16px rgba(17,153,142,0.35)'
                                            }}>
                                                <i className="fa fa-file-invoice-dollar text-white" style={{ fontSize: '16px' }}></i>
                                            </div>
                                            <div>
                                                <p className="mb-0 text-xxs text-secondary font-weight-bold text-uppercase opacity-7">بيانات الفاتورة</p>
                                                <h6 className="mb-0 font-weight-bolder text-dark" style={{ fontSize: '0.95rem' }}>
                                                    {invoice.invoiceNumber}
                                                </h6>
                                            </div>
                                        </div>
                                        {/* Card Data Rows */}
                                        <div className="px-4 py-3 d-flex flex-column gap-2">
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0" style={{ width: '28px', height: '28px', background: '#fefce8' }}>
                                                    <i className="fa fa-calendar-alt text-warning" style={{ fontSize: '11px' }}></i>
                                                </div>
                                                <div>
                                                    <p className="mb-0 text-xxs text-secondary">تاريخ الشراء</p>
                                                    <p className="mb-0 text-sm font-weight-bold text-dark">
                                                        {new Date(invoice.purchaseDate).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0" style={{ width: '28px', height: '28px', background: '#eff6ff' }}>
                                                    <i className="fa fa-coins text-primary" style={{ fontSize: '11px' }}></i>
                                                </div>
                                                <div>
                                                    <p className="mb-0 text-xxs text-secondary">إجمالي المبلغ</p>
                                                    <p className="mb-0 font-weight-bolder text-primary" style={{ fontSize: '1.15rem' }}>
                                                        {invoice.totalAmount?.toLocaleString()} <span style={{ fontSize: '0.75rem' }}>ج.م</span>
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Created By Card */}
                                <div className="col-md-4">
                                    <div className="h-100 rounded-3 overflow-hidden" style={{
                                        background: 'white',
                                        border: '1px solid #e8edf5',
                                        boxShadow: '0 2px 12px rgba(0,0,0,0.04)'
                                    }}>
                                        {/* Card Top Accent */}
                                        <div className="px-4 pt-3 pb-2 d-flex align-items-center gap-3" style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <div className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0" style={{
                                                width: '44px', height: '44px',
                                                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                                boxShadow: '0 6px 16px rgba(240,147,251,0.35)'
                                            }}>
                                                <i className="fa fa-user-tie text-white" style={{ fontSize: '16px' }}></i>
                                            </div>
                                            <div>
                                                <p className="mb-0 text-xxs text-secondary font-weight-bold text-uppercase opacity-7">تم الإنشاء بواسطة</p>
                                                <h6 className="mb-0 font-weight-bolder text-dark" style={{ fontSize: '0.95rem' }}>
                                                    {invoice.createdBy || <span className="text-secondary">—</span>}
                                                </h6>
                                            </div>
                                        </div>
                                        {/* Card Data Rows */}
                                        <div className="px-4 py-3 d-flex flex-column gap-2">
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0" style={{ width: '28px', height: '28px', background: '#fdf2f8' }}>
                                                    <i className="fa fa-id-badge" style={{ fontSize: '11px', color: '#db2777' }}></i>
                                                </div>
                                                <div>
                                                    <p className="mb-0 text-xxs text-secondary">الوظيفة</p>
                                                    <p className="mb-0 text-sm font-weight-bold text-dark">موظف المشتريات</p>
                                                </div>
                                            </div>
                                            {invoice.createdAt && (
                                                <div className="d-flex align-items-center gap-2">
                                                    <div className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0" style={{ width: '28px', height: '28px', background: '#fefce8' }}>
                                                        <i className="fa fa-clock" style={{ fontSize: '11px', color: '#d97706' }}></i>
                                                    </div>
                                                    <div>
                                                        <p className="mb-0 text-xxs text-secondary">تاريخ الإنشاء</p>
                                                        <p className="mb-0 text-sm font-weight-bold text-dark">
                                                            {new Date(invoice.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
                                                            <span className="text-secondary opacity-7 ms-1" style={{ fontSize: '0.75rem' }}>
                                                                {new Date(invoice.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                            {invoice.createdById && (
                                                <div className="d-flex align-items-center gap-2">
                                                    <div className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0" style={{ width: '28px', height: '28px', background: '#eff6ff' }}>
                                                        <i className="fa fa-link text-primary" style={{ fontSize: '11px' }}></i>
                                                    </div>
                                                    <div>
                                                        <p className="mb-0 text-xxs text-secondary">الصفحة الشخصية</p>
                                                        <Link
                                                            to={`/users-management/users-list/${invoice.createdById}`}
                                                            className="text-sm font-weight-bold text-decoration-none d-flex align-items-center gap-1"
                                                            style={{ color: '#3b82f6', transition: 'color 0.2s' }}
                                                            onMouseEnter={e => (e.currentTarget.style.color = '#1d4ed8')}
                                                            onMouseLeave={e => (e.currentTarget.style.color = '#3b82f6')}
                                                        >
                                                            عرض الملف الشخصي
                                                            <i className="fa fa-external-link-alt text-xxs"></i>
                                                        </Link>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                            </div>

                            {/* Items Table */}
                            <h6 className="font-weight-bolder mb-3 text-dark">
                                <i className="fa fa-box-open ms-2 text-primary"></i>
                                الأصناف المشتراة
                                <span className="badge bg-gradient-primary text-white rounded-pill px-2 py-1 ms-2 me-2" style={{ fontSize: '0.7rem' }}>
                                    {invoice.items?.length || 0} صنف
                                </span>
                            </h6>
                            <div className="table-responsive">
                                <table className="table align-items-center mb-0 border table-bordered">
                                    <thead className="bg-light">
                                        <tr>
                                            <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4 text-end border-start">المنتج</th>
                                            <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 text-center border-start">الكمية</th>
                                            <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 text-center border-start">سعر الوحدة</th>
                                            <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 text-center">الإجمالي</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {invoice.items?.length > 0 ? (
                                            invoice.items.map((item, idx) => {
                                                const imgUrl = item.productImage;
                                                const fullImgUrl = imgUrl
                                                    ? (imgUrl.startsWith('http') ? imgUrl : `${BASE_URL}/${imgUrl}`)
                                                    : null;

                                                return (
                                                    <tr key={idx} className="border-bottom">
                                                        <td className="ps-4 py-3 border-start">
                                                            <div className="d-flex px-2 py-1 align-items-center">
                                                                {fullImgUrl ? (
                                                                    <img
                                                                        src={fullImgUrl}
                                                                        className="avatar avatar-sm ms-3 border-radius-md border print-img"
                                                                        alt={item.productName}
                                                                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                                                    />
                                                                ) : (
                                                                    <div className="avatar avatar-sm ms-3 border-radius-md bg-gradient-light border d-flex align-items-center justify-content-center">
                                                                        <i className="fa fa-box text-secondary" style={{ fontSize: '12px' }}></i>
                                                                    </div>
                                                                )}
                                                                <div className="d-flex flex-column justify-content-center text-start">
                                                                    <h6 className="mb-0 text-dark font-weight-bold" style={{ fontSize: '0.9rem' }}>
                                                                        {item.productName || "صنف غير معروف"}
                                                                    </h6>
                                                                    <p className="text-xs text-secondary mb-0 mt-1 d-flex align-items-center flex-wrap gap-1">
                                                                        {item.color && (
                                                                            <span className="badge badge-sm bg-light text-dark shadow-none border me-1 border-radius-sm">{item.color}</span>
                                                                        )}
                                                                        {item.sku && (
                                                                            <span className="opacity-7 ms-1">SKU: {item.sku}</span>
                                                                        )}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="align-middle text-center border-start">
                                                            <span className="text-dark font-weight-bolder" style={{ fontSize: '0.95rem' }}>{item.quantity}</span>
                                                        </td>
                                                        <td className="align-middle text-center text-nowrap border-start">
                                                            <span className="text-dark font-weight-bold">{item.unitPrice?.toLocaleString()} ج.م</span>
                                                        </td>
                                                        <td className="align-middle text-center text-nowrap">
                                                            <span className="text-primary font-weight-bolder" style={{ fontSize: '1rem' }}>
                                                                {item.totalPrice?.toLocaleString()} ج.م
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        ) : (
                                            <tr>
                                                <td colSpan={4} className="text-center py-4">
                                                    <p className="text-secondary text-sm mb-0">لا توجد أصناف في هذه الفاتورة</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Summary Footer */}
                            <div className="mt-5 row justify-content-end">
                                <div className="col-md-5">
                                    <ul className="list-group">
                                        <li className="list-group-item border-0 d-flex justify-content-between ps-0 mb-2 border-radius-lg">
                                            <div className="d-flex flex-column">
                                                <h6 className="mb-1 text-dark font-weight-bold text-sm">المجموع الفرعي</h6>
                                            </div>
                                            <div className="d-flex align-items-center text-sm font-weight-bold">
                                                {invoice.totalAmount?.toLocaleString()} ج.م
                                            </div>
                                        </li>
                                        <li className="list-group-item border-0 d-flex justify-content-between ps-0 mb-2 border-radius-lg">
                                            <div className="d-flex flex-column">
                                                <h6 className="mb-1 text-dark font-weight-bold text-sm">الضريبة / الرسوم</h6>
                                            </div>
                                            <div className="d-flex align-items-center text-sm font-weight-bold">
                                                0.00 ج.م
                                            </div>
                                        </li>
                                        <li className="list-group-item border-0 d-flex justify-content-between ps-0 border-radius-lg bg-gray-100 p-3 mt-2 print-bg-total">
                                            <div className="d-flex flex-column">
                                                <h6 className="mb-1 text-dark font-weight-bolder h5">الإجمالي النهائي</h6>
                                            </div>
                                            <div className="d-flex align-items-center text-primary font-weight-bolder h4">
                                                {invoice.totalAmount?.toLocaleString()} ج.م
                                            </div>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .bg-gradient-dark { background-image: linear-gradient(195deg, #42424a 0%, #191919 100%); }
                .bg-gradient-primary { background-image: linear-gradient(195deg, #EC407A 0%, #D81B60 100%); }
                .card { border-radius: 1rem; }

                @media print {
                    aside, .sidenav, .navbar, .fixed-plugin, footer,
                    .no-print, .btn, #debug-icon, .ps__rail-y, .ps__rail-x {
                        display: none !important;
                        opacity: 0 !important;
                        visibility: hidden !important;
                    }
                    body, html {
                        background-color: white !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                    .main-content {
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 100% !important;
                        max-width: 100% !important;
                        position: absolute !important;
                        right: 0 !important;
                        top: 0 !important;
                    }
                    .container-fluid, .row, .col-lg-10 {
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 100% !important;
                        max-width: 100% !important;
                        display: block !important;
                    }
                    #printable-invoice {
                        box-shadow: none !important;
                        border: 1px solid #eee !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 100% !important;
                    }
                    .table-responsive { overflow: visible !important; }
                    .table { border-collapse: collapse !important; width: 100% !important; }
                    .table th, .table td { border: 1px solid #ddd !important; padding: 8px !important; color: black !important; }
                    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .bg-gradient-dark { background: #344767 !important; color: white !important; }
                    .bg-gray-100 { background-color: #f8f9fa !important; }
                    @page { margin: 1cm; size: auto; }
                }
            `}</style>
        </div>
    );
}
