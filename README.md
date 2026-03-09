# 🛒 ERB Commerce System

<div align="center">

![.NET](https://img.shields.io/badge/.NET_10-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript_5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL_Server-CC2927?style=for-the-badge&logo=microsoftsqlserver&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_7-646CFF?style=for-the-badge&logo=vite&logoColor=white)

**A full-stack, production-grade e-commerce back-office system.**  
ASP.NET Core 10 REST API · React 19 + TypeScript Admin Dashboard

</div>

---

## 📑 Table of Contents

- [System Overview](#-system-overview)
- [Repository Structure](#-repository-structure)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Key Features](#-key-features)
- [Getting Started](#-getting-started)
  - [Backend Setup](#1-backend-setup)
  - [Frontend Setup](#2-frontend-setup)
- [User Roles](#-user-roles)
- [Documentation](#-documentation)
- [Future Improvements](#-future-improvements)

---

## 🏢 System Overview

**ERB Commerce System** is a complete e-commerce back-office platform consisting of two main parts:

| Part | Technology | Description |
|---|---|---|
| **Backend API** | ASP.NET Core 10 | RESTful Admin API — business logic, database, authentication |
| **Admin Dashboard** | React 19 + TypeScript | Web-based admin dashboard consuming the API |

Together they provide a fully operational admin panel for managing products, orders, inventory, suppliers, shipping, payments, and users — all secured with role-based access control.

---

## 📁 Repository Structure

```
ERB-Commerce-System/
│
├── Backend/                        # ASP.NET Core 10 Backend (3-Layer Architecture)
│   ├── Domains/                    # Domain / Data Layer — entities, enums
│   ├── BL/                         # Business Logic Layer — services, EF Core, migrations
│   └── E Commerce/                 # Presentation Layer — controllers, middleware, JWT
│
├── Frontend_Dashboard_React/       # React 19 + TypeScript Admin Dashboard
│   ├── src/
│   │   ├── Pages/                  # 46 page components
│   │   ├── components/             # Shared UI components
│   │   ├── api/                    # Axios API modules
│   │   └── context/                # React Context (auth, loading)
│   └── public/                     # Static assets
│
└── README.md                       # ← You are here
```

> **Detailed documentation** for each part:
> - 📖 [Backend README](./Backend/README.md)
> - 📖 [Frontend README](./Frontend_Dashboard_React/README.md)

---

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| **.NET / ASP.NET Core** | 10.0 | Web API framework |
| **Entity Framework Core** | 10.0.2 | ORM with Code-First migrations |
| **ASP.NET Core Identity** | 10.0.2 | User & role management |
| **JWT Bearer Auth** | 10.0.2 | Stateless token authentication |
| **SQL Server** | — | Primary relational database |
| **Serilog** | 10.0.0 | Structured logging with file sink |
| **Swagger / OpenAPI** | 10.1.4 | API documentation (dev only) |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.2.0 | UI framework |
| **TypeScript** | ~5.9.3 | Static typing |
| **Vite** | 7.2.4 | Build tool & dev server |
| **React Router DOM** | 7.10.1 | Client-side routing |
| **Axios** | 1.13.2 | HTTP client |
| **React Hook Form + Zod** | 7 + 4 | Form handling & validation |
| **Lucide React** | 0.563.0 | Icons |
| **SweetAlert2** | 11.26.4 | Dialogs & toast notifications |

---

## 🏛️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│               React 19 Admin Dashboard (Vite)                   │
│         http://localhost:5173  ·  TypeScript + CSS              │
│                                                                 │
│  Pages (46) · Components · Axios API Layer · React Context      │
└────────────────────────┬────────────────────────────────────────┘
                         │  HTTPS REST (JSON)
                         │  JWT Bearer Token
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│            ASP.NET Core 10 Web API (Presentation)              │
│         https://localhost:7081  ·  Swagger available           │
│                                                                 │
│  Controllers · JWT Middleware · CORS · Serilog · ExceptionMW   │
└────────────────────────┬────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────────┐
│              Business Logic Layer (BL)                          │
│  ClsProduct · ClsOrder · ClsInventory · ClsShipping · …        │
│  OperationResult<T> · PagedResult<T> · Services                │
└────────────────────────┬────────────────────────────────────────┘
                         │  EF Core 10
┌────────────────────────▼────────────────────────────────────────┐
│              SQL Server Database                                │
│  ~25 tables · Soft Delete · Audit Trails · Indexes             │
│  Code-First Migrations · Global Query Filters                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## ✅ Key Features

### 🔐 Authentication & Security
- JWT Bearer tokens with Security Stamp validation (invalidated on password change)
- Account lockout after 5 failed login attempts
- Email-based password reset flow
- Role-based route protection on both frontend and backend

### 📦 Product Management
- Full CRUD for bilingual products (Arabic + English)
- Multi-variant support (SKU, color, price, stock, discount, images)
- Dynamic variant properties (key-value pairs)
- Automatic price calculation: `FinalPrice = (Price × (1 − Discount%)) × (1 + Tax%)`
- Advanced filtering: search, category, brand, price range, stock status

### 🛒 Order Management
- Full 10-state order lifecycle state machine enforced server-side
- Role-gated transitions (each role can only perform their allowed actions)
- Automatic payment status sync on delivery / delivery failure
- Immutable order history log per status transition

### 🏭 Inventory & Purchasing
- Real-time low-stock and out-of-stock alerts
- Purchase invoices with automatic stock increment/decrement
- Supplier management

### 🚚 Shipping & Payments
- Configurable shipping methods, zones, and rate matrix
- Payment method configuration
- Full transaction log with drill-down

### 📊 Dashboards & Hubs
- Home dashboard with KPI cards and month-over-month trends
- Dedicated hub pages: Orders, Inventory, Products, Payments, Shipping

### 👥 User Management
- 5 roles: Admin, OrderVerifier, Warehouse, Delivery, Customer
- User listing with filters, profile view, activate/deactivate

---

## 🚀 Getting Started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [SQL Server](https://www.microsoft.com/en-us/sql-server/sql-server-downloads)
- [Node.js 18+](https://nodejs.org/) with npm

---

### 1. Backend Setup

```bash
# Clone the repository
git clone https://github.com/aymansalama48/ERB-Commerce-System.git
cd ERB-Commerce-System/Backend
```

**Configure `E Commerce/appsettings.json`:**

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=YOUR_SERVER;Database=E_Commerce;Trusted_Connection=True;TrustServerCertificate=True;"
},
"JWT": {
  "Key": "YOUR_STRONG_SECRET_KEY_MIN_32_CHARS!@#$",
  "Issuer": "https://localhost:7081",
  "Audience": "https://localhost:5173"
}
```

**Apply database migrations:**

```bash
dotnet ef database update --project BL --startup-project "E Commerce"
```

**Run the API:**

```bash
cd "Backend/E Commerce"
dotnet run
```

API available at: **`https://localhost:7081`** | Swagger: **`https://localhost:7081/swagger`**

**Create the first admin user:**

```http
POST https://localhost:7081/api/Account/register
Content-Type: application/json

{
  "firstName": "Admin",
  "lastName": "User",
  "email": "admin@example.com",
  "password": "Admin@12345",
  "role": "Admin"
}
```

---

### 2. Frontend Setup

```bash
cd ERB-Commerce-System/Frontend_Dashboard_React
npm install
npm run dev
```

Dashboard available at: **`http://localhost:5173`**

> The backend is pre-configured with CORS for `http://localhost:5173`.

---

## 👤 User Roles

| Role | Main Responsibilities |
|---|---|
| **Admin** | Full access — all features, user management, override any order status |
| **OrderVerifier** | Review and confirm pending orders, cancel orders |
| **Warehouse** | Process confirmed orders, mark ready for shipping, assign delivery agents |
| **Delivery** | Pick up shipped orders, confirm delivery or report failure |
| **Customer** | Own orders and profile only (separate customer flow, not yet exposed) |

---

## 📖 Documentation

Each sub-project has its own detailed README:

| Document | Description |
|---|---|
| [Backend/README.md](./Backend/README.md) | Full backend docs: architecture, DB design, all API endpoints, entities, order lifecycle |
| [Frontend_Dashboard_React/README.md](./Frontend_Dashboard_React/README.md) | Full frontend docs: project structure, all pages, routing map, API modules, context |

---

## 🔮 Future Improvements

| Feature | Status |
|---|---|
| Online Payment Gateway (Stripe / Paymob) | ❌ Not implemented |
| Customer-Facing API & Storefront | ❌ Not implemented |
| Real-time Notifications (SignalR) | ❌ Not implemented |
| Analytics & Charts Dashboard | ❌ Placeholder only |
| Docker / docker-compose | ❌ Not implemented |
| JWT Refresh Token | ❌ Not implemented |
| Unit & Integration Tests | ❌ Not implemented |
| Image CDN / Cloud Storage | ❌ Local file system only |
| Dark Mode | ❌ Not implemented |
| PWA Support | ❌ Not implemented |

---

## 📄 License

This project is for educational and portfolio purposes.

---

<div align="center">

**Built with ❤️ by Ayman Salama**

</div>
