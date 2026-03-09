import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import * as OrderApi from "../api/OrderApi";
import { BASE_URL } from "../api/ApiConfig";
import Swal from "sweetalert2";
import { OrderStatus, PaymentStatus } from "./OrdersPage";
import { useUser } from "../context/UserContext";
import ChipLoader from "../components/ChipLoader";


// ============================================
// Interfaces
// ============================================
export interface VmOrderItemDetail {
    productName: string;
    variantColor: string;
    imageUrl: string;
    quantity: number;
    unitPrice: number; // السعر الأصلي
    finalPricePerUnit: number; // السعر النهائي للقطعة
    productDiscountAmount: number; // قيمة الخصم للمنتج
    taxAmount: number; // قيمة الضريبة للمنتج
}

export interface VmOrderHistoryDetail {
    status: OrderStatus;
    actionByUserName: string;
    actionDate: string;
    note?: string;
}

export interface VmPaymentTransactionDetail {
    amount: number;
    status: PaymentStatus;
    createdAt: string;
    gatewayTransactionId: string;
}

export interface VmOrderDetail {
    orderId: number;
    invoiceNumber: string;
    createdAt?: string;
    status: OrderStatus;
    orderCouponDiscount: number; // خصم الكوبون العام
    totalAmount: number; // الإجمالي النهائي
    paymentMethodName: string;
    paymentStatus: PaymentStatus;
    transactionId?: string;

    // Customer Data
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    addressLine: string;
    addressCity: string;
    addressRegion: string;

    // Delivery Data
    deliveryManName?: string;
    deliveryManPhone?: string;

    // Lists
    items: VmOrderItemDetail[];
    orderHistoryLog: VmOrderHistoryDetail[];
    paymentHistory: VmPaymentTransactionDetail[];
}

export interface VmDeliveryUser {
    id: string;
    name: string;
    phone: string;
}

const getOrderStatusLabel = (status: OrderStatus) => {
    switch (status) {
        case 1: return "قيد الانتظار";
        case 2: return "تم التأكيد";
        case 3: return "جاري التجهيز";
        case 4: return "جاهز للشحن";
        case 5: return "تم الشحن";
        case 6: return "خرج للتوصيل";
        case 7: return "تم التسليم";
        case 8: return "ملغي (عميل)";
        case 9: return "ملغي (إدارة)";
        case 10: return "فشل التوصيل";
        default: return "غير معروف";
    }
};

const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
        case 1: return <span className="badge badge-sm bg-gradient-warning shadow-sm px-3">قيد الانتظار</span>;
        case 2: return <span className="badge badge-sm bg-gradient-info shadow-sm px-3">تم التأكيد</span>;
        case 3: return <span className="badge badge-sm bg-gradient-warning shadow-sm px-3" style={{ background: 'linear-gradient(310deg, #f53939, #fbcf33)' }}>جاري التجهيز</span>;
        case 4: return <span className="badge badge-sm bg-gradient-primary shadow-sm px-3" style={{ background: 'linear-gradient(310deg, #7928ca, #ff0080)' }}>جاهز للشحن</span>;
        case 5: return <span className="badge badge-sm bg-secondary shadow-sm px-3">تم الشحن</span>;
        case 6: return <span className="badge badge-sm bg-gradient-primary shadow-sm px-3">خرج للتوصيل</span>;
        case 7: return <span className="badge badge-sm bg-gradient-success shadow-sm px-3">تم التسليم</span>;
        case 8:
        case 9: return <span className="badge badge-sm bg-gradient-danger shadow-sm px-3">ملغي</span>;
        case 10: return <span className="badge badge-sm bg-danger shadow-sm px-3">فشل التوصيل</span>;
        default: return <span className="badge badge-sm bg-gradient-secondary shadow-sm px-3">غير معروف</span>;
    }
};

const getPaymentBadgePremium = (status: PaymentStatus) => {
    switch (status) {
        case PaymentStatus.Unpaid: return <span className="badge badge-sm bg-gradient-danger shadow-sm px-3">غير مدفوع</span>;
        case PaymentStatus.Paid: return <span className="badge badge-sm bg-gradient-success shadow-sm px-3">مدفوع</span>;
        case PaymentStatus.Failed: return <span className="badge badge-sm bg-gradient-warning shadow-sm px-3">فشل الدفع</span>;
        case PaymentStatus.Refunded: return <span className="badge badge-sm bg-gradient-info shadow-sm px-3">مسترد</span>;
        default: return <span className="badge badge-sm bg-gradient-secondary shadow-sm px-3">---</span>;
    }
};

const getPaymentMethodIcon = (method: string) => {
    const m = method?.toLowerCase() || "";
    if (m.includes("cash") || m.includes("نقد")) return "fa-money-bill-wave text-success";
    if (m.includes("visa") || m.includes("card") || m.includes("master") || m.includes("بطاقة")) return "fa-credit-card text-primary";
    if (m.includes("wallet") || m.includes("محفظة") || m.includes("vodafone")) return "fa-wallet text-warning";
    return "fa-receipt text-info";
};

const formatDurationArabic = (startDate?: string, endDate?: string) => {
    if (!startDate || !endDate) return null;
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    const diffMs = Math.abs(end - start);

    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays > 0) return `${diffDays} يوم`;
    if (diffHours > 0) return `${diffHours} ساعة`;
    if (diffMins > 0) return `${diffMins} دقيقة`;
    return "ثواني";
};

const OrderStepper = ({ currentStatus, history, createdAt }: { currentStatus: OrderStatus; history: VmOrderHistoryDetail[]; createdAt?: string }) => {
    const steps = [
        { status: 1, label: "انتظار", icon: "fa-clock" },
        { status: 2, label: "تأكيد", icon: "fa-check" },
        { status: 3, label: "تجهيز", icon: "fa-box" },
        { status: 4, label: "جاهز", icon: "fa-pallet" },
        { status: 5, label: "شحن", icon: "fa-truck" },
        { status: 6, label: "توصيل", icon: "fa-shipping-fast" },
        { status: 7, label: "تم التوصيل", icon: "fa-flag-checkered" },
    ];

    if (currentStatus >= 8) return null;
    const currentIdx = steps.findIndex(s => s.status === currentStatus);

    const getStatusTime = (status: number) => {
        if (status === 1) return createdAt;
        const entry = [...(history || [])].filter(h => h.status === status).sort((a, b) => new Date(b.actionDate).getTime() - new Date(a.actionDate).getTime())[0];
        return entry?.actionDate;
    };

    return (
        <div className="card shadow-soft border-radius-2xl mb-4 bg-white overflow-hidden no-print animate__animated animate__fadeIn border-0">
            <div className="card-body p-4 pt-5">
                <div className="modern-stepper-premium">
                    {steps.map((step, idx) => {
                        const isCompleted = idx <= currentIdx;
                        const isCurrent = idx === currentIdx;
                        const isLast = idx === steps.length - 1;

                        const timeInThisStatus = getStatusTime(step.status);
                        const nextStatusTime = !isLast ? getStatusTime(steps[idx + 1].status) : null;
                        const duration = (timeInThisStatus && nextStatusTime) ? formatDurationArabic(timeInThisStatus, nextStatusTime) : null;

                        return (
                            <div key={idx} className={`stepper-step-new ${isCompleted ? 'completed' : ''} ${isCurrent ? 'active' : ''}`}>
                                <div className="step-icon-container">
                                    <div className="step-icon-bg shadow-sm">
                                        <i className={`fas ${step.icon}`}></i>
                                    </div>
                                    {isCurrent && <div className="active-pulse"></div>}
                                </div>
                                <div className="step-label-group">
                                    <span className="step-title">{step.label}</span>
                                    {timeInThisStatus && isCompleted && (
                                        <span className="step-time-at">{new Date(timeInThisStatus).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                                    )}
                                </div>

                                {!isLast && (
                                    <div className="step-connector-new">
                                        <div className="connector-line"></div>
                                        {duration && (
                                            <div className="duration-tag animate__animated animate__zoomIn">
                                                <i className="fa fa-stopwatch me-1"></i> {duration}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default function OrderDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useUser();
    const [order, setOrder] = useState<VmOrderDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [availableDeliveries, setAvailableDeliveries] = useState<VmDeliveryUser[]>([]);

    const [selectedDeliveryId, setSelectedDeliveryId] = useState<string>("");
    const [actionLoading, setActionLoading] = useState(false);

    const [showDelivery, setShowDelivery] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [showPayments, setShowPayments] = useState(false);

    const roleList = (user?.roles || []).map(r => r.toLowerCase());
    const isAdmin = roleList.includes("admin");
    const isWarehouse = roleList.includes("warehouse");
    const isDelivery = roleList.includes("delivery");
    const isOrderVerifier = roleList.includes("orderverifier");

    useEffect(() => {
        if (id) fetchOrderDetails();
    }, [id]);

    useEffect(() => {
        if (id && (isAdmin || isWarehouse) && order?.status === 4) fetchDeliveries();
    }, [id, isAdmin, isWarehouse, order?.status]);

    const fetchOrderDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await OrderApi.getOrderDetails(id!);
            setOrder(data);
        } catch (err) {
            console.error(err);
            setError("تعذر تحميل تفاصيل الطلب، تأكد من الاتصال بالسيرفر");
        } finally {
            setLoading(false);
        }
    };


    const fetchDeliveries = async () => {
        try {
            const data = await OrderApi.getAvailableDeliveries();
            setAvailableDeliveries(data);
        } catch (err) { console.error(err); }
    };

    const handleAction = async (endpoint: string, _nextStatus: number, message: string, customBody: any = null) => {
        setActionLoading(true);
        try {
            await OrderApi.updateOrderStatus(endpoint, customBody);
            fetchOrderDetails();
            Swal.fire({ title: message, icon: "success", toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
        } catch (err: any) {
            Swal.fire("خطأ", err.response?.data || "فشل التنفيذ", "error");
        } finally { setActionLoading(false); }
    };

    const handleAssignAndShip = async () => {
        if (!selectedDeliveryId) return Swal.fire("تنبيه", "اختر مندوباً", "warning");
        setActionLoading(true);
        try {
            await OrderApi.shipOrder(id!, selectedDeliveryId);
            fetchOrderDetails();
            Swal.fire({ title: "تم إسناد المندوب والشحن", icon: "success", toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
        } catch (err: any) {
            Swal.fire("خطأ", err.response?.data || "فشل الشحن", "error");
        } finally { setActionLoading(false); }
    };

    if (loading) {
        return <ChipLoader visible={loading} pageName="تفاصيل الطلب" />;
    }

    if (error) {
        return (
            <div className="d-flex flex-column justify-content-center align-items-center w-100" style={{ minHeight: '60vh' }}>
                <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                <h6 className="text-secondary">{error}</h6>
                <button className="btn btn-primary btn-sm mt-3" onClick={fetchOrderDetails}>حاول مرة أخرى</button>
            </div>
        );
    }

    if (!order) return <div className="container text-center py-5"><h4>الطلب غير موجود</h4></div>;

    return (
        <div className="container-fluid py-4 overflow-hidden" id="printable-order">

            {/* 1. Formal Print Header (Hidden on Web) */}
            <div className="print-header d-none">
                <div className="d-flex justify-content-between align-items-start border-bottom pb-4 mb-4">
                    <div>
                        <h2 className="font-weight-black text-dark mb-1">فاتورة شراء ضريبية</h2>
                        <p className="text-sm text-secondary mb-0">رقم الفاتورة: <b>{order.invoiceNumber}#</b></p>
                        <p className="text-sm text-secondary mb-0">تاريخ الإصدار: <b>{order.createdAt ? new Date(order.createdAt).toLocaleDateString('ar-EG') : '---'}</b></p>
                    </div>
                    <div className="text-end no-print">
                        <h3 className="text-primary font-weight-black mb-0">متجر ريأكت</h3>
                        <p className="text-xs text-secondary">منصة البيع الإلكترونية المتكاملة</p>
                    </div>
                </div>

                <div className="row mb-4">
                    <div className="col-12">
                        <div className="bg-light p-4 border-radius-lg border">
                            <h6 className="text-uppercase text-dark font-weight-black mb-3 border-bottom pb-2">بيانات العميل والتوصيل</h6>
                            <div className="row">
                                <div className="col-4">
                                    <p className="text-xs text-secondary mb-1">اسم العميل:</p>
                                    <h6 className="text-sm font-weight-black text-dark">{order.customerName}</h6>
                                </div>
                                <div className="col-4">
                                    <p className="text-xs text-secondary mb-1">رقم الهاتف:</p>
                                    <h6 className="text-sm font-weight-black text-dark" style={{ direction: 'ltr', textAlign: 'right' }}>
                                        {order.customerPhone || (order as any).customerPhoneNumber || (order as any).phoneNumber}
                                    </h6>
                                </div>
                                <div className="col-4">
                                    <p className="text-xs text-secondary mb-1">البريد الإلكتروني:</p>
                                    <h6 className="text-sm font-weight-black text-dark">{order.customerEmail}</h6>
                                </div>
                            </div>
                            <div className="mt-3 pt-3 border-top">
                                <p className="text-xs text-secondary mb-1">العنوان التفصيلي:</p>
                                <h6 className="text-sm font-weight-black text-dark">{order.addressLine}، {order.addressCity}، {order.addressRegion}</h6>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Default Web Stepper */}
            <OrderStepper currentStatus={order.status} history={order.orderHistoryLog} createdAt={order.createdAt} />

            {/* Header Section */}
            <div className="management-header-modern no-print animate__animated animate__fadeIn shadow-premium">
                <div className="header-main-info">
                    <button className="back-btn-modern-sq" onClick={() => navigate(-1)}>
                        <i className="fa fa-chevron-right"></i>
                    </button>
                    <div className="header-text-info">
                        <div className="d-flex align-items-center gap-3">
                            <h2 className="header-title-premium">طلب رقم <span className="text-primary-gradient">#{order.invoiceNumber}</span></h2>
                            <div className="status-badge-premium">{getStatusBadge(order.status)}</div>
                        </div>
                        <p className="header-subtitle-premium">
                            <i className="far fa-clock me-1"></i>
                            تاريخ الطلب: {order.createdAt ? new Date(order.createdAt).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }) : '---'}
                        </p>
                    </div>
                </div>

                <div className="header-actions-group">
                    <div className="actions-wrapper-premium shadow-sm">
                        <button className="btn-premium-print" onClick={() => window.print()}>
                            طباعة الفاتورة   <i className="fa fa-print me-2"></i>
                        </button>

                        {(isAdmin || isOrderVerifier) && order.status === 1 && (
                            <>
                                <button className="btn-premium-success" onClick={() => handleAction(`/Orders/VerifyOrder/${id}`, 2, "تم التأكيد")} disabled={actionLoading}>تأكيد</button>
                                <button className="btn-premium-danger" onClick={() => handleAction(`/Orders/CancelOrder/${id}`, 9, "تم رفض وإلغاء الطلب")} disabled={actionLoading}>رفض</button>
                            </>
                        )}
                        {(isAdmin || isWarehouse) && order.status === 2 && (
                            <button className="btn-premium-indigo" onClick={() => handleAction(`/Orders/ProcessOrder/${id}`, 3, "بدأ التجهيز")} disabled={actionLoading}>بدء التجهيز</button>
                        )}
                        {(isAdmin || isWarehouse) && order.status === 3 && (
                            <button className="btn-premium-pink" onClick={() => handleAction(`/Orders/ReadyForShipping/${id}`, 4, "الطلب جاهز")} disabled={actionLoading}>جاهز للشحن</button>
                        )}
                        {(isAdmin || isWarehouse) && order.status === 4 && (
                            <div className="shipping-combo-premium">
                                <div className="select-wrapper-modern">
                                    <i className="fa fa-truck-pickup select-icon"></i>
                                    <select className="select-modern-mini" value={selectedDeliveryId} onChange={(e) => setSelectedDeliveryId(e.target.value)}>
                                        <option value="">اختر المندوب لتحميل الطلب...</option>
                                        {availableDeliveries.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                    </select>
                                </div>
                                <button className="btn-premium-dark" onClick={handleAssignAndShip} disabled={actionLoading || !selectedDeliveryId}>
                                    شحن   <i className="fa fa-paper-plane me-1"></i>
                                </button>
                            </div>
                        )}
                        {(isAdmin || isDelivery) && order.status === 5 && (
                            <button className="btn-premium-indigo" onClick={() => handleAction(`/Orders/OutForDelivery/${id}`, 6, "خرج للتوصيل")} disabled={actionLoading}>بدء التوصيل</button>
                        )}
                        {(isAdmin || isDelivery) && order.status === 6 && (
                            <>
                                <button className="btn-premium-success" onClick={() => handleAction(`/Orders/ConfirmDelivery/${id}`, 7, "تم التسليم")} disabled={actionLoading}>تم التسليم</button>
                                <button className="btn-premium-outline-danger" onClick={() => handleAction(`/Orders/DeliveryFailed/${id}`, 10, "فشل التوصيل")} disabled={actionLoading}>فشل</button>
                            </>
                        )}

                        {isAdmin && (
                            <div className="dropdown dropdown-joker-container">
                                <button className="btn-premium-joker dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                    تعديل إداري <i className="fa fa-user-shield me-1"></i>
                                </button>
                                <ul className="dropdown-menu dropdown-menu-start dropdown-joker-menu border-0 shadow-premium-lg">
                                    <li className="dropdown-header text-xs font-weight-black text-secondary text-uppercase opacity-7 p-3">تغيير الحالة يدوياً</li>
                                    {([1, 2, 3, 4, 5, 6, 7, 9, 10] as OrderStatus[]).map(s => (
                                        <li key={s}><button className="dropdown-item joker-item" onClick={() => handleAction(`/Orders/AdminOverrideStatus/${id}`, s, "تم التحديث إدارياً", s)}>
                                            <i className="fa fa-exchange-alt text-primary"></i> <span>نقل إلى: <b>{getOrderStatusLabel(s)}</b></span>
                                        </button></li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="row g-4 mb-4 no-print">
                <div className="col-lg-4 col-md-6">
                    <div className="card premium-sidebar-card border-0 shadow-soft overflow-hidden h-100">
                        <div className="card-header-accent bg-gradient-success"></div>
                        <div className="card-body p-4 pt-5">
                            <div className="d-flex align-items-center mb-4 gap-3">
                                <div className="sidebar-icon-box shadow-soft">
                                    <i className="fa fa-wallet text-success"></i>
                                </div>
                                <div>
                                    <h6 className="mb-0 font-weight-black text-dark">تفاصيل الدفع</h6>
                                    <p className="text-xxs text-secondary font-weight-bold mb-0">طريقة الدفع وحالة العملية</p>
                                </div>
                            </div>
                            <div className="stack-info-group">
                                <div className="stack-item mb-2">
                                    <label className="stack-label">طريقة الدفع</label>
                                    <div className="stack-value-box py-2">
                                        <i className={`fa ${getPaymentMethodIcon(order.paymentMethodName)} opacity-5`}></i>
                                        <span className="font-weight-black text-dark text-xs">{order.paymentMethodName || 'كاش (عند الاستلام)'}</span>
                                    </div>
                                </div>
                                <div className="d-flex gap-2">
                                    <div className="flex-fill">
                                        {getPaymentBadgePremium(order.paymentStatus)}
                                    </div>
                                    <div className="flex-fill stack-value-box py-1 px-2 text-center font-weight-bold text-xxs text-dark bg-light border-radius-sm">
                                        {order.transactionId || 'N/A'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4 col-md-6">
                    <div className="card premium-sidebar-card border-0 shadow-soft overflow-hidden h-100">
                        <div className="card-header-accent bg-gradient-indigo"></div>
                        <div className="card-body p-4 pt-5">
                            <div className="d-flex align-items-center mb-4 gap-3">
                                <div className="sidebar-icon-box shadow-soft">
                                    <i className="fa fa-id-card-alt text-indigo"></i>
                                </div>
                                <div>
                                    <h6 className="mb-0 font-weight-black text-dark">بيانات العميل</h6>
                                    <p className="text-xxs text-secondary font-weight-bold mb-0">معلومات التواصل</p>
                                </div>
                            </div>
                            <div className="stack-info-group">
                                <div className="stack-item mb-2">
                                    <label className="stack-label">الاسم الكامل</label>
                                    <div className="stack-value-box py-2">
                                        <i className="fa fa-user text-primary opacity-5"></i>
                                        <span className="font-weight-black text-dark text-xs">{order.customerName}</span>
                                    </div>
                                </div>
                                <div className="stack-item">
                                    <div className="stack-value-box py-2 text-dir-ltr">
                                        <i className="fa fa-phone-alt text-success opacity-5"></i>
                                        <span className="font-weight-black text-dark text-xs">{order.customerPhone}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4 col-md-6">
                    <div className="card premium-sidebar-card border-0 shadow-soft overflow-hidden h-100">
                        <div className="card-header-accent bg-gradient-primary"></div>
                        <div className="card-body p-4 pt-5">
                            <div className="d-flex align-items-center mb-4 gap-3">
                                <div className="sidebar-icon-box shadow-soft">
                                    <i className="fa fa-map-marker-alt text-primary"></i>
                                </div>
                                <div>
                                    <h6 className="mb-0 font-weight-black text-dark">وجهة التوصيل</h6>
                                    <p className="text-xxs text-secondary font-weight-bold mb-0">موقع التسليم المسجل</p>
                                </div>
                            </div>
                            <div className="address-premium-box mb-2 p-2">
                                <p className="address-text line-height-1.2 text-xs">{order.addressLine}</p>
                            </div>
                            <div className="d-flex gap-2">
                                <div className="flex-1 city-chip py-1">
                                    <i className="fa fa-city me-1"></i> {order.addressCity}
                                </div>
                                <div className="flex-1 city-chip py-1">
                                    <i className="fa fa-map me-1"></i> {order.addressRegion}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row">
                <div className="col-12" id="print-area-main">
                    <div className="card premium-sidebar-card shadow-sm border-0 mb-4 animate__animated animate__fadeInLeft overflow-hidden">
                        <div className="card-header pb-0 p-4 bg-transparent border-bottom no-print">
                            <div className="d-flex align-items-center gap-3">
                                <div className="sidebar-icon-box shadow-soft" style={{ width: '40px', height: '40px' }}>
                                    <i className="fa fa-shopping-basket text-indigo"></i>
                                </div>
                                <h6 className="mb-0 font-weight-black text-dark">منتجات الطلب</h6>
                            </div>
                        </div>
                        <div className="card-body p-0">
                            <div className="table-responsive">
                                <table className="table table-modern align-items-center mb-0">
                                    <thead>
                                        <tr>
                                            <th className="text-center" style={{ width: '25%' }}>المنتج</th>
                                            <th className="text-center">السعر الأصلي</th>
                                            <th className="text-center text-danger">خصم المنتج</th>
                                            <th className="text-center">الضريبة</th>
                                            <th className="text-center">السعر الصافي</th>
                                            <th className="text-center">الكمية</th>
                                            <th className="text-center">الإجمالي</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {order.items.map((item, i) => (
                                            <tr key={i} className="border-bottom">
                                                <td className="text-center">
                                                    <div className="d-flex py-3 align-items-center justify-content-center">
                                                        <img
                                                            src={item.imageUrl ? `${BASE_URL}${item.imageUrl}` : "https://via.placeholder.com/60"}
                                                            className="avatar avatar-lg border-radius-lg me-3 shadow-soft border no-print"
                                                            alt={item.productName}
                                                            style={{ objectFit: 'cover' }}
                                                            onError={(e) => (e.target as any).src = "https://via.placeholder.com/60"}
                                                        />
                                                        <div className="me-3" >
                                                            <h6 className="mb-0 text-sm font-weight-black text-dark ">
                                                                {item.productName || (item as any).ProductName}
                                                            </h6>
                                                            <p className="text-xxs text-secondary font-weight-bold mb-0">
                                                                {item.variantColor || (item as any).VariantColor || '---'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-center text-sm font-weight-black text-secondary">
                                                    <del>{(item.unitPrice || 0).toLocaleString()}</del>
                                                </td>
                                                <td className="text-center text-xs font-weight-bold text-danger">
                                                    {(item.productDiscountAmount || 0).toLocaleString()} -
                                                </td>
                                                <td className="text-center text-xs font-weight-bold text-dark">
                                                    {(item.taxAmount || 0).toLocaleString()} +
                                                </td>
                                                <td className="text-center text-sm font-weight-black text-dark">
                                                    {(item.finalPricePerUnit || 0).toLocaleString()}
                                                </td>
                                                <td className="text-center">
                                                    <span className="badge bg-light text-dark font-weight-black border px-2">
                                                        {item.quantity}
                                                    </span>
                                                </td>
                                                <td className="text-center text-sm font-weight-black text-indigo-print">
                                                    {((item.finalPricePerUnit || 0) * item.quantity).toLocaleString()} <small>ج.م</small>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="p-3 pt-2 bg-light-soft">
                                <div className="row justify-content-end">
                                    <div className="col-md-5 col-print-6">
                                        <div className="d-flex justify-content-between mb-1">
                                            <span className="text-sm text-secondary font-weight-bold">إجمالي المنتجات (صافي):</span>
                                            <span className="text-sm font-weight-black text-dark">
                                                {order.items.reduce((sum, i) => sum + ((i.finalPricePerUnit || 0) * i.quantity), 0).toLocaleString()} ج.م
                                            </span>
                                        </div>
                                        <div className="d-flex justify-content-between mb-1">
                                            <span className="text-sm text-secondary font-weight-bold">خصم الكوبون الإضافي:</span>
                                            <span className="text-sm font-weight-black text-danger">{(order.orderCouponDiscount || 0).toLocaleString()} - ج.م</span>
                                        </div>
                                        <hr className="horizontal dark my-2" />
                                        <div className="d-flex justify-content-between align-items-center">
                                            <span className="text-md font-weight-black text-dark">إجمالي الفاتورة:</span>
                                            <span className="text-2xl font-weight-black text-indigo-print">{(order.totalAmount || 0).toLocaleString()} <small className="text-sm">ج.م</small></span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="toggle-nav-premium mb-4 no-print">
                        <div
                            className={`toggle-card-btn ${showDelivery ? 'active-delivery' : ''}`}
                            onClick={() => { setShowDelivery(!showDelivery); setShowHistory(false); setShowPayments(false); }}
                        >
                            <div className="card-accent-dot"></div>
                            <div className="btn-content">
                                <div className="icon-wrapper shadow-soft">
                                    <i className={`fa ${showDelivery ? 'fa-truck-moving' : 'fa-truck'}`}></i>
                                </div>
                                <div className="text-wrapper">
                                    <span className="label-top">تفاصيل المندوب</span>
                                    <span className="status-inf">{showDelivery ? 'إخفاء الآن' : 'عرض التفاصيل'}</span>
                                </div>
                            </div>
                        </div>

                        <div
                            className={`toggle-card-btn ${showPayments ? 'active-payments' : ''}`}
                            onClick={() => { setShowPayments(!showPayments); setShowHistory(false); setShowDelivery(false); }}
                        >
                            <div className="card-accent-dot"></div>
                            <div className="btn-content">
                                <div className="icon-wrapper shadow-soft">
                                    <i className="fa fa-hand-holding-usd"></i>
                                </div>
                                <div className="text-wrapper">
                                    <span className="label-top">سجل الدفع</span>
                                    <span className="status-inf">{showPayments ? 'إخفاء الآن' : 'عرض العمليات'}</span>
                                </div>
                            </div>
                        </div>

                        <div
                            className={`toggle-card-btn ${showHistory ? 'active-history' : ''}`}
                            onClick={() => { setShowHistory(!showHistory); setShowDelivery(false); setShowPayments(false); }}
                        >
                            <div className="card-accent-dot"></div>
                            <div className="btn-content">
                                <div className="icon-wrapper shadow-soft">
                                    <i className="fa fa-history"></i>
                                </div>
                                <div className="text-wrapper">
                                    <span className="label-top">سجل الحركات</span>
                                    <span className="status-inf">{showHistory ? 'إخفاء الآن' : 'عرض الجدول'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {showDelivery && (
                        <div className="card premium-sidebar-card shadow-premium-lg border-0 mb-4 animate__animated animate__fadeInUp no-print overflow-hidden">
                            <div className="card-header-accent bg-gradient-pink"></div>
                            <div className="card-body p-4 pt-5">
                                <div className="d-flex align-items-center mb-4 gap-3">
                                    <div className="sidebar-icon-box shadow-soft">
                                        <i className="fa fa-truck-loading text-pink"></i>
                                    </div>
                                    <div>
                                        <h6 className="mb-0 font-weight-black text-dark">تفاصيل الشحن والتوصيل</h6>
                                        <p className="text-xxs text-secondary font-weight-bold mb-0">معلومات مندوب الشحن المكلف بالطلب</p>
                                    </div>
                                </div>

                                {order.deliveryManName ? (
                                    <div className="stack-info-group">
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <div className="stack-item">
                                                    <label className="stack-label">مندوب التوصيل</label>
                                                    <div className="stack-value-box">
                                                        <i className="fa fa-user-tie text-indigo opacity-5"></i>
                                                        <span className="font-weight-black text-dark text-sm">{order.deliveryManName}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-md-6">
                                                <div className="stack-item">
                                                    <label className="stack-label">رقم الهاتف التواصل</label>
                                                    <div className="stack-value-box text-dir-ltr">
                                                        <i className="fa fa-phone-alt text-success opacity-5"></i>
                                                        <span className="font-weight-black text-dark text-sm">{order.deliveryManPhone}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-5 bg-light-soft border-radius-2xl border border-dashed">
                                        <div className="mb-2 opacity-3"><i className="fa fa-truck-loading fa-3x"></i></div>
                                        <h6 className="text-sm font-weight-bold text-secondary">لا يوجد مندوب توصيل حالياً</h6>
                                        <p className="text-xxs text-secondary mb-0">بانتظار تخصيص الطلب لمندوب من المستودع</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {showPayments && (
                        <div className="card premium-sidebar-card shadow-premium-lg border-0 mb-4 animate__animated animate__fadeInUp no-print overflow-hidden">
                            <div className="card-header-accent bg-gradient-success"></div>
                            <div className="card-body p-4 pt-5">
                                <div className="d-flex align-items-center mb-4 gap-3">
                                    <div className="sidebar-icon-box shadow-soft">
                                        <i className="fa fa-credit-card text-success"></i>
                                    </div>
                                    <div>
                                        <h6 className="mb-0 font-weight-black text-dark">سجلات عمليات الدفع</h6>
                                        <p className="text-xxs text-secondary font-weight-bold mb-0">كافة المحاولات والمعاملات المالية المسجلة</p>
                                    </div>
                                </div>

                                <div className="table-responsive">
                                    <table className="table table-modern align-items-center mb-0">
                                        <thead>
                                            <tr>
                                                <th className="text-end text-xxs font-weight-black opacity-7 ps-2">المبلغ</th>
                                                <th className="text-center text-xxs font-weight-black opacity-7">الحالة</th>
                                                <th className="text-center text-xxs font-weight-black opacity-7">التاريخ</th>
                                                <th className="text-start text-xxs font-weight-black opacity-7 pe-2">رقم المرجع</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {order.paymentHistory && order.paymentHistory.length > 0 ? (
                                                order.paymentHistory.map((pay, i) => (
                                                    <tr key={i}>
                                                        <td className="text-end py-3">
                                                            <span className="text-sm font-weight-black text-dark">{pay.amount.toLocaleString()} <small>ج.م</small></span>
                                                        </td>
                                                        <td className="text-center">
                                                            {getPaymentBadgePremium(pay.status)}
                                                        </td>
                                                        <td className="text-center">
                                                            <div className="d-flex flex-column">
                                                                <span className="text-xs font-weight-bold text-dark">{new Date(pay.createdAt).toLocaleDateString('ar-EG')}</span>
                                                                <span className="text-xxs text-secondary">{new Date(pay.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                                                            </div>
                                                        </td>
                                                        <td className="text-start pe-2">
                                                            <span className="badge badge-sm bg-light text-dark font-weight-bold border">{pay.gatewayTransactionId || '---'}</span>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={4} className="text-center py-4">
                                                        <p className="text-xs text-secondary mb-0">لا توجد عمليات دفع مسجلة</p>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {showHistory && (
                        <div className="card shadow-soft border-radius-2xl mb-4 animate__animated animate__fadeInUp no-print bg-white border-0">
                            <div className="card-header pb-0 p-4 bg-transparent d-flex justify-content-between align-items-center">
                                <h6 className="mb-0 font-weight-black text-dark"><i className="fa fa-history text-primary me-2"></i> جدول المتابعة الزمني</h6>
                                <span className="badge badge-sm bg-light text-secondary font-weight-black">{order.orderHistoryLog?.length || 0} عملية</span>
                            </div>
                            <div className="card-body p-4 pt-4">
                                <div className="vertical-timeline-premium">
                                    {order.orderHistoryLog && order.orderHistoryLog.length > 0 ? (
                                        [...order.orderHistoryLog].sort((a, b) => new Date(b.actionDate).getTime() - new Date(a.actionDate).getTime()).map((log, i, arr) => {
                                            const prevLog = arr[i + 1]; // next in sorted array = earlier in time
                                            const duration = prevLog ? formatDurationArabic(prevLog.actionDate, log.actionDate) : null;

                                            return (
                                                <div key={i} className="timeline-entry ">
                                                    <div className="timeline-marker-group">
                                                        <div className={`entry-dot ${i === 0 ? 'active' : ''}`}></div>
                                                        {i < arr.length - 1 && <div className="entry-line"></div>}
                                                    </div>
                                                    <div className="entry-content-premium shadow-sm border">
                                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                                            <div>
                                                                <h6 className="text-dark text-sm font-weight-black mb-2">{getOrderStatusLabel(log.status)}</h6>
                                                                <div className="d-flex align-items-center gap-2">
                                                                    <span className="text-secondary text-xxs font-weight-bold"><i className="far fa-user me-1"></i> {log.actionByUserName}</span>
                                                                    <span className="text-secondary text-xxs font-weight-bold"><i className="far fa-calendar-alt me-1"></i> {new Date(log.actionDate).toLocaleDateString('ar-EG')}</span>
                                                                    <span className="text-secondary text-xxs font-weight-bold"><i className="far fa-clock me-1"></i> {new Date(log.actionDate).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                                                                </div>
                                                            </div>
                                                            {duration && (
                                                                <div className="entry-duration-tag">
                                                                    استغرق {duration}
                                                                </div>
                                                            )}
                                                        </div>
                                                        {log.note && (
                                                            <div className="entry-note-box mt-2 shadow-sm border">
                                                                {log.note}
                                                                <i className="fa fa-comment-dots text-primary me-2"></i>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : <p className="text-center text-sm text-secondary">لا توجد حركات مسجلة</p>}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .shadow-premium { box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.05) !important; }
                .shadow-soft { box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03) !important; }
                .border-radius-2xl { border-radius: 24px !important; }
                .text-primary-gradient { background: linear-gradient(135deg, #4338ca, #6366f1); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900; }
                
                /* RTL Improvements */
                [direction="rtl"] .me-1 { margin-left: 0.25rem !important; margin-right: 0 !important; }
                [direction="rtl"] .me-2 { margin-left: 0.5rem !important; margin-right: 0 !important; }
                [direction="rtl"] .ms-3 { margin-right: 1rem !important; margin-left: 0 !important; }

                /* Header Premium */
                .management-header-modern {
                    background: white;
                    padding: 1.25rem 2rem;
                    border-radius: 20px;
                    border: 1px solid rgba(0, 0, 0, 0.04);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                    flex-wrap: wrap;
                    gap: 1.5rem;
                }

                .back-btn-modern-sq {
                    width: 48px;
                    height: 48px;
                    border-radius: 12px;
                    border: 1px solid #edf2f7;
                    background: #f8fafc;
                    color: #4338ca;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.3s;
                    cursor: pointer;
                    font-size: 1rem;
                }
                .back-btn-modern-sq:hover { background: #4338ca; color: white; transform: scale(1.05); }

                .header-title-premium { font-size: 1.5rem; font-weight: 900; margin: 0; color: #1e293b; }
                .header-subtitle-premium { font-size: 0.85rem; color: #64748b; font-weight: 600; margin: 0; margin-top: 4px; }

                /* Stepper Premium */
                .modern-stepper-premium {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    direction: rtl;
                    padding: 10px 0;
                    position: relative;
                }

                .stepper-step-new {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    position: relative;
                    z-index: 2;
                }

                .step-icon-container { position: relative; width: 50px; height: 50px; margin-bottom: 12px; }
                .step-icon-bg {
                    width: 100%; height: 100%; border-radius: 16px; background: #f1f5f9;
                    display: flex; align-items: center; justify-content: center;
                    color: #94a3b8; font-size: 1.1rem; transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
                    border: 2px solid white;
                }

                .stepper-step-new.completed .step-icon-bg { background: #4338ca; color: white; }
                .stepper-step-new.active .step-icon-bg { 
                    background: white; border-color: #4338ca; color: #4338ca;
                    transform: scale(1.2); box-shadow: 0 10px 15px -3px rgba(67, 56, 202, 0.2) !important;
                }

                .active-pulse {
                    position: absolute; 
                    top: -4px; left: -4px; right: -4px; bottom: -4px;
                    border: 2px solid #4338ca; 
                    border-radius: 16px;
                    animation: pulse-ring 2s cubic-bezier(0.4, 0, 0.2, 1) infinite; 
                    opacity: 0;
                    pointer-events: none;
                }

                @keyframes pulse-ring {
                    0% { transform: scale(1); opacity: 0.8; }
                    100% { transform: scale(1.2); opacity: 0; }
                }

                .step-label-group { text-align: center; display: flex; flex-direction: column; gap: 2px; }
                .step-title { font-size: 0.75rem; font-weight: 800; color: #64748b; }
                .stepper-step-new.completed .step-title, .stepper-step-new.active .step-title { color: #1e293b; }
                .step-time-at { font-size: 0.65rem; color: #94a3b8; font-weight: 700; }

                .step-connector-new {
                    position: absolute; top: 25px; right: 50%; width: 100%;
                    height: 2px; z-index: -1; display: flex; align-items: center; justify-content: center;
                }
                .connector-line { width: 100%; height: 2px; background: #f1f5f9; }
                .stepper-step-new.completed .connector-line { background: #4338ca; }

                .duration-tag {
                    position: absolute; top: -18px; background: #eef2ff; color: #4338ca;
                    padding: 2px 10px; border-radius: 20px; font-size: 10px; font-weight: 900;
                    border: 1px solid #c7d2fe; white-space: nowrap; z-index: 10;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
                }

                /* Actions Premium */
                .actions-wrapper-premium { 
                    display: flex; 
                    align-items: center; 
                    gap: 0.75rem; 
                    background: #f8fafc; 
                    padding: 8px 12px; 
                    border-radius: 18px; 
                    border: 1px solid #edf2f7; 
                }
                .btn-premium-print {
                    background: white;
                    color: #1e293b;
                    border: 1px solid #e2e8f0;
                    padding: 0.6rem 1.25rem;
                    border-radius: 12px;
                    font-weight: 800;
                    font-size: 0.85rem;
                    transition: all 0.2s;
                    display: flex;
                    align-items: center;
                }
                .btn-premium-print:hover { background: #f8fafc; border-color: #cbd5e1; }

                .btn-premium-success { background: #10b981; color: white; border: none; padding: 0.6rem 1.25rem; border-radius: 12px; font-weight: 800; font-size: 0.85rem; transition: all 0.2s; box-shadow: 0 4px 6px -1px rgba(16, 185, 129, 0.2); }
                .btn-premium-danger { background: #ef4444; color: white; border: none; padding: 0.6rem 1.25rem; border-radius: 12px; font-weight: 800; font-size: 0.85rem; box-shadow: 0 4px 6px -1px rgba(239, 68, 68, 0.2); }
                .btn-premium-indigo { background: #4338ca; color: white; border: none; padding: 0.6rem 1.25rem; border-radius: 12px; font-weight: 800; font-size: 0.85rem; box-shadow: 0 4px 6px -1px rgba(67, 56, 202, 0.2); }
                .btn-premium-pink { background: linear-gradient(135deg, #7928ca, #ff0080); color: white; border: none; padding: 0.6rem 1.25rem; border-radius: 12px; font-weight: 800; font-size: 0.85rem; box-shadow: 0 4px 6px -1px rgba(121, 40, 202, 0.2); }
                .btn-premium-dark { background: #1e293b; color: white; border: none; padding: 0.6rem 1rem; border-radius: 10px; font-weight: 800; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
                .btn-premium-dark:disabled { background: #cbd5e1 !important; color: #94a3b8 !important; cursor: not-allowed; transform: none !important; box-shadow: none !important; opacity: 0.6; }
                .btn-premium-outline-danger { background: transparent; color: #ef4444; border: 1.5px solid #ef4444; padding: 0.4rem 0.8rem; border-radius: 10px; font-weight: 800; font-size: 0.8rem; }
                
                .btn-premium-joker { 
                    background: white; 
                    color: #4338ca; 
                    border: 1px solid #c7d2fe; 
                    padding: 0.6rem 1.25rem; 
                    border-radius: 12px; 
                    font-weight: 800; 
                    font-size: 0.85rem; 
                    transition: all 0.2s; 
                }
                .btn-premium-joker:hover { background: #eef2ff; }

                .dropdown-joker-container { position: relative; }
                .dropdown-joker-menu { 
                    position: absolute !important;
                    top: 100% !important;
                    bottom: auto !important;
                    left: 0 !important;
                    right: auto !important;
                    min-width: 280px; 
                    border-radius: 20px; 
                    padding: 12px; 
                    border: 1px solid rgba(0,0,0,0.08) !important; 
                    box-shadow: 0 15px 45px rgba(0,0,0,0.15) !important;
                    z-index: 1060;
                    margin-top: 8px !important;
                    transform: none !important;
                    background-color: white !important;
                }
                
                .joker-item { 
                    border-radius: 12px; 
                    padding: 12px 15px; 
                    font-size: 0.85rem; 
                    font-weight: 700; 
                    color: #334155; 
                    display: flex; 
                    align-items: center; 
                    gap: 10px;
                    width: 100%;
                    text-align: right;
                    direction: rtl;
                    border: none;
                }
                .joker-item i { order: 1; margin: 0 !important; }
                .joker-item span { order: 2; flex: 1; }
                .joker-item:hover { background: #f8fafc; color: #4338ca; }

                /* Premium Sidebar Cards */
                .premium-sidebar-card { 
                    position: relative; 
                    background: white; 
                    border-radius: 24px !important; 
                    transition: all 0.3s;
                    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04), 0 1px 8px rgba(0, 0, 0, 0.02) !important;
                }
                .premium-sidebar-card:hover { transform: translateY(-5px); box-shadow: 0 15px 35px rgba(0, 0, 0, 0.07), 0 5px 15px rgba(0, 0, 0, 0.04) !important; }
                .card-header-accent { position: absolute; top: 0; left: 0; right: 0; height: 6px; }
                .bg-gradient-indigo { background: linear-gradient(90deg, #4338ca, #6366f1); }
                .scale-up-badge { display: inline-block; transition: all 0.3s; }
                .premium-sidebar-card:hover .scale-up-badge { transform: scale(1.1); }
                
                .sidebar-icon-box {
                    width: 48px; height: 48px; border-radius: 14px; background: #f8fafc;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 1.25rem; border: 1px solid #edf2f7;
                }
                
                .stack-info-group { display: flex; flex-direction: column; gap: 1rem; }
                .stack-label { font-size: 10px; color: #94a3b8; text-transform: uppercase; font-weight: 900; margin-bottom: 4px; display: block; }
                .stack-value-box { 
                    background: #f8fafc; padding: 12px 16px; border-radius: 14px; 
                    display: flex; align-items: center; gap: 12px; border: 1px solid #f1f5f9;
                }
                
                .address-premium-box { background: #eef2ff; padding: 16px; border-radius: 16px; border-right: 4px solid #4338ca; }
                .address-text { font-size: 0.85rem; font-weight: 700; color: #1e293b; margin: 0; }
                
                .city-chip { 
                    background: #f1f5f9; padding: 8px 12px; border-radius: 10px; 
                    font-size: 0.75rem; font-weight: 800; color: #475569; text-align: center;
                    display: flex; align-items: center; justify-content: center; gap: 6px;
                }

                /* Vertical Timeline Premium */
                .vertical-timeline-premium { position: relative; padding-right: 20px; }
                .timeline-entry { position: relative; padding-bottom: 2rem; display: flex; gap: 20px; direction: rtl; }
                .timeline-marker-group { position: relative; width: 12px; display: flex; justify-content: center; }
                .entry-dot { width: 12px; height: 12px; border-radius: 50%; background: #e2e8f0; border: 2px solid white; box-shadow: 0 0 0 3px #f1f5f9; z-index: 2; margin-top: 6px; }
                .entry-dot.active { background: #4338ca; box-shadow: 0 0 0 3px #eef2ff; }
                .entry-line { position: absolute; top: 18px; bottom: -18px; width: 2px; background: #f1f5f9; z-index: 1; }
                
                .entry-content-premium { flex: 1; background: #fff; padding: 1.25rem; border-radius: 18px; border: 1px solid #f1f5f9 !important; transition: all 0.3s; }
                .entry-content-premium:hover { border-color: #c7d2fe !important; transform: translateX(-5px); }
                
                .entry-duration-tag { background: #4338ca; color: white; padding: 4px 12px; border-radius: 8px; font-size: 0.65rem; font-weight: 900; }
                .entry-note-box { background: #f8fafc; padding: 10px 15px; border-radius: 12px; font-size: 0.8rem; color: #475569; border-right: 3px solid #4338ca; font-weight: 700; }

                /* Table Modern Optimization */
                .table-modern { width: 100% !important; table-layout: auto; }
                .table-modern thead th { padding: 12px 8px !important; font-size: 0.75rem !important; white-space: nowrap; }
                .table-modern tbody td { padding: 10px 8px !important; }
                .table-responsive { overflow-x: visible !important; }

                @media (max-width: 991px) {
                    .table-responsive { overflow-x: auto !important; -webkit-overflow-scrolling: touch; }
                    .table-modern { min-width: 700px; }
                }

                /* High-End Professional Print Invoice Styles */
                @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;600;700&display=swap');

                @media print {
                    @page { size: A4; margin: 15mm; }
                    
                    /* Hide non-invoice elements */
                    body * { visibility: hidden; }
                    .print-invoice-wrapper, .print-invoice-wrapper * { visibility: visible; }
                    
                    .print-invoice-wrapper {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        background: white !important;
                        direction: rtl !important;
                        visibility: visible !important;
                        font-family: 'Cairo', sans-serif !important;
                    }

                    .no-print { display: none !important; }
                    
                    /* Typography Enforcement */
                    h1, h2, h3, h1 *, h2 *, h3 * { 
                        font-family: 'Amiri', serif !important; 
                        margin: 0;
                    }
                    .invoice-brand { font-family: 'Amiri', serif !important; }
                    p, span, div, td, th, b, strong { font-family: 'Cairo', sans-serif !important; }
                    .amiri-font { font-family: 'Amiri', serif !important; }

                    .invoice-header-grid {
                        display: grid;
                        grid-template-columns: 1fr 1.2fr;
                        gap: 20px;
                        margin-bottom: 40px;
                        border-bottom: 4px solid #111827;
                        padding-bottom: 25px;
                        align-items: center;
                    }

                    /* Brand on the Right */
                    .brand-section {
                        text-align: right;
                    }
                    .brand-name {
                        font-size: 36px;
                        font-weight: 700;
                        color: #111827;
                        margin-bottom: 4px;
                    }
                    .brand-sub {
                        font-size: 11px;
                        color: #4b5563;
                        font-weight: 600;
                    }

                    /* Invoice Title on the Left */
                    .invoice-title-section {
                        text-align: left;
                    }
                    .tax-invoice-label {
                        font-size: 32px;
                        font-weight: 700;
                        color: #111827;
                        margin-bottom: 12px;
                    }
                    .invoice-meta-item {
                        font-size: 13px;
                        color: #1f2937;
                        display: flex;
                        justify-content: flex-end;
                        gap: 10px;
                        margin-bottom: 4px;
                    }

                    .company-logo-placeholder {
                        width: 120px;
                        height: 48px;
                        border: 1px dashed #d1d5db;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 9px;
                        color: #9ca3af;
                        margin-top: 15px;
                        background: #f9fafb;
                    }

                    /* info grid layout */
                    .print-info-grid {
                        display: grid;
                        grid-template-columns: 1fr 1fr;
                        gap: 24px;
                        margin-bottom: 40px;
                    }

                    .print-card-professional {
                        border: 1px solid #d1d5db;
                        border-radius: 8px;
                        padding: 20px;
                        background: #fff;
                    }

                    .print-card-title {
                        font-size: 15px;
                        font-weight: 700;
                        color: #111827;
                        margin-bottom: 15px;
                        border-bottom: 2px solid #f3f4f6;
                        padding-bottom: 10px;
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        font-family: 'Amiri', serif !important;
                    }

                    .print-card-content p {
                        margin-bottom: 8px;
                        font-size: 12px;
                        color: #374151;
                        line-height: 1.5;
                    }

                    /* Table Styling */
                    .table-invoice-pro {
                        width: 100%;
                        border-collapse: collapse;
                        margin-bottom: 35px;
                    }

                    .table-invoice-pro thead th {
                        background: #f9fafb !important;
                        color: #111827 !important;
                        padding: 12px 10px;
                        font-size: 11px;
                        font-weight: 800;
                        text-align: center;
                        border: 1px solid #d1d5db;
                    }

                    .table-invoice-pro tbody td {
                        padding: 12px 10px;
                        font-size: 11px;
                        border: 1px solid #d1d5db;
                        vertical-align: middle;
                        text-align: center;
                        color: #111827;
                    }

                    .table-invoice-pro .product-cell {
                        text-align: right;
                        display: flex;
                        align-items: center;
                        gap: 12px;
                    }

                    .print-items-icon {
                        width: 42px;
                        height: 42px;
                        border-radius: 4px;
                        object-fit: cover;
                        border: 1px solid #e5e7eb;
                    }

                    .alternate-row {
                        background: #fdfdfd !important;
                    }

                    /* Summary box aligned left (End in RTL) */
                    .summary-flex-container {
                        display: flex;
                        justify-content: flex-start;
                        margin-top: 10px;
                    }

                    .invoice-summary-box {
                        width: 320px;
                        border: 2px solid #111827;
                        border-radius: 8px;
                        padding: 20px;
                        background: #fff;
                    }

                    .invoice-summary-row {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 12px;
                        font-size: 13px;
                        font-weight: 600;
                        color: #374151;
                    }

                    .summary-label { font-weight: 700; color: #111827; }
                    .invoice-text-danger { color: #dc2626 !important; font-weight: 700; }

                    .invoice-summary-row.grand-total {
                        margin-top: 15px;
                        padding-top: 15px;
                        border-top: 2px solid #111827;
                        color: #111827;
                    }
                    .grand-total-label { font-size: 18px; font-weight: 900; font-family: 'Amiri', serif !important; }
                    .grand-total-value { font-size: 20px; font-weight: 900; }

                    /* Footer & Legal */
                    .invoice-footer-section {
                        margin-top: 60px;
                        text-align: center;
                        border-top: 1px solid #e5e7eb;
                        padding-top: 30px;
                    }

                    .thank-you-text {
                        font-family: 'Amiri', serif !important;
                        font-size: 24px;
                        font-weight: 700;
                        color: #111827;
                        margin-bottom: 8px;
                    }

                    .support-text {
                        font-size: 11px;
                        color: #4b5563;
                        margin-bottom: 40px;
                    }

                    .print-terms-box {
                        font-size: 10px;
                        color: #6b7280;
                        text-align: right;
                        max-width: 600px;
                        margin: 0 auto;
                        line-height: 1.7;
                        border: 1px solid #f3f4f6;
                        padding: 15px;
                        border-radius: 6px;
                        background: #fafafa;
                    }
                }

                .text-indigo-print { color: #4338ca !important; }

                /* Shipping Combo Premium */
                .shipping-combo-premium {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    background: white;
                    padding: 4px;
                    border-radius: 14px;
                    border: 1px solid #e2e8f0;
                }
                .select-wrapper-modern {
                    position: relative;
                    flex: 1;
                    display: flex;
                    align-items: center;
                }
                .select-icon {
                    position: absolute;
                    right: 12px;
                    color: #4338ca;
                    font-size: 0.9rem;
                    pointer-events: none;
                }
                .select-modern-mini {
                    width: 100%;
                    padding: 0.55rem 2.5rem 0.55rem 1rem;
                    border-radius: 10px;
                    border: 1px solid transparent;
                    background: #f8fafc;
                    font-size: 0.82rem;
                    font-weight: 700;
                    color: #1e293b;
                    cursor: pointer;
                    appearance: none;
                    transition: all 0.2s;
                }
                .select-modern-mini:focus {
                    outline: none;
                    background: white;
                    border-color: #c7d2fe;
                    box-shadow: 0 0 0 3px rgba(67, 56, 202, 0.05);
                }
                /* Premium Navigation Buttons */
                .toggle-nav-premium { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
                .toggle-card-btn {
                    background: white; border-radius: 24px; padding: 20px;
                    border: 1px solid #edf2f7; cursor: pointer; transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative; overflow: hidden; display: flex; align-items: center;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.03), 0 1px 5px rgba(0,0,0,0.02);
                }
                .toggle-card-btn:hover { transform: translateY(-5px); box-shadow: 0 20px 25px -5px rgba(0,0,0,0.05); }
                .card-accent-dot { position: absolute; top: 12px; left: 12px; width: 8px; height: 8px; border-radius: 50%; background: #e2e8f0; transition: all 0.3s; }
                
                .btn-content { display: flex; align-items: center; gap: 18px; width: 100%; direction: rtl; }
                .icon-wrapper {
                    width: 54px; height: 54px; border-radius: 18px; background: #f8fafc;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 1.4rem; color: #94a3b8; transition: all 0.4s;
                }
                .text-wrapper { display: flex; flex-direction: column; text-align: right; }
                .label-top { font-size: 1rem; font-weight: 900; color: #1e293b; }
                .status-inf { font-size: 0.75rem; font-weight: 700; color: #94a3b8; }

                /* Active States */
                .toggle-card-btn.active-delivery { background: #fff1f2; border-color: #f43f5e; transform: translateY(-5px); box-shadow: 0 10px 15px -3px rgba(244, 63, 94, 0.1); }
                .toggle-card-btn.active-delivery .icon-wrapper { background: #f43f5e; color: white; }
                .toggle-card-btn.active-delivery .card-accent-dot { background: #f43f5e; }

                .toggle-card-btn.active-payments { background: #ecfdf5; border-color: #10b981; transform: translateY(-5px); box-shadow: 0 10px 15px -3px rgba(16, 185, 129, 0.1); }
                .toggle-card-btn.active-payments .icon-wrapper { background: #10b981; color: white; }
                .toggle-card-btn.active-payments .card-accent-dot { background: #10b981; }

                .toggle-card-btn.active-history { background: #f5f3ff; border-color: #6366f1; transform: translateY(-5px); box-shadow: 0 10px 15px -3px rgba(99, 102, 241, 0.1); }
                .toggle-card-btn.active-history .icon-wrapper { background: #6366f1; color: white; }
                .toggle-card-btn.active-history .card-accent-dot { background: #6366f1; }

                .bg-gradient-pink { background: linear-gradient(90deg, #ec4899, #f472b6); }
                .text-pink { color: #ec4899 !important; }
                .shadow-premium-lg { box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.08) !important; }

                /* Mobile Optimization */
                @media (max-width: 768px) {
                    .management-header-modern {
                        padding: 1.5rem 1rem;
                        flex-direction: column;
                        align-items: stretch;
                        gap: 1.5rem;
                        text-align: center;
                    }
                    .header-main-info {
                        flex-direction: column;
                        align-items: center;
                        gap: 12px;
                    }
                    .header-text-info .d-flex {
                        flex-direction: column;
                        align-items: center;
                        gap: 8px !important;
                    }
                    .header-title-premium { font-size: 1.3rem; }
                    
                    .back-btn-modern-sq {
                        margin-bottom: 5px;
                    }

                    .header-actions-group {
                        width: 100%;
                    }
                    .actions-wrapper-premium {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 12px;
                        background: #f1f5f9;
                        padding: 12px;
                        border-radius: 20px;
                        justify-content: center;
                    }
                    .actions-wrapper-premium > * {
                        flex: 1 1 calc(50% - 6px);
                        min-width: 0;
                    }
                    .btn-premium-print, .dropdown-joker-container, .shipping-combo-premium { 
                        flex: 1 1 100% !important; 
                    }
                    .actions-wrapper-premium .btn, .actions-wrapper-premium button, .actions-wrapper-premium .btn-premium-joker {
                        width: 100%;
                        margin: 0 !important;
                        padding: 0.85rem 0.5rem;
                        font-size: 0.85rem;
                        justify-content: center;
                        display: flex;
                        align-items: center;
                    }

                    /* Stepper: Shrunk to fit all in one row without scroll */
                    .modern-stepper-premium {
                        display: flex;
                        flex-wrap: nowrap;
                        justify-content: space-between;
                        gap: 2px;
                        padding: 10px 5px;
                        overflow: hidden;
                    }
                    .stepper-step-new {
                        flex: 1;
                        width: auto;
                        min-width: 0;
                    }
                    .step-icon-container { width: 32px; height: 32px; margin-bottom: 6px; }
                    .step-icon-bg { width: 100%; height: 100%; font-size: 0.8rem; border-radius: 8px; }
                    .step-title { font-size: 8px; font-weight: 800; margin-top: 4px; white-space: nowrap; letter-spacing: -0.5px; }
                    .step-time-at { font-size: 7px; display: none; } /* Hide time on super-small mobile to save space */
                    
                    .step-connector-new { 
                        position: absolute;
                        top: 16px;
                        right: 50%;
                        width: 100%;
                        height: 1px;
                        z-index: -1;
                    }
                    .duration-tag { display: none; } /* Hide duration to prevent overlap */
                    
                    .active-pulse { top: -2px; left: -2px; right: -2px; bottom: -2px; border-radius: 10px; }

                    .toggle-nav-premium { grid-template-columns: 1fr; gap: 12px; }
                    .toggle-card-btn { padding: 15px; border-radius: 18px; }
                    
                    /* Table: Auto-scroll on mobile */
                    .table-modern thead th:not(:first-child):not(:last-child) { display: table-cell !important; }
                    .table-modern tbody td:not(:first-child):not(:last-child) { display: table-cell !important; }
                    .table-modern { min-width: 800px !important; }
                    .table-modern thead th { font-size: 0.75rem !important; padding: 10px 5px !important; }
                    .table-modern tbody td { padding: 10px 5px !important; }
                    .table-responsive { overflow-x: auto !important; }
                    
                    .col-print-6 { width: 100% !important; }

                    /* History Entry Mobile Optimization */
                    .entry-content-premium .d-flex {
                        flex-direction: column;
                        gap: 10px;
                    }
                    .entry-content-premium .d-flex .d-flex {
                        flex-wrap: wrap;
                        flex-direction: row;
                    }
                    .entry-duration-tag {
                        align-self: flex-start;
                        margin-top: 4px;
                    }

                    /* Shipping Combo Mobile: Select bigger than button */
                    .shipping-combo-premium {
                        flex-direction: row !important;
                        gap: 5px !important;
                        padding: 2px !important;
                    }
                    .shipping-combo-premium .select-wrapper-modern {
                        flex: 2.5 !important;
                    }
                    .shipping-combo-premium .btn-premium-dark {
                        flex: 1 !important;
                        min-width: 70px !important;
                        padding: 0.5rem !important;
                    }
                    .select-modern-mini {
                    padding-right: 2rem !important;
                    }
                }
            `}</style>

            {/* Highly Professional, Print-Ready Enterprise Tax Invoice */}
            <div className="print-invoice-wrapper d-none d-print-block container-fluid invoice-body" dir="rtl">

                {/* 1. Header Section */}
                <div className="invoice-header-grid">
                    <div className="brand-section">
                        <h1 className="brand-name">المتجر الرسمي</h1>
                        <p className="brand-sub">سجل تجاري: 123456789 | الرقم الضريبي: 987654321</p>
                        <div className="company-logo-placeholder">STORE LOGO HERE</div>
                    </div>
                    <div className="invoice-title-section">
                        <h2 className="tax-invoice-label">Tax Invoice / فاتورة ضريبية</h2>
                        <div className="invoice-meta-item">
                            <span className="summary-label">رقم الفاتورة:</span>
                            <b>INV-{order.invoiceNumber || '---'}</b>
                        </div>
                        <div className="invoice-meta-item">
                            <span className="summary-label">تاريخ الإصدار:</span>
                            <b>{order.createdAt ? new Date(order.createdAt).toLocaleDateString('ar-EG', { day: '2-digit', month: 'long', year: 'numeric' }) : '---'}</b>
                        </div>
                    </div>
                </div>

                {/* 2. Professional Info Cards Area */}
                <div className="print-info-grid">
                    <div className="print-card-professional">
                        <div className="print-card-title">
                            <i className="fa fa-user-circle"></i> بيانات العميل والتوصيل
                        </div>
                        <div className="print-card-content">
                            <p><b>اسم العميل:</b> {order.customerName}</p>
                            <p><b>رقم الجوال:</b> <span dir="ltr">{order.customerPhone}</span></p>
                            <p><b>العنوان الكامل:</b> {order.addressLine}, {order.addressCity}, {order.addressRegion}</p>
                        </div>
                    </div>
                    <div className="print-card-professional">
                        <div className="print-card-title">
                            <i className="fa fa-receipt"></i> تفاصيل الطلب والدفع
                        </div>
                        <div className="print-card-content">
                            <p><b>معرف الطلب:</b> #ORD-{order.orderId}</p>
                            <p><b>وقت الطلب:</b> {order.createdAt ? new Date(order.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '---'}</p>
                            <p>
                                <b>طريقة الدفع:</b> {order.paymentMethodName || 'كاش'}
                                <i className={`fa ${getPaymentMethodIcon(order.paymentMethodName)}`} style={{ fontSize: '10px', marginRight: '6px' }}></i>
                            </p>
                            <p><b>حالة الطلب:</b> {getOrderStatusLabel(order.status)}</p>
                        </div>
                    </div>
                </div>

                {/* 3. Products Table Section */}
                <table className="table-invoice-pro">
                    <thead>
                        <tr>
                            <th style={{ width: '30%' }}>المنتج</th>
                            <th style={{ width: '12%' }}>السعر الأصلي</th>
                            <th style={{ width: '12%' }}>خصم المنتج</th>
                            <th style={{ width: '10%' }}>الضريبة</th>
                            <th style={{ width: '13%' }}>السعر الصافي</th>
                            <th style={{ width: '8%' }}>الكمية</th>
                            <th style={{ width: '15%' }}>الإجمالي</th>
                        </tr>
                    </thead>
                    <tbody>
                        {order.items.map((item, i) => (
                            <tr key={i} className={i % 2 === 1 ? 'alternate-row' : ''}>
                                <td>
                                    <div className="product-cell">
                                        <img
                                            src={item.imageUrl ? `${BASE_URL}${item.imageUrl}` : "https://via.placeholder.com/50"}
                                            className="print-items-icon"
                                            alt="p"
                                        />
                                        <div className="text-end">
                                            <div style={{ fontWeight: 800, fontSize: '11px', color: '#111827' }}>{item.productName}</div>
                                            <div style={{ fontSize: '10px', color: '#6b7280' }}>الخيار: {item.variantColor || 'قياسي'}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>{(item.unitPrice || 0).toLocaleString()} ج.م</td>
                                <td className="invoice-text-danger">{(item.productDiscountAmount || 0).toLocaleString()} -</td>
                                <td style={{ color: '#111827' }}>{(item.taxAmount || 0).toLocaleString()} +</td>
                                <td style={{ fontWeight: 700 }}>{(item.finalPricePerUnit || 0).toLocaleString()} ج.م</td>
                                <td style={{ fontWeight: 700 }}>{item.quantity}</td>
                                <td style={{ fontWeight: 800, color: '#111827' }}>{((item.finalPricePerUnit || 0) * item.quantity).toLocaleString()} ج.م</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* 4. Summarized Financial Summary Box */}
                <div className="summary-flex-container">
                    <div className="invoice-summary-box">
                        <div className="invoice-summary-row">
                            <span className="summary-label">إجمالي المنتجات (صافي):</span>
                            <span>{order.items.reduce((sum, i) => sum + ((i.finalPricePerUnit || 0) * i.quantity), 0).toLocaleString()} ج.م</span>
                        </div>
                        <div className="invoice-summary-row invoice-text-danger">
                            <span className="summary-label">خصم الكوبون الإضافي:</span>
                            <span>{(order.orderCouponDiscount || 0).toLocaleString()} - ج.م</span>
                        </div>
                        <div className="invoice-summary-row grand-total">
                            <span className="grand-total-label">إجمالي الفاتورة:</span>
                            <span className="grand-total-value">{(order.totalAmount || 0).toLocaleString()} ج.م</span>
                        </div>
                    </div>
                </div>

                {/* 5. Footer & Legal Section */}
                <div className="invoice-footer-section">
                    <h3 className="thank-you-text">شكراً لتسوقكم معنا</h3>
                    <p className="support-text">في حال وجود أي استفسار يرجى التواصل مع خدمة العملاء.</p>

                    <div className="print-terms-box">
                        <b style={{ color: '#111827', display: 'block', marginBottom: '5px' }}>الأحكام والشروط و سياسة الاستبدال:</b>
                        - تسري هذه الفاتورة كضمان رسمي للمنتجات المذكورة أعلاه طبقاً لسياسة الشركة المصنعة.<br />
                        - يحق للعميل طلب الاستبدال أو الاسترجاع خلال 14 يوماً من تاريخ استلام الطلب بشرط وجود التغليف الأصلي وسلامة المنتج.<br />
                        - المنتجات ذات الاستخدام الشخصي أو التي تم العبث بها لا يشملها ضمان الاستبدال.<br />
                        - يرجى الاحتفاظ بهذه الفاتورة لتقديمها عند طلب خدمات الصيانة أو الاستبدال.
                    </div>

                    <p style={{ fontSize: '8px', color: '#9ca3af', marginTop: '40px', opacity: 0.7 }}>
                        تم إصدار هذه الفاتورة إلكترونياً ولا تحتاج إلى توقيع أو ختم رسمي. {new Date().toLocaleString('ar-EG')}
                    </p>
                </div>
            </div>
        </div>
    );
}
