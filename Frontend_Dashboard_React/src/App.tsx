
import './App.css'
import './mobile-responsive.css'
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './Pages/HomePage'
import ProductsPage from './Pages/ProductsPage'
import AddProductPage from './Pages/AddProductPage'

import OrdersPage from './Pages/OrdersPage'
import OrderDetailsPage from './Pages/OrderDetailsPage'

import AnalyticsPage from './Pages/AnalyticsPage'
import SettingsPage from './Pages/SettingsPage'
import CategoriesPage from './Pages/CategoriesPage'
import EditCategoryPage from './Pages/EditCategoryPage'
import BrandsPage from './Pages/BrandsPage'
import EditBrandPage from './Pages/EditBrandPage'
import EditProductPage from './Pages/EditProductPage'

import CouponsPage from './Pages/CouponsPage'
import AddPurchaseInvoicePage from './Pages/AddPurchaseInvoicePage'
import PurchaseInvoicesPage from './Pages/PurchaseInvoicesPage'
import PurchaseInvoiceDetailsPage from './Pages/PurchaseInvoiceDetailsPage'
import SuppliersPage from './Pages/SuppliersPage'
import RegisterPage from './Pages/RegisterPage'
import LoginPage from './Pages/LoginPage'
import UnauthorizedPage from './Pages/UnauthorizedPage'
import ProfilePage from './Pages/ProfilePage'
import UsersListPage from './Pages/UsersListPage'
import UserDetailsPage from './Pages/UserDetailsPage'
import ContactPage from './Pages/ContactPage'
import ContactMessagesPage from './Pages/ContactMessagesPage'
import ProtectedRoute from './components/ProtectedRoute'
import ForgotPasswordPage from './Pages/ForgotPasswordPage'
import ResetPasswordPage from './Pages/ResetPasswordPage'
import TaxesPage from './Pages/TaxesPage'
import NotFoundPage from './Pages/NotFoundPage'

import ProductsHubPage from './Pages/ProductsHubPage'
import ProductsManagementPage from './Pages/ProductsManagementPage'
import CategoriesManagementPage from './Pages/CategoriesManagementPage'
import BrandsManagementPage from './Pages/BrandsManagementPage'
import UsersManagementPage from './Pages/UsersManagementPage'
import SettingsHubPage from './Pages/SettingsHubPage'
import ShippingHubPage from './Pages/ShippingHubPage'
import PaymentsHubPage from './Pages/PaymentsHubPage'
import InventoryHubPage from './Pages/InventoryHubPage'
import OrdersHubPage from './Pages/OrdersHubPage'
import InventoryAlertsPage from './Pages/InventoryAlertsPage'
import ShippingMethodsPage from './Pages/ShippingMethodsPage'
import ShippingZonesPage from './Pages/ShippingZonesPage'
import ShippingRatesPage from './Pages/ShippingRatesPage'
import PaymentMethodsPage from './Pages/PaymentMethodsPage'
import PaymentTransactionsPage from './Pages/PaymentTransactionsPage'


// Root layout that wraps ALL routes
function RootLayout() {
  return (
    <>
      <Outlet />
    </>
  )
}

// Public layout for pages outside the dashboard (Login, etc.)
function PublicLayout() {
  return (
    <div className="position-relative min-vh-100">
      <Outlet />
    </div>
  )
}

const Router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <NotFoundPage />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/unauthorized', element: <UnauthorizedPage /> },
          { path: '/contact', element: <ContactPage /> },
          { path: '/forgot-password', element: <ForgotPasswordPage /> },
          { path: '/reset-password', element: <ResetPasswordPage /> },
        ]
      },
      {
        element: <ProtectedRoute allowedRoles={["Admin", "Warehouse", "Delivery", "ProductManager", "OrderVerifier", "Customer"]} />,
        children: [
          {
            path: '/',
            element: <Layout />,
            children: [
              { index: true, element: <HomePage /> },
              { path: 'profile', element: <ProfilePage /> },

              // Admin only
              {
                element: <ProtectedRoute allowedRoles={["Admin"]} />,
                children: [
                  { path: 'users-management', element: <UsersManagementPage /> },
                  { path: 'users-management/users-list', element: <UsersListPage /> },
                  { path: 'users-management/users-list/:id', element: <UserDetailsPage /> },
                  { path: 'users-management/register', element: <RegisterPage /> },
                  { path: 'analytics', element: <AnalyticsPage /> },
                  { path: 'reports/sales', element: <AnalyticsPage /> },
                  { path: 'reports/revenue', element: <AnalyticsPage /> },
                  { path: 'reports/inventory', element: <AnalyticsPage /> },
                  { path: 'coupons', element: <CouponsPage /> },
                  { path: 'messages', element: <ContactMessagesPage /> },
                ]
              },

              {
                element: <ProtectedRoute allowedRoles={["Admin", "ProductManager"]} />,
                children: [
                  { path: 'products-hub', element: <ProductsHubPage /> },
                  { path: 'products-management', element: <ProductsManagementPage /> },
                  { path: 'categories-management', element: <CategoriesManagementPage /> },
                  { path: 'brands-management', element: <BrandsManagementPage /> },
                  { path: 'products/list', element: <ProductsPage /> },
                  { path: 'products/add', element: <AddProductPage /> },
                  { path: 'products/edit/:id', element: <EditProductPage /> },
                  { path: 'categories', element: <CategoriesPage /> },
                  { path: 'categories/edit/:id', element: <EditCategoryPage /> },
                  { path: 'brands', element: <BrandsPage /> },
                  { path: 'brands/edit/:id', element: <EditBrandPage /> },
                  { path: 'settings/taxes', element: <TaxesPage /> },
                ]
              },

              // Admin & Warehouse
              {
                element: <ProtectedRoute allowedRoles={["Admin", "Warehouse"]} />,
                children: [
                  { path: 'inventory-hub', element: <InventoryHubPage /> },
                  { path: 'inventory-alerts', element: <InventoryAlertsPage /> },
                  { path: 'suppliers', element: <SuppliersPage /> },
                  { path: 'purchase-orders', element: <PurchaseInvoicesPage /> },
                  { path: 'purchase-add', element: <AddPurchaseInvoicePage /> },
                  { path: 'purchase-view/:id', element: <PurchaseInvoiceDetailsPage /> },
                ]
              },

              // Admin, Warehouse, Delivery, & OrderVerifier
              {
                element: <ProtectedRoute allowedRoles={["Admin", "Warehouse", "Delivery", "OrderVerifier"]} />,
                children: [
                  { path: 'orders-hub', element: <OrdersHubPage /> },
                  { path: 'orders', element: <OrdersPage /> },
                  { path: 'orders/:id', element: <OrderDetailsPage /> },
                  { path: 'orders/pending', element: <OrdersPage /> },
                  { path: 'orders/completed', element: <OrdersPage /> },
                ]
              },

              { path: 'settings', element: <SettingsHubPage /> },
              { path: 'settings/general', element: <SettingsPage /> },
              { path: 'settings/notifications', element: <SettingsHubPage /> },
              { path: 'shipping', element: <ShippingHubPage /> },
              { path: 'shipping/methods', element: <ShippingMethodsPage /> },
              { path: 'shipping/zones', element: <ShippingZonesPage /> },
              { path: 'shipping/rates', element: <ShippingRatesPage /> },

              { path: 'payments', element: <PaymentsHubPage /> },
              { path: 'payments/methods', element: <PaymentMethodsPage /> },
              { path: 'payments/transactions', element: <PaymentTransactionsPage /> },
            ]
          }
        ]
      },
      { path: '*', element: <NotFoundPage /> }
    ]
  }
])

function App() {
  return (
    <RouterProvider router={Router} />
  )
}

export default App
