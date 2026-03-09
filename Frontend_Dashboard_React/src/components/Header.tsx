import { useEffect } from 'react'
import { useLocation, Link, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
// استيراد الـ BASE_URL من ملف الإعدادات الخاص بك
import { BASE_URL } from '../api/ApiConfig'
import { useUser } from '../context/UserContext'
import * as AuthApi from '../api/AuthApi';

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logoutUser } = useUser();

  useEffect(() => {
    // Add event listener for sidebar toggler
    const sidenavToggler = document.getElementById('iconNavbarSidenav');
    const sidenav = document.getElementById('sidenav-main');

    if (sidenavToggler && sidenav) {
      const handleClick = (e: Event) => {
        e.preventDefault();
        sidenav.classList.toggle('show');
      };

      sidenavToggler.addEventListener('click', handleClick);

      return () => {
        sidenavToggler.removeEventListener('click', handleClick);
      };
    }
  }, []);

  const handleLogout = async () => {
    try {
      await AuthApi.logout();
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      logoutUser(); // تحديث الحالة وحذف الـ localStorage

      Swal.fire({
        icon: 'success',
        title: 'تم تسجيل الخروج',
        timer: 1000,
        showConfirmButton: false
      }).then(() => {
        navigate("/login");
      });
    }
  };

  // Generate Breadcrumbs
  const pathnames = location.pathname.split('/').filter((x) => x);
  const breadcrumbNameMap: { [key: string]: string } = {
    'products': 'المنتجات',
    'categories': 'الفئات',
    'brands': 'العلامات التجارية',
    'orders': 'الطلبات',
    'customers': 'العملاء',
    'coupons': 'الكوبونات',
    'suppliers': 'الموردون',
    'purchase-orders': 'فواتير الشراء',
    'settings': 'الإعدادات',
    'analytics': 'التحليلات',
    'add': 'إضافة',
    'edit': 'تعديل',
    'unauthorized': 'غير مصرح',
    'profile': 'الملف الشخصي',
    'users': 'المستخدمون والصلاحيات',
    'register': 'إضافة حساب جديد',
    'users-management': 'إدارة المستخدمين',
    'categories-management': 'إدارة الفئات',
    'brands-management': 'إدارة العلامات التجارية',
    'products-management': 'إدارة المنتجات',
    'messages': 'الرسائل',
    'users-list': 'قائمة المستخدمين',
    'list': 'قائمة المنتجات',
    'products-hub': 'مركز إدارة المنتجات ',
    'purchase-add': 'إضافة فاتورة شراء',
    'inventory-hub': 'إدارة المخزون',
    'taxes': 'الضرائب',
    'orders-hub': 'مركز إدارة الطلبات',
    'inventory-alerts': 'تنبيهات المخزون',
    'purchase-view': ' فاتورة المشتريات'
  };

  // --- التعديل الخاص بمعالجة رابط الصورة ---
  const defaultAvatar = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

  const getImageUrl = (path: string) => {
    if (!path) return defaultAvatar;
    if (path.startsWith('http')) return path; // إذا كان الرابط كاملًا بالفعل
    // دمج الـ Base URL مع المسار والتأكد من عدم تكرار السلاش /
    return `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
  };

  const userImage = getImageUrl(user?.image || user?.avatar);

  return (
    <>
      {/* */}
      <nav className="navbar navbar-main navbar-expand-lg px-0 mx-4 shadow-none border-radius-xl" id="navbarBlur" navbar-scroll="true">
        <div className="container-fluid py-1 px-3">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb bg-transparent mb-0 pb-0 pt-1 px-0">
              <li className="breadcrumb-item text-sm ps-2">
                <Link className="opacity-5 text-dark" to="/">لوحة القيادة</Link>
              </li>
              {pathnames.map((name, index) => {
                const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
                const isLast = index === pathnames.length - 1;
                const displayName = breadcrumbNameMap[name] || name;

                return isLast ? (
                  <li key={name} className="breadcrumb-item text-sm text-dark active" aria-current="page">
                    {displayName}
                  </li>
                ) : (
                  <li key={name} className="breadcrumb-item text-sm ps-2">
                    <Link className="opacity-5 text-dark" to={routeTo}>{displayName}</Link>
                  </li>
                );
              })}
            </ol>
            <h6 className="font-weight-bolder mb-0">
              {breadcrumbNameMap[pathnames[pathnames.length - 1]] || 'الرئيسية'}
            </h6>
          </nav>
          <div className="collapse navbar-collapse mt-sm-0 mt-2 px-0" id="navbar">
            <div className="ms-md-auto pe-md-3 d-flex align-items-center">
            </div>
            <ul className="navbar-nav me-auto ms-0 justify-content-end">
              <li className="nav-item dropdown px-3 d-flex align-items-center">
                <a href="#" className="nav-link text-body font-weight-bold px-0 d-flex align-items-center gap-2" id="userDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                  <img
                    src={userImage}
                    alt="user"
                    className="avatar avatar-sm rounded-circle shadow-sm border border-light"
                    style={{ width: '35px', height: '35px', objectFit: 'cover' }}
                    // حماية إضافية في حال فشل تحميل الصورة من السيرفر
                    onError={(e) => { (e.target as HTMLImageElement).src = defaultAvatar; }}
                  />
                  <span className="d-sm-inline d-none">{user?.name || user?.userName || user?.email || 'حسابي'}</span>
                </a>
                <ul className="dropdown-menu px-2 py-3 me-sm-n4" aria-labelledby="userDropdown" style={{ direction: 'rtl', textAlign: 'right' }}>
                  <li className="mb-2">
                    <div className="dropdown-item border-radius-md py-2 d-flex align-items-center gap-3">
                      <img
                        src={userImage}
                        className="avatar avatar-md rounded-circle"
                        alt="user profile"
                        style={{ objectFit: 'cover' }}
                        onError={(e) => { (e.target as HTMLImageElement).src = defaultAvatar; }}
                      />
                      <div>
                        <h6 className="text-sm font-weight-bold mb-0">{user?.name || user?.userName}</h6>
                        <p className="text-xs text-secondary mb-0">
                          {user?.roles && user.roles.length > 0 ? user.roles.join(' • ') : 'مستخدم'}
                        </p>
                      </div>
                    </div>
                  </li>
                  <hr className="horizontal dark my-2" />
                  <li>
                    <Link to="/profile" className="dropdown-item border-radius-md">
                      <i className="fa fa-user ms-2 text-primary"></i>
                      الملف الشخصي
                    </Link>
                  </li>
                  <li>
                    <button onClick={handleLogout} className="dropdown-item border-radius-md text-danger">
                      <i className="fa fa-sign-out ms-2"></i>
                      تسجيل الخروج
                    </button>
                  </li>
                </ul>
              </li>
              <li className="nav-item d-xl-none pe-3 d-flex align-items-center">
                <a href="#" className="nav-link text-body p-0" id="iconNavbarSidenav">
                  <div className="sidenav-toggler-inner">
                    <i className="sidenav-toggler-line"></i>
                    <i className="sidenav-toggler-line"></i>
                    <i className="sidenav-toggler-line"></i>
                  </div>
                </a>
              </li>
              <li className="nav-item px-3 d-flex align-items-center">
                <a href="#" className="nav-link text-body p-0">
                  <i className="fa fa-cog fixed-plugin-button-nav cursor-pointer"></i>
                </a>
              </li>
              <li className="nav-item dropdown ps-2 d-flex align-items-center">
                <a href="#" className="nav-link text-body p-0" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-expanded="false">
                  <i className="fa fa-bell cursor-pointer"></i>
                </a>
                <ul className="dropdown-menu px-2 py-3 me-sm-n4" aria-labelledby="dropdownMenuButton" style={{ direction: 'rtl' }}>
                  <li className="mb-2 text-center p-2">
                    <span className="text-xs text-secondary">لا توجد إشعارات جديدة</span>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </>
  )
}