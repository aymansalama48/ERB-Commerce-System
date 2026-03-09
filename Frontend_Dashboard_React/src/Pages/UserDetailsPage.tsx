import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import * as UserApi from "../api/UserApi";
import { BASE_URL } from "../api/ApiConfig";
import Swal from "sweetalert2";
import ChipLoader from "../components/ChipLoader";


// ============================================
// Interfaces
// ============================================
export interface VmUserAddress {
    addressLine: string;
    region: string;
    city: string;
    isDefault: boolean;
}

export interface VmUserOrderHistory {
    orderId: number;
    orderNumber: string;
    createdAt: string;
    totalAmount: number;
    status: string;
}

export interface VmUserOrderStats {
    totalOrders: number;
    totalSpent: number;
    cartItemsCount: number;
}

export interface VmUserReview {
    productName: string;
    rating: number;
    comment: string;
    createdAt: string;
}

export interface VmUserDetails {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string;
    isActive: boolean;
    createdAt: string;
    imageUser: string;
    roles: string[];
    addresses: VmUserAddress[];
    orderStats: VmUserOrderStats;
    lastOrders: VmUserOrderHistory[];
    reviews: VmUserReview[];
}

export default function UserDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState<VmUserDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"profile" | "orders" | "addresses" | "reviews">("profile");
    const [isRolesModalOpen, setIsRolesModalOpen] = useState(false);
    const [allRoles, setAllRoles] = useState<string[]>([]);
    const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
    const [updatingRoles, setUpdatingRoles] = useState(false);

    useEffect(() => {
        if (id) fetchUserDetails();
    }, [id]);

    const fetchUserDetails = async () => {
        setLoading(true);
        try {
            const data = await UserApi.getUserDetails(id!);
            setUser(data);
        } catch (err: any) {
            console.error("Error fetching user details:", err);
            Swal.fire({
                icon: 'error',
                title: 'خطأ',
                text: err.response?.data?.message || 'فشل تحميل بيانات المستخدم'
            });
            navigate('/settings/users-list');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async () => {
        if (!user) return;
        try {
            const res = await UserApi.toggleUserStatus(user.id);
            if (res) {
                // If the response from UserApi.toggleUserStatus contains the status and message
                // Based on UserApi.ts, it returns response.data
                setUser({ ...user, isActive: res.status });
                Swal.fire({
                    icon: 'success',
                    title: res.message || 'تم تحديث الحالة',
                    timer: 1500,
                    showConfirmButton: false
                });
            }
        } catch (err: any) {
            const errorMsg = typeof err.response?.data === 'string'
                ? err.response.data
                : err.response?.data?.message || "حدث خطأ أثناء تحديث الحالة";
            Swal.fire("خطأ", errorMsg, "error");
        }
    };

    const fetchAllRoles = async () => {
        try {
            const data = await UserApi.getRoles();
            setAllRoles(data);
            setSelectedRoles(user?.roles || []);
        } catch (err) {
            console.error("Error fetching roles:", err);
        }
    };

    const handleUpdateRoles = async () => {
        if (!user) return;
        setUpdatingRoles(true);
        try {
            const res = await UserApi.updateUserRoles({
                userId: user.id,
                roles: selectedRoles
            });
            if (res.status === 200) {
                Swal.fire({
                    icon: 'success',
                    title: 'تم التحديث',
                    text: 'تم تحديث صلاحيات المستخدم بنجاح',
                    timer: 2000,
                    showConfirmButton: false
                });
                setUser({ ...user, roles: selectedRoles });
                setIsRolesModalOpen(false);
            }
        } catch (err: any) {
            Swal.fire("خطأ", err.response?.data?.message || "فشل تحديث الصلاحيات", "error");
        } finally {
            setUpdatingRoles(false);
        }
    };

    const toggleRole = (role: string) => {
        setSelectedRoles(prev =>
            prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
        );
    };

    if (loading) {
        return (
            <div className="container-fluid py-4 min-vh-100 d-flex flex-column justify-content-center align-items-center">
                <ChipLoader visible={loading} pageName="تفاصيل المستخدم" />
            </div>
        );
    }

    if (!user) return <div className="container text-center py-5"><h4>المستخدم غير موجود</h4></div>;

    const profileImage = user.imageUser
        ? `${BASE_URL}${user.imageUser}`
        : null;

    return (
        <div className="container-fluid py-4 animate__animated animate__fadeIn">
            {/* Header / Profile Summary Card */}
            <div className="row mb-4">
                <div className="col-12">
                    <div className="card shadow-sm border-radius-lg overflow-hidden border-0">
                        {/* Banner Background */}
                        <div className="bg-gradient-primary" style={{ height: '160px', position: 'relative' }}>
                            <div className="position-absolute top-0 end-0 p-3">
                                <button
                                    className="btn btn-link text-white mb-0 p-2"
                                    onClick={() => navigate(-1)}
                                    title="العودة للقائمة"
                                >
                                    <i className="fa fa-arrow-left fa-lg"></i>
                                </button>
                            </div>
                        </div>

                        {/* Profile Info Row */}
                        <div className="card-body pt-0 px-4">
                            <div className="row">
                                <div className="col-auto">
                                    <div className="avatar-container mt-n6 position-relative">
                                        <div
                                            className="avatar avatar-xxl bg-white border border-4 border-white shadow-lg rounded-circle d-flex align-items-center justify-content-center overflow-hidden"
                                            style={{ width: '130px', height: '130px', zIndex: 10 }}
                                        >
                                            {profileImage ? (
                                                <img
                                                    src={profileImage}
                                                    alt={user.fullName}
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).style.display = 'none';
                                                        (e.target as HTMLImageElement).parentElement!.innerHTML = `<span class="text-5xl text-primary font-weight-black">${user.fullName?.charAt(0) || 'U'}</span>`;
                                                    }}
                                                />
                                            ) : (
                                                <span className="text-5xl text-primary font-weight-black">{user.fullName?.charAt(0) || 'U'}</span>
                                            )}
                                        </div>
                                        {user.isActive && (
                                            <span className="position-absolute bottom-0 end-0 bg-success border border-2 border-white rounded-circle" style={{ width: '20px', height: '20px', margin: '15px' }}></span>
                                        )}
                                    </div>
                                </div>
                                <div className="col mt-3 mt-lg-0 py-3">
                                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                                        <div>
                                            <h3 className="mb-1 font-weight-black text-dark">{user.fullName}</h3>
                                            <div className="d-flex align-items-center gap-2 flex-wrap">
                                                <span className="text-sm text-secondary font-weight-bold">
                                                    <i className="far fa-envelope me-1"></i> {user.email}
                                                </span>
                                                <span className="text-secondary opacity-5">|</span>
                                                <span className="text-sm text-secondary font-weight-bold" style={{ direction: 'ltr' }}>
                                                    <i className="fa fa-phone me-1"></i> {user.phoneNumber}
                                                </span>
                                                <span className={`badge badge-sm rounded-pill ms-2 px-3 ${user.isActive ? 'bg-gradient-success' : 'bg-gradient-danger'}`}>
                                                    {user.isActive ? 'حساب نشط' : 'حساب محظور'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="d-flex gap-2">
                                            <button
                                                className={`btn ${user.isActive ? 'btn-outline-danger' : 'btn-outline-success'} btn-sm mb-0 px-4 rounded-pill shadow-none`}
                                                onClick={handleToggleStatus}
                                            >
                                                {user.isActive ? 'حظر الحساب' : 'تنشيط'}
                                                <i className={`fa ${user.isActive ? 'fa-user-slash' : 'fa-user-check'} me-2`}></i>
                                            </button>

                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Body */}
            <div className="row g-4">
                {/* Right Sidebar: Key Metrics & Quick Actions */}
                <div className="col-xl-3 col-lg-4 order-lg-2">
                    <div className="row g-4">
                        {/* Order Stats Mini Cards */}
                        <div className="col-12">
                            <div className="card shadow-sm border-radius-lg border-0 bg-gradient-dark text-white p-3">
                                <p className="text-xs text-uppercase font-weight-black opacity-7 mb-3">ملخص النشاط</p>
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <span className="text-sm font-weight-bold">إجمالي الطلبات</span>
                                    <span className="h5 mb-0 text-white font-weight-black">{user.orderStats?.totalOrders || 0}</span>
                                </div>
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <span className="text-sm font-weight-bold">المبالغ المدفوعة</span>
                                    <span className="h5 mb-0 text-white font-weight-black">{(user.orderStats?.totalSpent || 0).toLocaleString()} <small className="text-xxs">ج.م</small></span>
                                </div>
                                <div className="d-flex justify-content-between align-items-center">
                                    <span className="text-sm font-weight-bold">في السلة حالياً</span>
                                    <span className="h5 mb-0 text-white font-weight-black">{user.orderStats?.cartItemsCount || 0}</span>
                                </div>
                            </div>
                        </div>

                        {/* Roles & Permissions */}
                        <div className="col-12">
                            <div className="card shadow-sm border-radius-lg border-0 p-3 bg-white">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h6 className="font-weight-black mb-0 text-dark"><i className="fa fa-shield-alt text-primary me-2"></i> الأدوار والصلاحيات</h6>
                                    <button
                                        className="btn btn-link text-primary p-0 mb-0 font-weight-bold text-xs"
                                        onClick={() => {
                                            setIsRolesModalOpen(true);
                                            fetchAllRoles();
                                        }}
                                    >
                                        تعديل الصلاحيات
                                    </button>
                                </div>
                                <div className="d-flex flex-wrap gap-2">
                                    {user.roles?.length > 0 ? user.roles.map((role: string, idx: number) => (
                                        <span key={idx} className="badge bg-light text-primary border border-primary-soft-strong px-3 py-2 rounded-pill font-weight-bold" style={{ fontSize: '11px' }}>
                                            {role}
                                        </span>
                                    )) : <span className="text-xs text-secondary">لا توجد أدوار محددة</span>}
                                </div>
                            </div>
                        </div>

                        {/* Account Actions */}
                        <div className="col-12">
                            <div className="card shadow-sm border-radius-lg border-0 p-3 bg-white">
                                <h6 className="font-weight-black mb-3 text-dark"><i className="fa fa-bolt text-warning me-2"></i> إجراءات سريعة</h6>
                                <div className="d-grid gap-2">
                                    <a
                                        href={`mailto:${user.email}`}
                                        className="btn btn-light btn-sm text-start font-weight-bold mb-0 border-radius-md py-2"
                                    >
                                        إرسال بريد إلكتروني
                                        <i className="fa fa-envelope me-2 text-primary"></i>
                                    </a>
                                    <a
                                        href={`https://wa.me/${user.phoneNumber?.replace(/\D/g, '')}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-light btn-sm text-start font-weight-bold mb-0 border-radius-md py-2"
                                    >
                                        مراسلة عبر واتساب
                                        <i className="fab fa-whatsapp me-2 text-success"></i>
                                    </a>

                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Left Main Content: Dynamic Tabs */}
                <div className="col-xl-9 col-lg-8 order-lg-1">
                    <div className="card shadow-sm border-radius-lg border-0 h-100">
                        <div className="card-header bg-white border-bottom p-3">
                            <ul className="nav nav-pills nav-fill p-1 bg-light-soft border-radius-lg" style={{ direction: 'rtl' }}>
                                <li className="nav-item">
                                    <button className={`nav-link mb-0 px-0 py-2 border-0 w-100 rounded-lg transition-all ${activeTab === 'profile' ? 'bg-white shadow-soft text-primary font-weight-black active' : 'text-secondary font-weight-bold'}`} onClick={() => setActiveTab('profile')}>
                                        <i className="fa fa-user me-2"></i> المعلومات الأساسية
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button className={`nav-link mb-0 px-0 py-2 border-0 w-100 rounded-lg transition-all ${activeTab === 'orders' ? 'bg-white shadow-soft text-primary font-weight-black active' : 'text-secondary font-weight-bold'}`} onClick={() => setActiveTab('orders')}>
                                        <i className="fa fa-shopping-bag me-2"></i> الطلبات
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button className={`nav-link mb-0 px-0 py-2 border-0 w-100 rounded-lg transition-all ${activeTab === 'addresses' ? 'bg-white shadow-soft text-primary font-weight-black active' : 'text-secondary font-weight-bold'}`} onClick={() => setActiveTab('addresses')}>
                                        <i className="fa fa-map-pin me-2"></i> العناوين
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button className={`nav-link mb-0 px-0 py-2 border-0 w-100 rounded-lg transition-all ${activeTab === 'reviews' ? 'bg-white shadow-soft text-primary font-weight-black active' : 'text-secondary font-weight-bold'}`} onClick={() => setActiveTab('reviews')}>
                                        <i className="fa fa-star me-2"></i> التقييمات
                                    </button>
                                </li>
                            </ul>
                        </div>

                        <div className="card-body p-4">
                            {activeTab === 'profile' && (
                                <div className="animate__animated animate__fadeIn">
                                    <div className="row g-4">
                                        <div className="col-md-6">
                                            <div className="p-3 border-radius-lg bg-light-soft border border-dashed">
                                                <p className="text-xxs text-secondary text-uppercase font-weight-black mb-1">الاسم بالكامل</p>
                                                <h6 className="text-dark font-weight-bold mb-0">{user.fullName}</h6>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="p-3 border-radius-lg bg-light-soft border border-dashed">
                                                <p className="text-xxs text-secondary text-uppercase font-weight-black mb-1">البريد الإلكتروني</p>
                                                <h6 className="text-dark font-weight-bold mb-0">{user.email}</h6>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="p-3 border-radius-lg bg-light-soft border border-dashed">
                                                <p className="text-xxs text-secondary text-uppercase font-weight-black mb-1">رقم الجوال</p>
                                                <h6 className="text-dark font-weight-bold mb-0" style={{ direction: 'ltr', textAlign: 'right' }}>{user.phoneNumber || 'غير متوفر'}</h6>
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="p-3 border-radius-lg bg-light-soft border border-dashed">
                                                <p className="text-xxs text-secondary text-uppercase font-weight-black mb-1">تاريخ الانضمام</p>
                                                <h6 className="text-dark font-weight-bold mb-0">{user.createdAt}</h6>
                                            </div>
                                        </div>
                                        <div className="col-12">
                                            <div className="p-3 border-radius-lg bg-gray-100 border text-center">
                                                <p className="text-xxs text-secondary text-uppercase font-weight-black mb-1">معرف الحساب الفريد</p>
                                                <code className="text-primary font-weight-bold">{user.id}</code>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'orders' && (
                                <div className="animate__animated animate__fadeIn">
                                    <div className="table-responsive">
                                        <table className="table align-items-center mb-0">
                                            <thead>
                                                <tr>
                                                    <th className="text-secondary text-xxs font-weight-black opacity-7 text-uppercase">رقم الطلب</th>
                                                    <th className="text-secondary text-xxs font-weight-black opacity-7 text-uppercase ps-2">التاريخ</th>
                                                    <th className="text-secondary text-xxs font-weight-black opacity-7 text-uppercase text-center">الإجمالي</th>
                                                    <th className="text-secondary text-xxs font-weight-black opacity-7 text-uppercase text-center">الحالة</th>
                                                    <th className="text-secondary text-xxs font-weight-black opacity-7 text-uppercase text-center"></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {user.lastOrders?.length > 0 ? user.lastOrders.map((order: any) => (
                                                    <tr key={order.orderId} className="hover-bg-light transition-all">
                                                        <td>
                                                            <div className="ps-2">
                                                                <h6 className="mb-0 text-sm font-weight-black">#{order.orderNumber}</h6>
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <p className="text-xs font-weight-bold mb-0 text-secondary">{new Date(order.createdAt).toLocaleDateString('ar-EG')}</p>
                                                        </td>
                                                        <td className="text-center">
                                                            <span className="text-sm font-weight-black text-dark">{order.totalAmount.toLocaleString()} ج.م</span>
                                                        </td>
                                                        <td className="text-center">
                                                            <span className="badge badge-sm bg-gradient-info rounded-pill px-3">{order.status}</span>
                                                        </td>
                                                        <td className="text-center">
                                                            <button
                                                                className="btn btn-link text-primary text-xs font-weight-black mb-0"
                                                                onClick={() => navigate(`/orders/${order.orderId}`)}
                                                            >
                                                                عرض الفاتورة
                                                            </button>
                                                        </td>
                                                    </tr>
                                                )) : (
                                                    <tr><td colSpan={5} className="text-center py-5 text-secondary font-weight-bold">لا توجد طلبات مسجلة</td></tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'addresses' && (
                                <div className="animate__animated animate__fadeIn">
                                    <div className="row g-3">
                                        {user.addresses?.length > 0 ? user.addresses.map((addr: any, idx: number) => (
                                            <div className="col-md-6" key={idx}>
                                                <div className={`p-3 border-radius-lg border position-relative transition-all ${addr.isDefault ? 'border-primary bg-primary-soft shadow-sm' : 'bg-light-soft'}`}>
                                                    {addr.isDefault && (
                                                        <span className="position-absolute top-0 end-0 m-2 badge bg-primary text-xxxs rounded-pill ">افتراضي</span>
                                                    )}
                                                    <div className="d-flex align-items-center mb-4">
                                                        <div className="bg-white p-2 rounded-circle shadow-sm me-3 mt-4">
                                                            <i className={`fa ${addr.isDefault ? 'fa-home text-primary' : 'fa-map-marker-alt text-secondary'}`}></i>
                                                        </div>
                                                        <h6 className="mb-0 text-sm font-weight-black text-dark mt-4 me-2" >{addr.addressLine}</h6>
                                                    </div>
                                                    <p className="text-xs text-secondary mb-0 ms-4 ps-2 text-center">{addr.city}، {addr.region}</p>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="col-12 text-center py-5">
                                                <i className="fa fa-map-marked-alt fa-3x text-light mb-3"></i>
                                                <p className="text-secondary font-weight-bold">لم يقم المستخدم بإضافة أي عناوين</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'reviews' && (
                                <div className="animate__animated animate__fadeIn">
                                    <div className="row g-3">
                                        {user.reviews?.length > 0 ? user.reviews.map((rev: any, idx: number) => (
                                            <div className="col-12" key={idx}>
                                                <div className="p-3 border-radius-lg bg-light-soft border">
                                                    <div className="d-flex justify-content-between align-items-start mb-2">
                                                        <h6 className="text-sm font-weight-black mb-0 text-primary">{rev.productName}</h6>
                                                        <div className="d-flex gap-1">
                                                            {[1, 2, 3, 4, 5].map(star => (
                                                                <i key={star} className={`fa fa-star text-xs ${star <= rev.rating ? 'text-warning' : 'text-gray-300'}`}></i>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <p className="text-sm italic text-dark mb-2">"{rev.comment}"</p>
                                                    <p className="text-xxs text-secondary mb-0 text-end font-weight-bold">تم التقييم في: {new Date(rev.createdAt).toLocaleDateString('ar-EG')}</p>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="col-12 text-center py-5 text-secondary font-weight-bold">لا توجد تقييمات منشورة</div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Roles Management Modal */}
            {isRolesModalOpen && (
                <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-radius-xl border-0 shadow-lg animate__animated animate__zoomIn">
                            <div className="modal-header bg-gradient-primary border-radius-top-xl p-4">
                                <h5 className="modal-title font-weight-bolder text-white mb-0">تعديل صلاحيات المستخدم</h5>
                                <button type="button" className="btn btn-link text-white p-0 mb-0 ms-auto" onClick={() => setIsRolesModalOpen(false)}>
                                    <i className="fa fa-times"></i>
                                </button>
                            </div>
                            <div className="modal-body p-4 text-end">
                                <p className="text-secondary text-sm mb-4">حدد الأدوار التي ترغب في منحها للمستخدم "{user.fullName}"</p>
                                <div className="roles-list bg-gray-100 p-3 rounded-3">
                                    {allRoles.map((role) => (
                                        <div key={role} className="form-check form-switch mb-3 d-flex align-items-center justify-content-between" style={{ direction: 'rtl' }}>
                                            <div className="d-flex align-items-center gap-3">
                                                <div className={`p-2 rounded-circle ${selectedRoles.includes(role) ? 'bg-primary' : 'bg-secondary'} bg-opacity-10`} style={{ width: '35px', height: '35px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <i className={`fa ${role.toLowerCase().includes('admin') ? 'fa-crown' : role.toLowerCase().includes('delivery') ? 'fa-truck' : 'fa-user-cog'} text-xs ${selectedRoles.includes(role) ? 'text-primary' : 'text-secondary'}`}></i>
                                                </div>
                                                <label className="form-check-label font-weight-bold mb-0 text-dark" htmlFor={`role-${role}`}>
                                                    {role}
                                                </label>
                                            </div>
                                            <input
                                                className="form-check-input ms-0"
                                                type="checkbox"
                                                id={`role-${role}`}
                                                checked={selectedRoles.includes(role)}
                                                onChange={() => toggleRole(role)}
                                            />
                                        </div>
                                    ))}
                                    {allRoles.length === 0 && <p className="text-center text-secondary py-3">جاري تحميل الأدوار...</p>}
                                </div>
                            </div>
                            <div className="modal-footer border-0 p-4 pt-0 gap-2 justify-content-start">
                                <button type="button" className="btn btn-secondary px-4 py-2 rounded-pill mb-0" onClick={() => setIsRolesModalOpen(false)}>إلغاء</button>
                                <button
                                    type="button"
                                    className="btn bg-gradient-primary px-5 py-2 rounded-pill mb-0 shadow-primary"
                                    onClick={handleUpdateRoles}
                                    disabled={updatingRoles}
                                >
                                    {updatingRoles ? (
                                        <><span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> جارٍ الحفظ...</>
                                    ) : 'حفظ التغييرات'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .font-weight-black { font-weight: 800 !important; }
                .mt-n6 { margin-top: -4rem !important; }
                .bg-light-soft { background-color: #f8f9fa; }
                .bg-primary-soft { background-color: rgba(203, 12, 159, 0.05); }
                .border-primary-soft-strong { border: 1px solid rgba(203, 12, 159, 0.2); }
                .text-5xl { font-size: 3rem; }
                .text-xxxs { font-size: 0.65rem; }
                .shadow-soft { box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
                .transition-all { transition: all 0.2s ease-in-out; }
                .hover-bg-light:hover { background-color: #fbfbfb; }
                .rounded-lg { border-radius: 12px; }
                
                .nav-pills .nav-link { color: #8392ab; }
                .nav-pills .nav-link.active { color: #cb0c9f !important; }
                
                @media (max-width: 991.98px) {
                    .mt-n6 { margin-top: -3rem !important; text-align: center; margin-right: auto; margin-left: auto; }
                    .avatar-container { display: flex; justify-content: center; width: 100%; }
                }
            `}</style>
        </div>
    );
}
