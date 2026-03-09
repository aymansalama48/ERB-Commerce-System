# 🖥️ ERB Commerce System — Admin Dashboard Frontend

<div align="center">

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript_5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router_7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)
![Lucide](https://img.shields.io/badge/Lucide_React-F56040?style=for-the-badge&logoColor=white)

**A production-grade React + TypeScript admin dashboard for a full-featured e-commerce back-office system.**

</div>

---

## 📑 Table of Contents

- [Project Overview](#-project-overview)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Technologies Used](#-technologies-used)
- [Pages & Features](#-pages--features)
- [Routing & Access Control](#-routing--access-control)
- [API Layer](#-api-layer)
- [State & Context](#-state--context)
- [Getting Started](#-getting-started)
- [Future Improvements](#-future-improvements)

---

## 🏢 Project Overview

The **ERB Commerce System Dashboard** is a comprehensive, role-based admin frontend built with **React 19** and **TypeScript**. It serves as the complete back-office interface for the ERB e-commerce platform, providing full control over products, orders, inventory, suppliers, shipping, payments, and user management.

The dashboard consumes a **RESTful JSON API** from an ASP.NET Core 10 backend running at `https://localhost:7081`. It is designed with a **role-gated routing system**, **server-side pagination**, a **global loading context**, and **custom CSS** for a premium, responsive UI supporting RTL (Arabic) layout.

---

## 🏛️ Architecture

The frontend follows a **feature-organized, flat-page architecture** with centralized API modules, shared components, and global context:

```
┌──────────────────────────────────────────────────────────────┐
│                  App.tsx (Router + Layouts)                   │
│   Public Layout · Protected Layout · Role-based Guards        │
├──────────────────────────────────────────────────────────────┤
│               Pages (46 pages, feature-organized)            │
│   Hub Pages · CRUD Pages · Detail Pages · Auth Pages         │
├──────────────────────────────────────────────────────────────┤
│               Components (Shared UI Layer)                    │
│   Sidebar · Header · Layout · SearchableSelect · Modals       │
├──────────────────────────────────────────────────────────────┤
│                  API Layer (20 modules)                       │
│   Axios-based · JWT-attached · Centralized ApiConfig          │
├──────────────────────────────────────────────────────────────┤
│               Context (Global State)                          │
│   UserContext (auth) · LoadingContext (global spinner)        │
└──────────────────────────────────────────────────────────────┘
```

### Key Architectural Decisions

| Concern | Implementation |
|---|---|
| **Routing** | React Router v7 with nested layouts and `ProtectedRoute` guards |
| **Authentication** | JWT stored in `localStorage`; attached to all requests via Axios interceptors |
| **Authorization** | Role-based route guards — each route declares `allowedRoles[]` |
| **State Management** | React Context (`UserContext`, `LoadingContext`) — no Redux |
| **Forms** | `react-hook-form` + `zod` / `yup` for validation |
| **HTTP Client** | Axios with a centralized `ApiConfig.ts` (base URL + token interceptor) |
| **Alerts / Dialogs** | SweetAlert2 for confirm dialogs and toast notifications |
| **Styling** | Vanilla CSS (`App.css` + `mobile-responsive.css`) with custom design tokens |
| **Icons** | Lucide React icon library |
| **RTL Support** | Arabic-first layout with RTL-aware CSS and reversed navigation elements |

---

## 📁 Project Structure

```
Frontend_Dashboard_React/
│
├── src/
│   ├── App.tsx                    # Root router + layout definitions
│   ├── App.css                    # Global design system & page styles
│   ├── mobile-responsive.css      # Responsive breakpoints & mobile overrides
│   ├── main.tsx                   # React entry point
│   │
│   ├── Pages/                     # 46 page components
│   │   ├── Auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── ForgotPasswordPage.tsx
│   │   │   └── ResetPasswordPage.tsx
│   │   ├── Dashboard/
│   │   │   └── HomePage.tsx       # Stats cards + recent orders + top categories/brands
│   │   ├── Products/
│   │   │   ├── ProductsHubPage.tsx
│   │   │   ├── ProductsManagementPage.tsx
│   │   │   ├── ProductsPage.tsx
│   │   │   ├── AddProductPage.tsx
│   │   │   └── EditProductPage.tsx
│   │   ├── Categories/
│   │   │   ├── CategoriesManagementPage.tsx
│   │   │   ├── CategoriesPage.tsx
│   │   │   └── EditCategoryPage.tsx
│   │   ├── Brands/
│   │   │   ├── BrandsManagementPage.tsx
│   │   │   ├── BrandsPage.tsx
│   │   │   └── EditBrandPage.tsx
│   │   ├── Orders/
│   │   │   ├── OrdersHubPage.tsx
│   │   │   ├── OrdersPage.tsx
│   │   │   └── OrderDetailsPage.tsx
│   │   ├── Inventory/
│   │   │   ├── InventoryHubPage.tsx
│   │   │   ├── InventoryAlertsPage.tsx
│   │   │   ├── PurchaseInvoicesPage.tsx
│   │   │   ├── AddPurchaseInvoicePage.tsx
│   │   │   ├── PurchaseInvoiceDetailsPage.tsx
│   │   │   └── SuppliersPage.tsx
│   │   ├── Shipping/
│   │   │   ├── ShippingHubPage.tsx
│   │   │   ├── ShippingMethodsPage.tsx
│   │   │   ├── ShippingZonesPage.tsx
│   │   │   └── ShippingRatesPage.tsx
│   │   ├── Payments/
│   │   │   ├── PaymentsHubPage.tsx
│   │   │   ├── PaymentMethodsPage.tsx
│   │   │   └── PaymentTransactionsPage.tsx
│   │   ├── Users/
│   │   │   ├── UsersManagementPage.tsx
│   │   │   ├── UsersListPage.tsx
│   │   │   ├── UserDetailsPage.tsx
│   │   │   └── UsersPermissionsPage.tsx
│   │   ├── Settings/
│   │   │   ├── SettingsHubPage.tsx
│   │   │   ├── SettingsPage.tsx
│   │   │   └── TaxesPage.tsx
│   │   ├── CouponsPage.tsx        # Promo & discount code management
│   │   ├── ContactPage.tsx        # Public contact form
│   │   ├── ContactMessagesPage.tsx# Admin inbox
│   │   ├── ProfilePage.tsx
│   │   ├── AnalyticsPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   └── UnauthorizedPage.tsx
│   │
│   ├── components/                # Shared UI components
│   │   ├── Layout.tsx             # Main dashboard shell (sidebar + header + outlet)
│   │   ├── Sidebar.tsx            # Navigation sidebar
│   │   ├── Header.tsx             # Top header bar
│   │   ├── Footer.tsx
│   │   ├── ProtectedRoute.tsx     # Role-based route guard
│   │   ├── SearchableSelect.tsx   # Reusable async-search dropdown
│   │   ├── ProductSelectionModal.tsx  # Modal for selecting products in invoices
│   │   ├── IconPicker.tsx         # Sub-category icon picker
│   │   ├── MainCategoryIconPicker.tsx # Main category icon picker
│   │   └── ChipLoader.tsx         # Loading chip/spinner
│   │
│   ├── api/                       # Axios API modules (20 files)
│   │   ├── ApiConfig.ts           # Axios instance + JWT interceptor + token helpers
│   │   ├── AuthApi.ts
│   │   ├── ProductApi.ts
│   │   ├── CategoryApi.ts
│   │   ├── BrandApi.ts
│   │   ├── OrderApi.ts
│   │   ├── InventoryApi.ts
│   │   ├── PurchaseInvoiceApi.ts
│   │   ├── SupplierApi.ts
│   │   ├── ShippingApi.ts
│   │   ├── PaymentMethodApi.ts
│   │   ├── PaymentTransactionApi.ts
│   │   ├── CouponApi.ts
│   │   ├── TaxApi.ts
│   │   ├── UserApi.ts
│   │   ├── DashboardApi.ts
│   │   ├── OrderHubApi.ts
│   │   ├── PaymentHubApi.ts
│   │   ├── ContactApi.ts
│   │   └── LookupApi.ts
│   │
│   └── context/                   # React Context providers
│       ├── UserContext.tsx         # Auth state: user info, roles, login/logout
│       └── LoadingContext.tsx      # Global loading overlay state
│
├── public/                        # Static assets & images (logos, icons)
├── index.html                     # HTML entry point
├── vite.config.ts                 # Vite build configuration
├── tsconfig.json                  # TypeScript configuration
├── package.json
└── .gitignore
```

---

## 🛠️ Technologies Used

| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.2.0 | UI framework |
| **TypeScript** | ~5.9.3 | Type safety |
| **Vite** | 7.2.4 | Build tool & dev server |
| **React Router DOM** | 7.10.1 | Client-side routing & nested layouts |
| **Axios** | 1.13.2 | HTTP client |
| **React Hook Form** | 7.68.0 | Performant form handling |
| **Zod** | 4.2.1 | Schema-based form validation |
| **Yup** | 1.7.1 | Schema validation (legacy forms) |
| **@hookform/resolvers** | 5.2.2 | RHF ↔ Zod/Yup integration |
| **Formik** | 2.4.9 | Form state (used in some pages) |
| **Lucide React** | 0.563.0 | Icon library |
| **SweetAlert2** | 11.26.4 | Confirm dialogs & toast alerts |
| **TypeScript ESLint** | 8.46.4 | Linting |

---

## 📄 Pages & Features

### 🔐 Authentication
- **Login** — JWT-based login with email and password
- **Forgot Password** — Email-based password reset flow
- **Reset Password** — Token-validated password reset form
- **Register** — Admin-only staff account creation (from within the dashboard)

### 📊 Dashboard (Home)
- Summary stat cards: Total Sales, Total Orders, Total Products, Total Customers
- Month-over-month trend percentages per KPI
- Recent orders table (last 5 orders)
- Top categories by revenue (with trend indicators)
- Top brands by revenue

### 📦 Product Management
- `ProductsHubPage` — Hub landing with product statistics overview
- `ProductsManagementPage` — Management aggregation page
- `ProductsPage` — Paginated product list with advanced filters (name/SKU, category, brand, price range, stock status, date range, active status)
- `AddProductPage` — Multi-step product creation: main info → variants (SKU, color, price, stock, discount, images) → variant properties
- `EditProductPage` — Full product editing including variant CRUD, image gallery management, and property editing

### 🗂️ Categories & Brands
- `CategoriesManagementPage` — Management hub for categories
- `CategoriesPage` — Main & sub-category CRUD with custom icon pickers
- `EditCategoryPage` — Full category edit with icon, image, and sub-category management
- `BrandsManagementPage` — Management hub for brands
- `BrandsPage` — Brand list with creation / inline editing
- `EditBrandPage` — Full brand edit with image and sub-category assignment

### 🛒 Order Management
- `OrdersHubPage` — Hub landing with order statistics (by status breakdown)
- `OrdersPage` — Paginated order list with role-based filtering
- `OrderDetailsPage` — Full order detail: items, payment, shipping info, staff assignment, status history timeline, and role-appropriate action buttons for the full order state machine

### 🏭 Inventory & Purchasing
- `InventoryHubPage` — Hub with inventory KPIs (supplier count, invoice count, total purchases)
- `InventoryAlertsPage` — Low-stock and out-of-stock alerts per variant
- `PurchaseInvoicesPage` — Paginated invoice list with role-based filtering
- `AddPurchaseInvoicePage` — Create purchase invoice with supplier search, product selection modal, and line items; stock is auto-incremented on save
- `PurchaseInvoiceDetailsPage` — Full invoice detail view with items
- `SuppliersPage` — Supplier CRUD

### 🚚 Shipping
- `ShippingHubPage` — Hub with shipping overview statistics
- `ShippingMethodsPage` — Shipping carrier CRUD (name, logo, estimated days, base cost)
- `ShippingZonesPage` — Geographic zone CRUD
- `ShippingRatesPage` — Rate matrix (Method × Zone) with server-side search

### 💳 Payments
- `PaymentsHubPage` — Hub with payment statistics
- `PaymentMethodsPage` — Payment method configuration (Cash, Visa, Wallet, etc.)
- `PaymentTransactionsPage` — Paginated transaction log with filter-nav from summary cards and "View Details" drill-down

### 🏷️ Coupons
- `CouponsPage` — Full coupon/promo code management: create, edit, soft-delete, filter by status / expiry / usage, and statistics summary cards

### 👥 User Management
- `UsersManagementPage` — Management hub with user statistics
- `UsersListPage` — Paginated user list with filters (search, role, active status, staff-only, today's registrations)
- `UserDetailsPage` — Full user profile with role info and account management
- `RegisterPage` — Admin-only new staff registration form

### ⚙️ Settings
- `SettingsHubPage` — Settings landing hub
- `TaxesPage` — Tax rate CRUD
- `SettingsPage` — General settings placeholder

### 📧 Contact
- `ContactPage` — Public contact form (anonymous submission)
- `ContactMessagesPage` — Admin inbox for received contact messages

### 👤 Profile
- `ProfilePage` — View and edit own profile, update profile image, change password

---

## 🔒 Routing & Access Control

The router is defined in `App.tsx` using React Router v7 with nested route groups and `ProtectedRoute` guards. Access is controlled by checking allowed roles from `UserContext`.

```
Public Routes (no auth)
├── /login
├── /unauthorized
├── /contact
├── /forgot-password
└── /reset-password

Protected Routes (any authenticated role)
├── /                        → HomePage
├── /profile                 → ProfilePage
│
├── [Admin only]
│   ├── /users-management/**
│   ├── /coupons
│   ├── /messages
│   └── /analytics
│
├── [Admin, ProductManager]
│   ├── /products-hub, /products-management
│   ├── /products/list, /products/add, /products/edit/:id
│   ├── /categories/**, /brands/**
│   └── /settings/taxes
│
├── [Admin, Warehouse]
│   ├── /inventory-hub, /inventory-alerts
│   ├── /suppliers
│   └── /purchase-orders, /purchase-add, /purchase-view/:id
│
├── [Admin, Warehouse, Delivery, OrderVerifier]
│   ├── /orders-hub
│   └── /orders, /orders/:id
│
└── [All authenticated roles]
    ├── /shipping/**
    ├── /payments/**
    └── /settings/**
```

---

## 🌐 API Layer

All API calls are made via Axios modules in `src/api/`. The `ApiConfig.ts` module sets up:
- **Base URL**: `https://localhost:7081/api/`
- **JWT Interceptor**: Automatically attaches `Authorization: Bearer <token>` from `localStorage` to every outgoing request
- **Token helpers**: `saveToken()`, `getToken()`, `removeToken()`, `getUserFromToken()`, `isTokenValid()`

Each domain has its own API module:

| Module | API Domain |
|---|---|
| `AuthApi.ts` | `/Account` — login, profile, password, register |
| `ProductApi.ts` | `/Product`, `/ProductVariant`, `/ProductImage` |
| `CategoryApi.ts` | `/MainCategory`, `/SupCategory` |
| `BrandApi.ts` | `/Brand` |
| `OrderApi.ts` | `/Orders` |
| `InventoryApi.ts` | `/InventoryHub` |
| `PurchaseInvoiceApi.ts` | `/PurchaseInvoice` |
| `SupplierApi.ts` | `/Supplier` |
| `ShippingApi.ts` | `/ShippingMethods`, `/ShippingZones`, `/ShippingRates` |
| `PaymentMethodApi.ts` | `/PaymentMethods` |
| `PaymentTransactionApi.ts` | `/PaymentTransactions` |
| `CouponApi.ts` | `/DiscountCode` |
| `TaxApi.ts` | `/Tax` |
| `UserApi.ts` | `/UserManagement` |
| `DashboardApi.ts` | `/Dashboard` |
| `OrderHubApi.ts` | `/OrderHub` |
| `PaymentHubApi.ts` | `/PaymentHub` |
| `ContactApi.ts` | `/ContactMessages` |
| `LookupApi.ts` | `/lookups` — shared dropdown data |

---

## 🔄 State & Context

| Context | Provided By | Purpose |
|---|---|---|
| **UserContext** | `UserContext.tsx` | Stores decoded JWT user info (id, name, roles), exposes `login()` / `logout()` |
| **LoadingContext** | `LoadingContext.tsx` | Global `isLoading` flag + `setIsLoading()` for page-level loading overlays |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js 18+](https://nodejs.org/)
- [npm](https://www.npmjs.com/) (bundled with Node.js)
- The **ERB Backend API** running at `https://localhost:7081` (see `Backend/README.md`)

### 1. Clone the Repository

```bash
git clone https://github.com/aymansalama48/ERB-Commerce-System.git
cd ERB-Commerce-System/Frontend_Dashboard_React
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure the API Base URL

The API base URL is set in `src/api/ApiConfig.ts`. By default it points to `https://localhost:7081/api/`. If your backend runs on a different port, update it there:

```typescript
const API_BASE_URL = 'https://localhost:7081/api/';
```

### 4. Run the Development Server

```bash
npm run dev
```

The dashboard will be available at:
- **http://localhost:5173**

> The backend CORS policy is pre-configured to allow requests from `http://localhost:5173`.

### 5. Login

Use the admin credentials you created via the backend's `/api/Account/register` endpoint. The dashboard will redirect you to `/login` if no valid JWT is found.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Type-check + production build |
| `npm run lint` | Run ESLint on the project |
| `npm run preview` | Preview the production build locally |

---

## 🔮 Future Improvements

| Feature | Status | Notes |
|---|---|---|
| **Dark Mode** | ❌ Not implemented | CSS variables are structured to support theme switching |
| **Internationalization (i18n)** | ❌ Not implemented | UI is Arabic-first; full i18n library not integrated |
| **Real-time Notifications** | ❌ Not implemented | No WebSocket / SignalR integration yet |
| **Analytics / Charts** | ❌ Placeholder | `AnalyticsPage` is a stub; no charting library integrated |
| **Customer-Facing Order Tracking** | ❌ Not implemented | Admin-only; no customer portal |
| **E2E / Unit Tests** | ❌ Not implemented | No test framework configured |
| **Docker / Containerization** | ❌ Not implemented | No `Dockerfile` present |
| **State Management Library** | ❌ Not used | Context API is sufficient; Redux/Zustand not needed yet |
| **PWA Support** | ❌ Not implemented | No service worker configured |
| **Image CDN** | ❌ Not implemented | Images served directly from backend's `wwwroot/uploads` |

---

## 📄 License

This project is for educational and portfolio purposes.

---

<div align="center">

**Built with ❤️ by Ayman Salama**

</div>
