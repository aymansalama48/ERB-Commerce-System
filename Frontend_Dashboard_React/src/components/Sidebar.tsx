import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import * as AuthApi from '../api/AuthApi';
import { BASE_URL } from '../api/ApiConfig';
import Swal from 'sweetalert2'
import { useUser } from '../context/UserContext'

export default function Sidebar() {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user, logoutUser } = useUser();

  const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

  // دالة معالجة الرابط ليتضمن الـ BASE_URL
  const getImageUrl = (path: string) => {
    if (!path) return defaultAvatar;
    if (path.startsWith('http')) return path;
    return `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
  };

  const userImage = getImageUrl(user?.image || (user as any)?.avatar);

  const handleLogout = async () => {
    try {
      // إخبار السيرفر بتسجيل الخروج
      await AuthApi.logout();
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      logoutUser(); // استخدام دالة الخروج من الـ Context

      Swal.fire({
        icon: 'success',
        title: 'تم تسجيل الخروج بنجاح',
        timer: 1500,
        showConfirmButton: false,
        background: '#fff',
        customClass: { popup: 'border-radius-xl' }
      }).then(() => {
        navigate("/login");
      });
    }
  };


  const closeSidebar = () => {
    const sidenav = document.getElementById('sidenav-main');
    if (sidenav && window.innerWidth < 1200) {
      sidenav.classList.remove('show');
    }
  };

  const toggleDropdown = (name: string) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  const hasPermission = (allowedRoles: string[]) => {
    if (!user || !user.roles) return false;
    const userRoles = user.roles.map(r => r.toLowerCase());
    return allowedRoles.some(role => userRoles.includes(role.toLowerCase()));
  };

  return (
    <>
      <aside className="sidenav navbar navbar-vertical navbar-expand-xs border-0 border-radius-xl my-3 fixed-end me-3 rotate-caret  bg-gradient-dark" id="sidenav-main">
        <button
          className="sidebar-close-btn d-xl-none"
          aria-label="close sidebar"
          onClick={() => document.getElementById('sidenav-main')?.classList.remove('show')}
        >
          <i className="fas fa-times"></i>
        </button>
        <div className="sidenav-header">
          <i className="fas fa-times p-3 cursor-pointer text-white opacity-5 position-absolute start-0 top-0 d-none d-xl-none" aria-hidden="true" id="iconSidenav"></i>
          <a className="navbar-brand m-0" href="#">
            <img src="../assets/img/logo-ct.png" className="navbar-brand-img h-100" alt="main_logo" />
            <span className="me-1 font-weight-bold text-white">متجر ريأكت</span>
          </a>
        </div>
        <hr className="horizontal light mt-0 mb-2" />
        <div className="collapse navbar-collapse px-0 w-auto" style={{ maxHeight: 'calc(100vh - 360px)', overflowY: 'auto', overflowX: 'hidden' }} id="sidenav-collapse-main">
          <ul className="navbar-nav mb-0 p-0">
            {/* Dashboard */}
            <li className="nav-item">
              <NavLink
                to="/"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={closeSidebar}
              >
                <div className="text-white text-center ms-2 d-flex align-items-center justify-content-center">
                  <i className="material-icons-round opacity-10">dashboard</i>
                </div>
                <span className="nav-link-text me-1">لوحة القيادة</span>
              </NavLink>
            </li>

            {/* Products (Hub Link) */}
            {hasPermission(["Admin", "ProductManager"]) && (
              <li className="nav-item">
                <NavLink
                  to="/products-hub"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    closeSidebar();
                    setOpenDropdown(null); // Close any other open dropdowns
                  }}
                >
                  <div className="text-white text-center ms-2 d-flex align-items-center justify-content-center">
                    <i className="material-icons-round opacity-10">inventory_2</i>
                  </div>
                  <span className="nav-link-text me-1">المنتجات</span>
                </NavLink>
              </li>
            )}

            {/* Orders (Hub Link) */}
            {hasPermission(["Admin", "OrderVerifier", "Warehouse", "Delivery"]) && (
              <li className="nav-item">
                <NavLink
                  to="/orders-hub"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    closeSidebar();
                    setOpenDropdown(null);
                  }}
                >
                  <div className="text-white text-center ms-2 d-flex align-items-center justify-content-center">
                    <i className="material-icons-round opacity-10">shopping_cart</i>
                  </div>
                  <span className="nav-link-text me-1">الطلبات</span>
                </NavLink>
              </li>
            )}


            {/* Marketing (Direct Link) */}
            {hasPermission(["Admin"]) && (
              <li className="nav-item">
                <NavLink
                  to="/coupons"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    closeSidebar();
                    setOpenDropdown(null);
                  }}
                >
                  <div className="text-white text-center ms-2 d-flex align-items-center justify-content-center">
                    <i className="material-icons-round opacity-10">confirmation_number</i>
                  </div>
                  <span className="nav-link-text me-1"> كوبونات الخصم </span>
                </NavLink>
              </li>
            )}


            {/* Inventory Hub Link */}
            {hasPermission(["Admin", "Warehouse"]) && (
              <li className="nav-item">
                <NavLink
                  to="/inventory-hub"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    closeSidebar();
                    setOpenDropdown(null);
                  }}
                >
                  <div className="text-white text-center ms-2 d-flex align-items-center justify-content-center">
                    <i className="material-icons-round opacity-10">warehouse</i>
                  </div>
                  <span className="nav-link-text me-1">إدارة المخزون</span>
                </NavLink>
              </li>
            )}

            {/* Shipping (Hub Link) */}
            {hasPermission(["Admin"]) && (
              <li className="nav-item">
                <NavLink
                  to="/shipping"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    closeSidebar();
                    setOpenDropdown(null);
                  }}
                >
                  <div className="text-white text-center ms-2 d-flex align-items-center justify-content-center">
                    <i className="material-icons-round opacity-10">local_shipping</i>
                  </div>
                  <span className="nav-link-text me-1">الشحن</span>
                </NavLink>
              </li>
            )}

            {/* Payments (Hub Link) */}
            {hasPermission(["Admin"]) && (
              <li className="nav-item">
                <NavLink
                  to="/payments"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    closeSidebar();
                    setOpenDropdown(null);
                  }}
                >
                  <div className="text-white text-center ms-2 d-flex align-items-center justify-content-center">
                    <i className="material-icons-round opacity-10">credit_card</i>
                  </div>
                  <span className="nav-link-text me-1">المدفوعات</span>
                </NavLink>
              </li>
            )}




            {/* Settings (Hub Link) */}
            {hasPermission(["Admin"]) && (
              <li className="nav-item">
                <NavLink
                  to="/settings"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    closeSidebar();
                    setOpenDropdown(null);
                  }}
                >
                  <div className="text-white text-center ms-2 d-flex align-items-center justify-content-center">
                    <i className="material-icons-round opacity-10">settings</i>
                  </div>
                  <span className="nav-link-text me-1">الإعدادات</span>
                </NavLink>
              </li>
            )}
            {/* User Management - Standalone */}
            {hasPermission(["Admin"]) && (
              <li className="nav-item">
                <NavLink
                  to="/users-management"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeSidebar}
                >
                  <div className="text-white text-center ms-2 d-flex align-items-center justify-content-center">
                    <i className="material-icons-round opacity-10">group</i>
                  </div>
                  <span className="nav-link-text me-1">إدارة المستخدمين</span>
                </NavLink>
              </li>
            )}
            {hasPermission(["Admin"]) && (
              <li className="nav-item">
                <NavLink
                  to="/messages"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeSidebar}
                >
                  <div className="text-white text-center ms-2 d-flex align-items-center justify-content-center">
                    <i className="material-icons-round opacity-10">email</i>
                  </div>
                  <span className="nav-link-text me-1">رسائل العملاء</span>
                </NavLink>
              </li>
            )}
          </ul>
        </div>
        <div className="sidenav-footer position-absolute w-100 bottom-0 bg-transparent">
          <div className="mx-3 mb-3 p-3 d-flex flex-column align-items-center text-center">
            <img
              src={userImage} // تم استبدال السطر القديم بالمتغير الجديد
              className="avatar avatar-lg rounded-circle shadow-lg mb-2"
              alt="user"
              style={{ width: '60px', height: '60px', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.1)' }}
              onError={(e) => { (e.target as HTMLImageElement).src = defaultAvatar; }}
            />
            <div className="w-100 px-2">
              <h6 className="text-white text-sm font-weight-bold mb-0">
                {user?.name || user?.userName || "مستخدم"}
              </h6>
              <p className="text-secondary text-xs mb-0">
                {user?.roles && user.roles.length > 0 ? user.roles.join(' • ') : "مسؤول"}
              </p>
            </div>
          </div>
          <div className="mx-3">
            <button
              className="btn btn-logout-custom w-100 d-flex align-items-center justify-content-center gap-2"
              onClick={handleLogout}
              type="button"
            >
              <i className="material-icons-round text-sm">logout</i>
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </aside>
      <div className="sidebar-backdrop" onClick={closeSidebar}></div>
    </>
  )
}