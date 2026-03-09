import { useState, useEffect } from "react";
import * as OrderApi from "../api/OrderApi";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from 'lucide-react';
import ChipLoader from "../components/ChipLoader";


// ============================================
// Enums & Interfaces (Matching C# Models)
// ============================================
// باستخدام الكائنات بدلاً من الـ enum لتفادي مشاكل "erasableSyntaxOnly" في بعض بيئات الـ TypeScript
export const OrderStatus = {
  Pending: 1,
  Confirmed: 2,
  Preparing: 3,
  ReadyForShipping: 4,
  Shipped: 5,
  OutForDelivery: 6,
  Delivered: 7,
  CancelledByCustomer: 8,
  CancelledByAdmin: 9,
  DeliveryFailed: 10
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

export const PaymentStatus = {
  Unpaid: 0,
  Paid: 1,
  Failed: 2,
  Refunded: 3
} as const;

export type PaymentStatus = typeof PaymentStatus[keyof typeof PaymentStatus];

export interface VmOrderTable {
  id: number;
  invoiceNumber: string;
  customerName: string;
  customerPhone?: string;
  createdAt?: string;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
}

// ============================================
// Helpers
// ============================================
const getStatusBadge = (status: OrderStatus) => {
  switch (status) {
    case OrderStatus.Pending:
      return <span className="badge badge-sm bg-gradient-warning"><i className="fas fa-clock me-1"></i> قيد الانتظار</span>;
    case OrderStatus.Confirmed:
      return <span className="badge badge-sm bg-gradient-info"><i className="fas fa-check me-1"></i> تم التأكيد</span>;
    case OrderStatus.Preparing:
      return <span className="badge badge-sm bg-gradient-warning" style={{ background: 'linear-gradient(310deg, #f53939, #fbcf33)' }}><i className="fas fa-box me-1"></i> جاري التجهيز</span>;
    case OrderStatus.ReadyForShipping:
      return <span className="badge badge-sm bg-gradient-primary" style={{ background: 'linear-gradient(310deg, #7928ca, #ff0080)' }}><i className="fas fa-pallet me-1"></i> جاهز للشحن</span>;
    case OrderStatus.Shipped:
      return <span className="badge badge-sm bg-secondary"><i className="fas fa-truck-loading me-1"></i> تم الشحن</span>;
    case OrderStatus.OutForDelivery:
      return <span className="badge badge-sm bg-gradient-primary"><i className="fas fa-shipping-fast me-1"></i> خرج للتوصيل</span>;
    case OrderStatus.Delivered:
      return <span className="badge badge-sm bg-gradient-success"><i className="fas fa-check-circle me-1"></i> تم التسليم</span>;
    case OrderStatus.CancelledByCustomer:
      return <span className="badge badge-sm bg-gradient-danger"><i className="fas fa-user-slash me-1"></i> ملغي (عميل)</span>;
    case OrderStatus.CancelledByAdmin:
      return <span className="badge badge-sm bg-gradient-danger"><i className="fas fa-ban me-1"></i> ملغي (إدارة)</span>;
    case OrderStatus.DeliveryFailed:
      return <span className="badge badge-sm bg-danger" style={{ backgroundColor: '#800000' }}><i className="fas fa-exclamation-triangle me-1"></i> فشل التوصيل</span>;
    default:
      return <span className="badge badge-sm bg-gradient-secondary">غير معروف</span>;
  }
};

const getPaymentBadge = (status: PaymentStatus) => {
  switch (status) {
    case PaymentStatus.Unpaid: return <span className="text-danger text-xs font-weight-bold"><i className="fa fa-clock me-1"></i> لم يدفع</span>;
    case PaymentStatus.Paid: return <span className="text-success text-xs font-weight-bold"><i className="fa fa-check-circle me-1"></i> مدفوع</span>;
    case PaymentStatus.Failed: return <span className="text-warning text-xs font-weight-bold"><i className="fa fa-exclamation-circle me-1"></i> فشل</span>;
    case PaymentStatus.Refunded: return <span className="text-info text-xs font-weight-bold"><i className="fa fa-undo me-1"></i> مسترد</span>;
    default: return <span className="text-secondary text-xs">---</span>;
  }
};

// ============================================
// Main Page Component
// ============================================

export default function OrdersPage() {
  const [orders, setOrders] = useState<VmOrderTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Initialize from URL
  useEffect(() => {
    const statusParam = searchParams.get('status');
    if (statusParam) {
      const parsedStatus = parseInt(statusParam);
      if (!isNaN(parsedStatus)) {
        setStatusFilter(parsedStatus as OrderStatus);
      }
    }
    const fromParam = searchParams.get('fromDate');
    const toParam = searchParams.get('toDate');
    if (fromParam) setFromDate(fromParam);
    if (toParam) setToDate(toParam);
  }, [searchParams]);



  const getFilteredStatusOptions = () => [
    { value: OrderStatus.Pending, label: "قيد الانتظار" },
    { value: OrderStatus.Confirmed, label: "تم التأكيد" },
    { value: OrderStatus.Preparing, label: "جاري التجهيز" },
    { value: OrderStatus.ReadyForShipping, label: "جاهز للشحن" },
    { value: OrderStatus.Shipped, label: "تم الشحن" },
    { value: OrderStatus.OutForDelivery, label: "خرج للتوصيل" },
    { value: OrderStatus.Delivered, label: "تم التسليم" },
    { value: OrderStatus.CancelledByAdmin, label: "ملغي (إدارة)" },
    { value: OrderStatus.CancelledByCustomer, label: "ملغي (عميل)" },
    { value: OrderStatus.DeliveryFailed, label: "فشل التوصيل" },
  ];

  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();
  }, [statusFilter, searchQuery, fromDate, toDate, currentPage, pageSize]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {

      // [HttpGet] with no sub-route → endpoint is /Orders
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      if (statusFilter !== "all") params.append("status", statusFilter.toString());
      if (fromDate) params.append("fromDate", fromDate);
      if (toDate) params.append("toDate", toDate);
      params.append("pageNumber", currentPage.toString());
      params.append("pageSize", pageSize.toString());

      const data = await OrderApi.getOrders(params);
      // Backend returns PagedResult<VmOrderTable>: { data: [], totalCount: 0, pageNumber: 1, pageSize: 10 }
      setOrders(data.data || []);
      setTotalItems(data.totalCount || 0);
      setTotalPages(Math.ceil((data.totalCount || 0) / pageSize));
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setFromDate("");
    setToDate("");
    setCurrentPage(1);
  };

  return (
    <div className="container-fluid py-4">
      <div className="col-12 d-flex align-items-center justify-content-between mb-4">
        <div>
          <h5 className="mb-0 font-weight-bolder text-dark">كافة الطلبات</h5>
          <p className="text-xs text-secondary mb-0">إدارة ومتابعة كافة الطلبات المسجلة في النظام</p>
        </div>
        <button
          className="custom-back-btn"
          onClick={() => navigate("/orders-hub")}
          title="العودة"
        >
          <ArrowLeft size={18} />
          <span className="font-weight-bold text-sm">العودة</span>
        </button>
      </div>
      <div className="row">
        <div className="col-12">
          <div className="card shadow-sm border-radius-lg">

            {/* Header */}
            <div className="card-header p-4 bg-gradient-primary d-flex justify-content-between align-items-center flex-wrap" style={{ borderRadius: '15px 15px 0 0' }}>
              <div className="d-flex align-items-center gap-3">
                <div className="bg-white p-2 rounded-3 shadow-info">
                  <i className="fa fa-shopping-basket text-primary fa-lg"></i>
                </div>
                <div>
                  <h4 className="mb-0 text-white font-weight-bolder">إدارة الطلبات</h4>
                  <p className="text-white opacity-8 text-xs mb-0">متابعة طلبات العملاء وحالات التوصيل والدفع</p>
                </div>
              </div>
              <div className="bg-white p-2 px-3 rounded-pill d-flex align-items-center gap-2 shadow-sm">
                <span className="text-xs text-secondary font-weight-bold">إجمالي الطلبات:</span>
                <span className="text-sm font-weight-bolder text-primary">{totalItems}</span>
              </div>
            </div>

            {/* Active Filters Display */}
            {(searchQuery || statusFilter !== "all" || fromDate || toDate) && (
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

                {statusFilter !== "all" && (
                  <div className="filter-chip" style={{
                    background: statusFilter === OrderStatus.Delivered ? '#ecfdf5' : statusFilter >= 8 ? '#fff1f2' : '#f5f3ff',
                    color: statusFilter === OrderStatus.Delivered ? '#047857' : statusFilter >= 8 ? '#be123c' : '#6d28d9',
                    borderColor: statusFilter === OrderStatus.Delivered ? '#d1fae5' : statusFilter >= 8 ? '#ffe4e6' : '#ede9fe'
                  }}>
                    <span>الحالة: {getFilteredStatusOptions().find(o => o.value === statusFilter)?.label || statusFilter}</span>
                    <i className="fa fa-times-circle filter-chip-remove" style={{
                      color: statusFilter === OrderStatus.Delivered ? '#6ee7b7' : statusFilter >= 8 ? '#fda4af' : '#c4b5fd'
                    }} onClick={() => setStatusFilter("all")}></i>
                  </div>
                )}

                {fromDate && (
                  <div className="filter-chip" style={{ background: '#fef3c7', color: '#92400e', borderColor: '#fde68a' }}>
                    <span>من: {fromDate}</span>
                    <i className="fa fa-times-circle filter-chip-remove" onClick={() => setFromDate("")}></i>
                  </div>
                )}

                {toDate && (
                  <div className="filter-chip" style={{ background: '#fef3c7', color: '#92400e', borderColor: '#fde68a' }}>
                    <span>إلى: {toDate}</span>
                    <i className="fa fa-times-circle filter-chip-remove" onClick={() => setToDate("")}></i>
                  </div>
                )}

                <button className="btn btn-link text-danger text-xxs mb-0 p-0 ms-auto font-weight-bold text-decoration-none" onClick={resetFilters}>
                  إعادة تعيين الكل
                </button>
              </div>
            )}

            {/* Filters Section */}
            <div className="card-body p-4 border-bottom bg-light-soft">
              <div className="row g-3 align-items-center">
                {/* Search Bar */}
                <div className="col-lg-3 col-12">
                  <div className="input-group input-group-outline bg-white border rounded-3 shadow-sm">
                    <input
                      type="text"
                      className="form-control border-0 px-3 py-2"
                      placeholder="ابحث برقم الطلب، اسم العميل..."
                      value={searchQuery}
                      onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                      style={{ height: '46px' }}
                    />
                  </div>
                </div>

                {/* From Date */}
                <div className="col-lg-2 col-6">
                  <div className="d-flex flex-column bg-white border rounded-3 shadow-sm px-2 py-1" style={{ height: '46px' }}>
                    <label className="text-xxs font-weight-bold mb-0 opacity-7" style={{ fontSize: '10px', color: '#7b809a' }}>من تاريخ</label>
                    <input
                      type="date"
                      className="form-control border-0 p-0"
                      value={fromDate}
                      onChange={(e) => { setFromDate(e.target.value); setCurrentPage(1); }}
                      style={{ height: '22px', fontSize: '13px', backgroundColor: 'transparent', boxShadow: 'none' }}
                    />
                  </div>
                </div>

                {/* To Date */}
                <div className="col-lg-2 col-6">
                  <div className="d-flex flex-column bg-white border rounded-3 shadow-sm px-2 py-1" style={{ height: '46px' }}>
                    <label className="text-xxs font-weight-bold mb-0 opacity-7" style={{ fontSize: '10px', color: '#7b809a' }}>إلى تاريخ</label>
                    <input
                      type="date"
                      className="form-control border-0 p-0"
                      value={toDate}
                      onChange={(e) => { setToDate(e.target.value); setCurrentPage(1); }}
                      style={{ height: '22px', fontSize: '13px', backgroundColor: 'transparent', boxShadow: 'none' }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="col-lg-2 col-6">
                  <button className="btn bg-gradient-dark w-100 mb-0 d-flex align-items-center justify-content-center gap-2 shadow-sm rounded-3 px-1" style={{ height: '46px' }} onClick={fetchOrders}>
                    <i className="fa fa-sync-alt rotate-icon text-sm"></i>
                    <span className="font-weight-bold">تحديث</span>
                  </button>
                </div>

                <div className="col-lg-2 col-6">
                  <button className="btn btn-outline-secondary w-100 mb-0 d-flex align-items-center justify-content-center gap-2 rounded-3 px-1" style={{ height: '46px', borderStyle: 'dashed' }} onClick={resetFilters}>
                    <i className="fa fa-trash-alt text-sm"></i>
                    <span className="font-weight-bold">تفريغ</span>
                  </button>
                </div>

                {/* Rows Per Page */}
                <div className="col-lg-1 col-12">
                  <div className="d-flex flex-column align-items-center justify-content-center h-100">
                    <div className="border rounded-3 bg-white px-2 py-1  d-flex align-items-center" style={{ width: '100%', borderColor: '#e2e8f0', height: '46px' }}>
                      <select
                        className="border-0 bg-transparent p-0 text-center font-weight-bold w-100"
                        style={{ fontSize: '13px', cursor: 'pointer', boxShadow: 'none', appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none', outline: 'none' }}
                        value={pageSize}
                        onChange={(e) => {
                          setPageSize(Number(e.target.value));
                          setCurrentPage(1);
                        }}
                      >
                        <option value={5}>5 صف</option>
                        <option value={10}>10 صف</option>
                        <option value={20}>20 صف</option>
                        <option value={50}>50 صف</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Status Tabs Row - Centered Alignment */}
                <div className="col-lg-12">
                  <div className="p-3 bg-white border border-radius-lg shadow-soft mt-2 text-center">
                    <p className="text-xxs text-secondary font-weight-black mb-3 text-uppercase opacity-7">تصفية حسب حالة الطلب</p>
                    <div className="d-flex align-items-center justify-content-center gap-2 flex-wrap" style={{ direction: 'rtl' }}>
                      <button
                        className={`btn btn-sm mb-0 px-4 rounded-pill transition-all border ${statusFilter === "all" ? 'bg-gradient-primary text-white border-0 shadow-primary scale-105' : 'bg-transparent text-dark'}`}
                        style={{ height: '36px', minWidth: '100px', fontWeight: 'bold', fontSize: '12px' }}
                        onClick={() => { setStatusFilter("all"); setCurrentPage(1); }}
                      >
                        جميع الطلبات
                      </button>
                      {getFilteredStatusOptions().map(opt => (
                        <button
                          key={opt.value}
                          className={`btn btn-sm mb-0 px-4 rounded-pill transition-all border ${statusFilter === opt.value ? 'bg-gradient-primary text-white border-0 shadow-primary scale-105' : 'bg-transparent text-dark'}`}
                          style={{ height: '36px', minWidth: '100px', fontWeight: 'bold', fontSize: '12px' }}
                          onClick={() => { setStatusFilter(opt.value as OrderStatus); setCurrentPage(1); }}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Orders Table */}
            <div className="card-body px-0 pt-0 pb-2">
              <div className="table-responsive p-0">
                {loading ? (
                  <ChipLoader visible={loading} pageName="الطلبات" />
                ) : error ? (
                  <div className="text-center py-5">
                    <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
                    <h6 className="text-secondary">{error}</h6>
                    <button className="btn btn-primary btn-sm mt-3" onClick={fetchOrders}>حاول مرة أخرى</button>
                  </div>
                ) : (
                  <table className="table align-items-center mb-0">
                    <thead>
                      <tr>
                        <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-4">بيانات الطلب</th>
                        <th className="text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 ps-2">العميل</th>
                        <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">رقم الموبايل</th>
                        <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">المبلغ</th>
                        <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">حالة الدفع</th>
                        <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7">حالة الطلب</th>
                        <th className="text-center text-uppercase text-secondary text-xxs font-weight-bolder opacity-7 pe-4">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.length > 0 ? (
                        orders.map((order) => (
                          <tr key={order.id} className="table-row-hover transition-all">
                            <td className="ps-4">
                              <div className="d-flex flex-column">
                                <span className="mb-0 text-sm font-weight-bold text-dark">#{order.invoiceNumber}</span>
                                <span className="text-xxs text-secondary">
                                  <i className="far fa-calendar-alt me-1"></i>
                                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString('ar-EG') : '---'}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className="d-flex flex-column">
                                <h6 className="mb-0 text-xs font-weight-bold text-dark">{order.customerName}</h6>
                              </div>
                            </td>
                            <td className="align-middle text-center">
                              <span className="text-secondary text-xs font-weight-bold">
                                {order.customerPhone || (order as any).phoneNumber || (order as any).customerPhoneNumber || '---'}
                              </span>
                            </td>
                            <td className="align-middle text-center">
                              <span className="text-sm font-weight-bolder text-dark">
                                {order.totalAmount?.toLocaleString() || 0} ج.م
                              </span>
                            </td>
                            <td className="align-middle text-center">
                              {getPaymentBadge(order.paymentStatus)}
                            </td>
                            <td className="align-middle text-center">
                              {getStatusBadge(order.status)}
                            </td>
                            <td className="align-middle text-center pe-4">
                              <button
                                className="btn btn-icon-only btn-rounded btn-outline-info mb-0 d-inline-flex align-items-center justify-content-center"
                                title="عرض التفاصيل"
                                onClick={() => navigate(`/orders/${order.id}`)}
                              >
                                <i className="fa fa-eye"></i>
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="text-center py-5">
                            <div className="py-5 text-center animate__animated animate__fadeIn">
                              <div className="mb-3">
                                <i className="fa fa-search fa-3x text-light opacity-6"></i>
                              </div>
                              <h5 className="text-dark font-weight-bold mb-1">لم نجد أي طلبات حالياً</h5>
                              <p className="text-secondary text-xs mb-4">جرب البحث بكلمة أخرى أو قم بتحديث الصفحة</p>
                              <button
                                className="btn btn-sm bg-gradient-primary px-4 py-2 rounded-pill shadow-sm transition-all"
                                style={{ fontSize: '12px' }}
                                onClick={fetchOrders}
                              >
                                تحديث البيانات
                                <i className="fa fa-sync-alt me-2 text-xs"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Pagination controls */}
            {!loading && totalPages > 1 && (
              <div className="card-footer px-4 py-3 border-top bg-light-soft d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div className="text-sm text-secondary font-weight-bold">
                  عرض الصفحة {currentPage} من {totalPages} (إجمالي {totalItems} طلب)
                </div>
                <nav>
                  <ul className="pagination pagination-primary mb-0 gap-1">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button className="page-link rounded-circle border-0 shadow-none" onClick={() => handlePageChange(currentPage - 1)} aria-label="Previous">
                        <i className="fa fa-angle-right"></i>
                      </button>
                    </li>
                    {[...Array(totalPages)].map((_, i) => {
                      // Logic to show limited page numbers (around current)
                      const pageNum = i + 1;
                      if (totalPages > 7) {
                        if (pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)) {
                          return (
                            <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                              <button className="page-link rounded-circle border-0 shadow-sm" onClick={() => handlePageChange(pageNum)}>
                                {pageNum}
                              </button>
                            </li>
                          );
                        } else if (pageNum === currentPage - 3 || pageNum === currentPage + 3) {
                          return <li key={pageNum} className="page-item disabled"><span className="page-link border-0">...</span></li>;
                        }
                        return null;
                      }
                      return (
                        <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                          <button className="page-link rounded-circle border-0 shadow-sm" onClick={() => handlePageChange(pageNum)}>
                            {pageNum}
                          </button>
                        </li>
                      );
                    })}
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button className="page-link rounded-circle border-0 shadow-none" onClick={() => handlePageChange(currentPage + 1)} aria-label="Next">
                        <i className="fa fa-angle-left"></i>
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
                .table-row-hover:hover { background-color: #f8f9fa !important; }
                .transition-all { transition: all 0.2s ease-in-out; }
                .bg-light-soft { background-color: #fbfbfb; }
                .badge-sm { text-transform: none; font-weight: 600; padding: 0.5em 0.8em; border-radius: 50px; }
                .shadow-primary { box-shadow: 0 4px 10px 0 rgba(203, 12, 159, 0.4); }
                .shadow-soft { box-shadow: inset 0 1px 2px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.02); }
                .btn-rounded { width: 34px; height: 34px; border-radius: 50% !important; }
                .rotate-icon:hover { transform: rotate(180deg); transition: transform 0.4s; }
                .scale-105 { transform: scale(1.05); }
                .cursor-pointer { cursor: pointer; }

                /* Filter Chips Styling */
                .filter-chip {
                    padding: 0.4rem 1rem;
                    background: #fff;
                    border: 1px solid #e9ecef;
                    border-radius: 50px;
                    font-size: 0.75rem;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                    color: #344767;
                    font-weight: 600;
                    margin-bottom: 5px;
                }
                .filter-chip-remove {
                    cursor: pointer;
                    color: #adb5bd !important;
                    transition: all 0.2s;
                    font-size: 14px;
                }
                .filter-chip-remove:hover {
                    color: #f53939 !important;
                }
                
                .custom-scrollbar::-webkit-scrollbar { height: 4px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #e9ecef; border-radius: 10px; }

                /* Premium Filters Styling */
                .filter-input-wrapper {
                    position: relative;
                    display: flex;
                    align-items: center;
                }
                .filter-icon-left {
                    position: absolute;
                    right: 15px;
                    z-index: 1;
                    color: #adb5bd;
                }
                .premium-filter-input {
                    height: 48px;
                    border-radius: 12px;
                    border: 1px solid #e2e8f0 !important;
                    padding-right: 45px !important;
                    font-size: 0.95rem;
                    font-weight: 600;
                    transition: all 0.2s;
                    box-shadow: none !important;
                    color: #344767;
                }
                .premium-filter-input:focus {
                    border-color: #344767 !important;
                    background-color: #fff;
                }
                .date-input-container {
                    display: flex;
                    flex-direction: column;
                    background: white;
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    padding: 4px 15px;
                    height: 48px;
                    transition: all 0.2s;
                }
                .date-input-container:focus-within {
                    border-color: #344767;
                }
                .date-label {
                    font-size: 0.65rem;
                    font-weight: 800;
                    color: #adb5bd;
                    margin-bottom: -2px;
                    text-transform: uppercase;
                }
                .date-input-wrapper {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                }
                .date-inner-input {
                    border: none;
                    background: transparent;
                    font-size: 0.9rem;
                    font-weight: 700;
                    color: #344767;
                    width: 100%;
                    outline: none;
                    padding: 0;
                    cursor: pointer;
                }
                .date-clear-icon {
                    cursor: pointer;
                    color: #ced4da;
                    transition: color 0.2s;
                }
                .date-clear-icon:hover {
                    color: #f53939;
                }
                .status-tabs-container {
                    padding: 6px;
                    white-space: nowrap;
                    background: #f8fafc;
                }
                .status-tab-btn {
                    border: none;
                    background: transparent;
                    padding: 7px 18px;
                    border-radius: 50px;
                    font-size: 0.85rem;
                    font-weight: 700;
                    color: #67748e;
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                    cursor: pointer;
                }
                .status-tab-btn:hover {
                    background: rgba(52, 71, 103, 0.05);
                    color: #344767;
                }
                .status-tab-btn.active {
                    background: #344767;
                    color: white;
                    box-shadow: 0 4px 12px rgba(52, 71, 103, 0.2);
                    transform: scale(1.02);
                }

                .custom-back-btn {
                    height: 38px;
                    padding: 0 16px;
                    background: #fff;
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
                    box-shadow: 0 2px 4px rgba(0,0,0,0.02);
                }
                .custom-back-btn:hover {
                    background: #f8fafc;
                    border-color: #cbd5e1;
                    color: #334155;
                    transform: translateX(3px);
                }
            `}</style>
    </div>
  );
}
