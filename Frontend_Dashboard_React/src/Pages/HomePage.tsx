import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, ShoppingCart, Users, DollarSign, Calendar, CreditCard, RotateCw
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { BASE_URL } from '../api/ApiConfig';
import { getDashboardData, type VmDashboardData } from '../api/DashboardApi';
import ChipLoader from '../components/ChipLoader';


const HomePage = () => {
  const { user } = useUser();
  const [data, setData] = useState<VmDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getDashboardData();
      setData(result);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError("تعذر تحميل بيانات لوحة التحكم، تأكد من الاتصال بالسيرفر");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // تنسيق العملة
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ar-EG', { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 }).format(amount);
  };

  // تحديث الإحصائيات بناءً على الصلاحيات
  const roles = (user?.roles || []).map(r => r.toLowerCase());
  const isAdmin = roles.includes('admin');
  const isWarehouse = roles.includes('warehouse');
  const isDelivery = roles.includes('delivery');
  const isProductManager = roles.includes('productmanager');

  // استخلاص البيانات بشكل آمن للتعامل مع اختلاف التسمية (PascalCase vs camelCase)
  const statsData = data?.stats || (data as any)?.Stats || {
    totalSales: 0, salesTrend: '0%', totalOrders: 0, ordersTrend: '0%',
    totalProducts: 0, productsTrend: '0%', totalCustomers: 0, customersTrend: '0%'
  };

  const recentOrders = data?.recentOrders || (data as any)?.RecentOrders || [];
  const topCategories = data?.topCategories || (data as any)?.TopCategories || [];
  const topBrands = data?.topBrands || (data as any)?.TopBrands || [];

  const getStatValue = (obj: any, key: string) => {
    if (!obj) return 0;
    return obj[key] !== undefined ? obj[key] : obj[key.charAt(0).toUpperCase() + key.slice(1)];
  };

  const stats = [
    {
      id: 'sales',
      label: 'إجمالي المبيعات',
      value: formatCurrency(getStatValue(statsData, 'totalSales')),
      trend: getStatValue(statsData, 'salesTrend') || '0%',
      icon: DollarSign,
      color: '#10b981',
      bg: '#d1fae5',
      visible: true
    },
    {
      id: 'orders',
      label: 'الطلبات الكلية',
      value: getStatValue(statsData, 'totalOrders')?.toString() || '0',
      trend: getStatValue(statsData, 'ordersTrend') || '0%',
      icon: ShoppingCart,
      color: '#8b5cf6',
      bg: '#ede9fe',
      visible: true
    },
    {
      id: 'products',
      label: 'عدد المنتجات',
      value: getStatValue(statsData, 'totalProducts')?.toString() || '0',
      trend: getStatValue(statsData, 'productsTrend') || '0%',
      icon: Package,
      color: '#ec4899',
      bg: '#fce7f3',
      visible: true
    },
    {
      id: 'customers',
      label: 'العملاء المسجلين',
      value: getStatValue(statsData, 'totalCustomers')?.toString() || '0',
      trend: getStatValue(statsData, 'customersTrend') || '0%',
      icon: Users,
      color: '#3b82f6',
      bg: '#dbeafe',
      visible: true,
      //link: '/users-management/users-list?role=Customer'
    }
  ];

  const getOrderStatus = (status: number) => {
    switch (status) {
      case 1: return { label: 'قيد الانتظار', color: '#f59e0b' };
      case 2: return { label: 'تم التأكيد', color: '#06b6d4' };
      case 3: return { label: 'جاري التجهيز', color: '#fbcf33' };
      case 4: return { label: 'جاهز للشحن', color: '#7928ca' };
      case 5: return { label: 'تم الشحن', color: '#6b7280' };
      case 6: return { label: 'خرج للتوصيل', color: '#0ea5e9' };
      case 7: return { label: 'تم التسليم', color: '#10b981' };
      case 8: return { label: 'ملغي (عميل)', color: '#ef4444' };
      case 9: return { label: 'ملغي (إدارة)', color: '#dc2626' };
      case 10: return { label: 'فشل التوصيل', color: '#991b1b' };
      default: return { label: 'غير معروف', color: '#64748b' };
    }
  };




  return (
    <div className="home-container" style={{ direction: 'rtl', minHeight: '100vh' }}>
      <style>{`
        /* استيراد خط Amiri للوحة التحكم */
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');

        .home-container {
            font-family: 'Amiri', 'Traditional Arabic', serif;
            padding: 2rem;
            color: #1e293b;
        }
        
        /* تحسين مظهر الترحيب ليتطابق مع الصورة */
        .greeting-text {
            font-family: 'Amiri', 'Traditional Arabic', serif;
            color: #0f172a;
            font-weight: 700;
            letter-spacing: -0.5px;
        }

        /* توحيد خلفية الصفحة بالكامل */
        body {
        }

        /* تنسيقات الهيدر */
        .dashboard-welcome {
            background: white;
            padding: 1.5rem 2rem;
            border-radius: 16px;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02);
            margin-bottom: 2rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border: 1px solid #e2e8f0;
        }

        /* كروت الإحصائيات */
        .stat-card {
          background: white;
          border-radius: 20px;
          padding: 1.5rem;
          height: 100%;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 20px -5px rgba(0,0,0,0.05);
          border-color: #cbd5e1;
        }
        .stat-icon {
          width: 54px;
          height: 54px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          margin-bottom: 1.25rem;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
        }
        
        /* الجدول */
        .content-section {
          background: white;
          border-radius: 20px;
          padding: 1.5rem;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
          height: 100%;
        }
        .section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
            padding-bottom: 1rem;
            border-bottom: 1px solid #e2e8f0;
        }
        .table-custom {
            width: 100%;
            border-collapse: separate;
            border-spacing: 0 0.5rem;
        }
        .table-custom th {
            color: #64748b;
            font-size: 0.85rem;
            font-weight: 700;
            padding: 1rem;
            text-align: right;
        }
        .table-custom td {
            background: #f8fafc;
            padding: 1rem;
            font-weight: 600;
            color: #334155;
            border-top: 1px solid #e2e8f0;
            border-bottom: 1px solid #e2e8f0;
        }
        .table-custom td:first-child {
            border-top-right-radius: 12px;
            border-bottom-right-radius: 12px;
            border-right: 1px solid #e2e8f0;
        }
        .table-custom td:last-child {
            border-top-left-radius: 12px;
            border-bottom-left-radius: 12px;
            border-left: 1px solid #e2e8f0;
        }
        .table-custom tr:hover td {
            background: #f8fafc;
        }

        /* الأزرار الجانبية */
        .quick-action-card {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 16px;
            text-decoration: none;
            color: #334155;
            transition: all 0.2s;
            margin-bottom: 0.75rem;
        }
        .quick-action-card:hover {
            background: white;
            border-color: #94a3b8;
            transform: translateX(-4px);
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
        }
        .action-icon {
            width: 40px;
            height: 40px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        /* كروت الفئات */
        .category-card {
            background: white;
            border-radius: 16px;
            padding: 1.5rem;
            border: 1px solid #e2e8f0;
            box-shadow: 0 1px 3px rgba(0,0,0,0.02);
            transition: all 0.3s ease;
            cursor: pointer;
            position: relative;
            overflow: hidden;
        }
        .category-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 4px;
            background: linear-gradient(90deg, var(--cat-color), transparent);
            opacity: 0;
            transition: opacity 0.3s ease;
        }
        .category-card:hover::before {
            opacity: 1;
        }
        .category-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 20px -5px rgba(0,0,0,0.08);
            border-color: var(--cat-color);
        }
        .category-icon {
            font-size: 2.5rem;
            margin-bottom: 0.75rem;
            display: block;
        }

        /* كروت البراندات */
        .brand-card {
            background: white;
            border-radius: 16px;
            padding: 1.5rem;
            border: 2px solid #e2e8f0;
            box-shadow: 0 1px 3px rgba(0,0,0,0.02);
            transition: all 0.3s ease;
            cursor: pointer;
            text-align: center;
            position: relative;
            overflow: hidden;
        }
        .brand-card::after {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            border-radius: 50%;
            background: rgba(0,0,0,0.03);
            transform: translate(-50%, -50%);
            transition: width 0.4s ease, height 0.4s ease;
        }
        .brand-card:hover::after {
            width: 300px;
            height: 300px;
        }
        .brand-card:hover {
            transform: translateY(-8px) scale(1.02);
            box-shadow: 0 15px 30px -10px rgba(0,0,0,0.15);
            border-color: var(--brand-color);
        }
        .brand-logo {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1rem;
            font-weight: 900;
            font-size: 1.2rem;
            position: relative;
            z-index: 1;
        }

/* تحسينات شاملة للهاتف وتوسيط العناصر */
        @media (max-width: 768px) {
            .dashboard-welcome {
                flex-direction: column !important;
                /* التوسيط الأفقي لكل محتويات الكرت */
                align-items: center !important;   
                justify-content: center !important;
                text-align: center !important;    /* توسيط النصوص */
                padding: 2rem 1rem !important;
                height: auto !important;
                gap: 1.5rem !important;
            }

            /* توسيط حاوية النص (الترحيب والوصف) */
            .dashboard-welcome > div:first-child {
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                width: 100% !important;
            }

            .greeting-text {
                font-size: 1.5rem !important;
                margin-bottom: 0.5rem !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important; /* توسيط النص مع الـ Emoji */
                gap: 10px;
                width: 100%;
            }

            /* توسيط الأزرار وجعلها بشكل متناسق */
            .dashboard-welcome > div:last-child,
            .dashboard-welcome .flex {
                width: 100% !important;
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important; /* لضمان توسيط الأزرار */
                gap: 12px !important;
            }

            /* زر تحديث البيانات والوقت */
            .dashboard-welcome button,
            .dashboard-welcome .date-badge,
            .dashboard-welcome a {
                width: 90% !important; /* جعل الزر عريض ولكن مع مسافة من الحواف */
                max-width: 350px;      /* لضمان عدم تمدده بشكل مفرط */
                min-height: 48px !important;
                display: flex !important;
                justify-content: center !important;
                align-items: center !important;
                border-radius: 30px !important; /* حواف دائرية تعطي مظهراً أجمل */
                margin: 0 auto !important;
            }
        }
        
      `}</style>

      {/* قسم الترحيب العلوي */}
      <div className="dashboard-welcome animate__animated animate__fadeInDown">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <h2 className="fw-bold mb-0 greeting-text">مرحباً بك يا {user?.firstName || user?.name || 'المدير'}</h2>
            <span style={{ fontSize: '1.5rem' }}>👋</span>
          </div>
          <p className="text-secondary mb-0 fw-bold" style={{ fontSize: '0.9rem', opacity: 0.8 }}>إليك ملخص سريع لأداء متجرك اليوم</p>
        </div>

        <div className="d-flex align-items-center gap-3">
          <button
            className="d-flex align-items-center gap-2 bg-white px-3 py-2 shadow-sm text-secondary fw-bold refresh-hub-btn"
            style={{
              cursor: 'pointer',
              transition: 'all 0.3s',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              fontSize: '0.9rem'
            }}
            onClick={fetchData}
            disabled={isLoading}
          >
            <RotateCw size={18} className={isLoading ? 'fa-spin' : ''} />
            <span>تحديث البيانات</span>
          </button>

          <div className="d-flex align-items-center gap-2 bg-light px-4 py-2 rounded-pill border">
            <Calendar size={18} className="text-primary" />
            <span className="fw-bold text-dark" style={{ fontSize: '0.9rem' }}>
              {new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {isLoading && !data ? (
        <div className="py-5">
          <ChipLoader visible={isLoading} pageName="الصفحة الرئيسية" />
        </div>
      ) : error && !data ? (
        <div className="d-flex flex-column justify-content-center align-items-center w-100 py-5" style={{ minHeight: '50vh' }}>
          <i className="fa fa-exclamation-triangle text-danger fa-3x mb-3"></i>
          <h6 className="text-secondary">{error}</h6>
          <button className="btn btn-primary btn-sm mt-3" onClick={fetchData}>حاول مرة أخرى</button>
        </div>
      ) : (
        <>
          <div className="row g-4 mb-4 animate__animated animate__fadeInUp">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="col-12 col-md-6 col-xl-3">

                  <div className="stat-card">
                    <div className="d-flex justify-content-between align-items-start">
                      <div className="stat-icon" style={{ backgroundColor: stat.color }}>
                        <Icon size={26} />
                      </div>
                      <span className="badge rounded-pill" style={{ backgroundColor: stat.bg, color: stat.color, fontSize: '0.85rem', padding: '6px 12px' }}>
                        {stat.trend}
                      </span>
                    </div>
                    <div>
                      <h2 className="fw-bolder mb-1" style={{ fontSize: '2.2rem', color: '#0f172a' }}>{stat.value}</h2>
                      <p className="text-secondary fw-bold mb-0">{stat.label}</p>
                    </div>
                  </div>

                </div>
              )
            })}
          </div>

          <div className="row g-4">
            {/* الجدول */}
            <div className="col-lg-8 animate__animated animate__fadeInRight">
              <div className="content-section">
                <div className="section-header">
                  <div>
                    <h5 className="fw-bold mb-1 text-dark">أحدث الطلبات</h5>
                    <small className="text-secondary fw-bold">آخر المعاملات التي تمت على المتجر</small>
                  </div>
                  <Link to="/orders" className="btn btn-primary rounded-pill btn-sm fw-bold px-4">
                    عرض الكل
                  </Link>
                </div>

                <div className="table-responsive">
                  <table className="table-custom">
                    <thead>
                      <tr>
                        <th>رقم الطلب</th>
                        <th>العميل</th>
                        <th>التاريخ</th>
                        <th>الإجمالي</th>
                        <th>الحالة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders && recentOrders.length > 0 ? (
                        recentOrders.map((order: any, i: number) => {
                          const statusInfo = getOrderStatus(order.status || (order as any).Status);
                          const orderNum = order.orderNumber || (order as any).OrderNumber;
                          const custName = order.customerName || (order as any).CustomerName;
                          const date = order.createdAt || (order as any).CreatedAt;
                          const total = order.totalAmount || (order as any).TotalAmount;
                          return (
                            <tr key={i}>
                              <td>
                                <span className="font-monospace fw-bold px-2 py-1 rounded" style={{ backgroundColor: '#eef2ff', color: '#4f46e5' }}>
                                  {orderNum}
                                </span>
                              </td>
                              <td>
                                <div className="d-flex align-items-center gap-2">
                                  <div className="rounded-circle bg-white border d-flex justify-content-center align-items-center" style={{ width: '36px', height: '36px' }}>
                                    <Users size={16} className="text-secondary" />
                                  </div>
                                  <span>{custName}</span>
                                </div>
                              </td>
                              <td className="text-secondary" style={{ fontSize: '0.9rem' }}>
                                {date ? new Date(date).toLocaleDateString('ar-EG') : '-'}
                              </td>
                              <td className="fw-bolder text-dark" style={{ fontSize: '1rem' }}>{formatCurrency(total)}</td>
                              <td>
                                <span className={`badge rounded-pill py-2 px-3 fw-bold`} style={{
                                  backgroundColor: statusInfo.color,
                                  color: '#ffffff'
                                }}>
                                  {statusInfo.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center py-4 text-secondary">لا توجد طلبات حديثة</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* القائمة الجانبية */}
            {(!isDelivery || (isDelivery && true)) && (
              <div className="col-lg-4 animate__animated animate__fadeInLeft">
                <div className="content-section">
                  <h5 className="fw-bold mb-4 text-dark">الوصول السريع</h5>
                  <div>
                    {(isAdmin || isProductManager) && (
                      <Link to="/products/add" className="quick-action-card">
                        <div className="action-icon" style={{ backgroundColor: '#eff6ff' }}>
                          <Package size={20} className="text-primary" />
                        </div>
                        <div>
                          <h6 className="fw-bold mb-0 text-dark">إضافة منتج</h6>
                          <small className="text-secondary fw-bold">إضافة صنف جديد</small>
                        </div>
                      </Link>
                    )}

                    {(isAdmin || isWarehouse || isDelivery) && (
                      <Link to="/orders-hub" className="quick-action-card">
                        <div className="action-icon" style={{ backgroundColor: '#f5f3ff' }}>
                          <ShoppingCart size={20} style={{ color: '#7c3aed' }} />
                        </div>
                        <div>
                          <h6 className="fw-bold mb-0 text-dark">الطلبات</h6>
                          <small className="text-secondary fw-bold">متابعة المبيعات</small>
                        </div>
                      </Link>
                    )}

                    {isAdmin && (
                      <>
                        <Link to="/coupons" className="quick-action-card">
                          <div className="action-icon" style={{ backgroundColor: '#fff7ed' }}>
                            <CreditCard size={20} style={{ color: '#c2410c' }} />
                          </div>
                          <div>
                            <h6 className="fw-bold mb-0 text-dark">الكوبونات</h6>
                            <small className="text-secondary fw-bold">الخصومات والعروض</small>
                          </div>
                        </Link>

                        <Link to="/users-management" className="quick-action-card">
                          <div className="action-icon" style={{ backgroundColor: '#ecfdf5' }}>
                            <Users size={20} style={{ color: '#059669' }} />
                          </div>
                          <div>
                            <h6 className="fw-bold mb-0 text-dark">العملاء</h6>
                            <small className="text-secondary fw-bold">قاعدة البيانات</small>
                          </div>
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* قسم الفئات الأكثر مبيعاً */}
          {(isAdmin || isProductManager) && (
            <div className="row g-4 mt-2 animate__animated animate__fadeInUp">
              <div className="col-12">
                <div className="content-section">
                  <div className="section-header">
                    <div>
                      <h5 className="fw-bold mb-1 text-dark">الفئات الأكثر مبيعاً</h5>
                      <small className="text-secondary fw-bold">أفضل الفئات أداءً في المتجر</small>
                    </div>
                    <Link to="/categories" className="btn btn-outline-primary rounded-pill btn-sm fw-bold px-4">
                      عرض الكل
                    </Link>
                  </div>

                  <div className="row g-3">
                    {topCategories.map((category: any, index: number) => {
                      const catName = category.name || (category as any).Name;
                      const catColor = category.color || (category as any).Color || '#4f46e5';
                      const catIcon = category.icon || (category as any).Icon;
                      const catTrend = category.trend || (category as any).Trend || '0%';
                      const catCount = category.count || (category as any).Count || 0;
                      const catSales = category.sales || (category as any).Sales || 0;

                      return (
                        <div key={index} className="col-12 col-md-6 col-lg-4">
                          <div
                            className="category-card"
                            style={{ '--cat-color': catColor } as React.CSSProperties}
                          >
                            <div className="d-flex justify-content-between align-items-start mb-3">
                              <span className="category-icon">{catIcon}</span>
                              <span
                                className="badge rounded-pill px-3 py-2 fw-bold"
                                style={{
                                  backgroundColor: `${catColor}15`,
                                  color: catColor
                                }}
                              >
                                {catTrend}
                              </span>
                            </div>
                            <h6 className="fw-bold text-dark mb-2" style={{ fontSize: '1.1rem' }}>
                              {catName}
                            </h6>
                            <div className="d-flex justify-content-between align-items-center mt-3 pt-3" style={{ borderTop: '1px solid #e2e8f0' }}>
                              <div>
                                <small className="text-secondary d-block fw-bold" style={{ fontSize: '0.75rem' }}>عدد المنتجات</small>
                                <span className="fw-bold text-dark">{catCount}</span>
                              </div>
                              <div className="text-end">
                                <small className="text-secondary d-block fw-bold" style={{ fontSize: '0.75rem' }}>المبيعات</small>
                                <span className="fw-bold" style={{ color: catColor }}>
                                  {formatCurrency(catSales)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* قسم البراندات المميزة */}
          {(isAdmin || isProductManager) && (
            <div className="row g-4 mt-2 animate__animated animate__fadeInUp">
              <div className="col-12">
                <div className="content-section">
                  <div className="section-header">
                    <div>
                      <h5 className="fw-bold mb-1 text-dark">البراندات المميزة</h5>
                      <small className="text-secondary fw-bold">العلامات التجارية الأكثر شهرة</small>
                    </div>
                    <Link to="/brands" className="btn btn-outline-primary rounded-pill btn-sm fw-bold px-4">
                      عرض الكل
                    </Link>
                  </div>

                  <div className="row g-3">
                    {topBrands.map((brand: any, index: number) => {
                      const bName = brand.name || (brand as any).Name;
                      const bLogo = brand.logo || (brand as any).Logo;
                      const bColor = brand.color || (brand as any).Color || '#4f46e5';
                      const bProducts = brand.products || (brand as any).Products || 0;
                      const bSales = brand.sales || (brand as any).Sales || 0;

                      return (
                        <div key={index} className="col-12 col-sm-6 col-md-4 col-lg-2">
                          <div
                            className="brand-card"
                            style={{ '--brand-color': bColor } as React.CSSProperties}
                          >
                            <div
                              className="brand-logo"
                              style={{
                                backgroundColor: `${bColor}10`,
                                color: bColor
                              }}
                            >
                              {bLogo ? (
                                <img src={`${BASE_URL}${bLogo}`} alt={bName} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                              ) : (
                                bName?.charAt(0) || 'B'
                              )}
                            </div>
                            <h6 className="fw-bold text-dark mb-2">{bName}</h6>
                            <div className="mt-3 pt-3" style={{ borderTop: '1px solid #e2e8f0' }}>
                              <div className="d-flex justify-content-between align-items-center mb-2">
                                <small className="text-secondary fw-bold" style={{ fontSize: '0.75rem' }}>المنتجات</small>
                                <span className="fw-bold text-dark" style={{ fontSize: '0.9rem' }}>{bProducts}</span>
                              </div>
                              <div className="d-flex justify-content-between align-items-center">
                                <small className="text-secondary fw-bold" style={{ fontSize: '0.75rem' }}>المبيعات</small>
                                <span className="fw-bold" style={{ color: bColor, fontSize: '0.85rem' }}>
                                  {formatCurrency(bSales)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div >
  );
};

export default HomePage;
