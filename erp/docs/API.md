# ERP Platform - REST API Documentation

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Request/Response Format](#requestresponse-format)
4. [Error Handling](#error-handling)
5. [Pagination and Filtering](#pagination-and-filtering)
6. [Rate Limiting](#rate-limiting)
7. [API Endpoints by Module](#api-endpoints-by-module)

---

## 1. Overview

### Base URL

```
Production: https://api.erp-platform.com/api/v1
Staging:    https://staging-api.erp-platform.com/api/v1
Local:      http://localhost:3000/api/v1
```

### API Versioning

The API uses URL-based versioning (`/api/v1/`, `/api/v2/`). Breaking changes require a new version.
Non-breaking additions (new fields, new endpoints) are added to the current version.

### Content Type

All requests and responses use `application/json` unless explicitly stated (file uploads use `multipart/form-data`).

### Required Headers

| Header | Description | Required |
|--------|-------------|----------|
| `Authorization` | Bearer token: `Bearer <access_token>` | Yes (except auth endpoints) |
| `Content-Type` | `application/json` | Yes (for POST/PUT/PATCH) |
| `X-Tenant-Id` | Tenant UUID (auto-resolved from JWT in most cases) | Optional |
| `X-Request-Id` | Client-generated UUID for request tracing | Optional |
| `Accept-Language` | Locale: `ru`, `uz`, `en` | Optional (default: `ru`) |

---

## 2. Authentication

### Login

```
POST /api/v1/auth/login
```

**Request:**
```json
{
  "email": "user@company.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 900,
  "user": {
    "id": "uuid",
    "email": "user@company.com",
    "first_name": "John",
    "last_name": "Doe",
    "roles": ["admin"],
    "tenant_id": "uuid",
    "tenant_name": "Company LLC"
  }
}
```

### Register (Tenant Signup)

```
POST /api/v1/auth/register
```

**Request:**
```json
{
  "email": "admin@newcompany.com",
  "password": "securePassword123",
  "first_name": "Admin",
  "last_name": "User",
  "company_name": "New Company LLC",
  "phone": "+998901234567"
}
```

### Refresh Token

```
POST /api/v1/auth/refresh
```

**Request:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Logout

```
POST /api/v1/auth/logout
```

Invalidates the current refresh token.

### Password Reset

```
POST /api/v1/auth/forgot-password
POST /api/v1/auth/reset-password
```

### Change Password

```
POST /api/v1/auth/change-password
```

**Request:**
```json
{
  "current_password": "oldPassword",
  "new_password": "newSecurePassword123"
}
```

---

## 3. Request/Response Format

### Successful Response

```json
{
  "data": { ... },
  "meta": {
    "request_id": "req_uuid",
    "timestamp": "2024-01-15T10:30:00.000Z"
  }
}
```

### List Response (Paginated)

```json
{
  "data": [ ... ],
  "meta": {
    "total": 150,
    "page": 1,
    "per_page": 20,
    "total_pages": 8,
    "has_next": true,
    "has_prev": false
  }
}
```

### Create/Update Response

Returns the created/updated resource with HTTP 201 (create) or 200 (update).

---

## 4. Error Handling

### Error Response Format

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "must be a valid email",
      "code": "INVALID_FORMAT"
    },
    {
      "field": "password",
      "message": "must be at least 8 characters",
      "code": "TOO_SHORT"
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/api/v1/auth/register",
  "request_id": "req_abc123"
}
```

### HTTP Status Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET, PUT, PATCH, DELETE |
| 201 | Created | Successful POST (resource created) |
| 204 | No Content | Successful DELETE (no body) |
| 400 | Bad Request | Validation errors, malformed request |
| 401 | Unauthorized | Missing/invalid/expired token |
| 403 | Forbidden | Valid token but insufficient permissions |
| 404 | Not Found | Resource does not exist or not accessible |
| 409 | Conflict | Duplicate key, concurrent modification |
| 422 | Unprocessable Entity | Business logic violation |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |

### Business Error Codes

| Code | Description |
|------|-------------|
| `INSUFFICIENT_STOCK` | Not enough stock to complete operation |
| `BUDGET_EXCEEDED` | Transaction exceeds budget limit |
| `SESSION_CLOSED` | POS session already closed |
| `DUPLICATE_SKU` | Product SKU already exists |
| `APPROVAL_REQUIRED` | Operation requires manager approval |
| `TENANT_SUSPENDED` | Tenant account is suspended |
| `SUBSCRIPTION_EXPIRED` | Tenant subscription has expired |

---

## 5. Pagination and Filtering

### Pagination Parameters

| Parameter | Default | Max | Description |
|-----------|---------|-----|-------------|
| `page` | 1 | - | Page number |
| `per_page` | 20 | 100 | Items per page |
| `sort` | `created_at` | - | Sort field |
| `order` | `desc` | - | Sort order: `asc` or `desc` |

### Filtering

Filters are passed as query parameters:

```
GET /api/v1/products?status=active&category_id=uuid&min_price=1000&max_price=50000
GET /api/v1/sales?date_from=2024-01-01&date_to=2024-01-31&seller_id=uuid
GET /api/v1/customers?search=john&loyalty_tier=gold&sort=total_purchases&order=desc
```

### Search

Full-text search across relevant fields:

```
GET /api/v1/products?search=iphone case
GET /api/v1/customers?search=+998901234567
```

### Field Selection

Request only specific fields to reduce payload:

```
GET /api/v1/products?fields=id,name,sku,selling_price,quantity
```

### Include Relations

Eager-load related entities:

```
GET /api/v1/products/uuid?include=category,variants,images
GET /api/v1/sales/uuid?include=items,customer,seller
```

---

## 6. Rate Limiting

### Rate Limit Headers

Every response includes rate limit information:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705312260
X-RateLimit-Policy: 100;w=60
```

### Rate Limit Tiers

| Endpoint Group | Limit | Window | Burst |
|---------------|-------|--------|-------|
| General API | 100 req | 1 min | 20 |
| Auth endpoints | 20 req | 1 min | 5 |
| File uploads | 30 req | 1 min | 5 |
| Reports/exports | 10 req | 1 min | 2 |
| WebSocket connections | 5 | per user | - |

### Per-Tenant Limits

| Plan | Requests/min | Concurrent | Storage |
|------|-------------|------------|---------|
| Trial | 60 | 3 | 1GB |
| Starter | 300 | 10 | 10GB |
| Business | 1000 | 50 | 100GB |
| Enterprise | 5000 | 200 | Unlimited |

---

## 7. API Endpoints by Module

### Auth Module

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/auth/login` | Login with email/password | No |
| POST | `/auth/register` | Register new tenant | No |
| POST | `/auth/refresh` | Refresh access token | No |
| POST | `/auth/logout` | Invalidate refresh token | Yes |
| POST | `/auth/forgot-password` | Request password reset | No |
| POST | `/auth/reset-password` | Reset password with token | No |
| POST | `/auth/change-password` | Change current password | Yes |
| GET | `/auth/me` | Get current user profile | Yes |
| PATCH | `/auth/me` | Update current user profile | Yes |
| GET | `/auth/sessions` | List active sessions | Yes |
| DELETE | `/auth/sessions/:id` | Revoke a session | Yes |

### Users Module (Admin)

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| GET | `/users` | List tenant users | users.read |
| POST | `/users` | Create user | users.create |
| GET | `/users/:id` | Get user details | users.read |
| PATCH | `/users/:id` | Update user | users.update |
| DELETE | `/users/:id` | Deactivate user | users.delete |
| POST | `/users/:id/roles` | Assign role to user | users.manage |
| DELETE | `/users/:id/roles/:roleId` | Remove role from user | users.manage |

### Products Module

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| GET | `/products` | List products (paginated, filterable) | products.read |
| POST | `/products` | Create product | products.create |
| GET | `/products/:id` | Get product details | products.read |
| PATCH | `/products/:id` | Update product | products.update |
| DELETE | `/products/:id` | Soft delete product | products.delete |
| POST | `/products/:id/variants` | Add variant | products.update |
| PATCH | `/products/:id/variants/:vid` | Update variant | products.update |
| DELETE | `/products/:id/variants/:vid` | Delete variant | products.update |
| POST | `/products/:id/images` | Upload image | products.update |
| DELETE | `/products/:id/images/:imgId` | Delete image | products.update |
| GET | `/products/categories` | List categories | products.read |
| POST | `/products/categories` | Create category | products.create |
| PATCH | `/products/categories/:id` | Update category | products.update |
| DELETE | `/products/categories/:id` | Delete category | products.delete |
| GET | `/products/price-lists` | List price lists | products.read |
| POST | `/products/price-lists` | Create price list | products.create |
| GET | `/products/export` | Export products CSV | products.export |
| POST | `/products/import` | Import products CSV | products.create |

### Warehouse Module

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| GET | `/warehouses` | List warehouses | warehouse.read |
| POST | `/warehouses` | Create warehouse | warehouse.create |
| GET | `/warehouses/:id` | Get warehouse details | warehouse.read |
| PATCH | `/warehouses/:id` | Update warehouse | warehouse.update |
| GET | `/warehouses/:id/stock` | Get stock in warehouse | warehouse.read |
| GET | `/stock` | Get all stock (cross-warehouse) | warehouse.read |
| GET | `/stock/:productId` | Get stock for product | warehouse.read |
| POST | `/inventory/movements` | Create stock movement | warehouse.manage |
| GET | `/inventory/movements` | List movements | warehouse.read |
| GET | `/inventory/movements/:id` | Get movement details | warehouse.read |
| POST | `/inventory/transfer` | Transfer between warehouses | warehouse.manage |
| POST | `/inventory/adjustment` | Stock count adjustment | warehouse.manage |
| GET | `/inventory/alerts` | Low stock alerts | warehouse.read |

### POS Module

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| GET | `/pos/terminals` | List terminals | pos.read |
| POST | `/pos/terminals` | Create terminal | pos.manage |
| POST | `/pos/sessions/open` | Open cashier session | pos.create |
| POST | `/pos/sessions/close` | Close cashier session | pos.create |
| GET | `/pos/sessions/current` | Get current session | pos.read |
| POST | `/pos/sales` | Create sale | pos.create |
| GET | `/pos/sales` | List sales | pos.read |
| GET | `/pos/sales/:id` | Get sale details | pos.read |
| POST | `/pos/sales/:id/return` | Process return | pos.create |
| GET | `/pos/sales/:id/receipt` | Get/print receipt | pos.read |
| GET | `/pos/reports/daily` | Daily sales report | pos.read |
| GET | `/pos/reports/session/:id` | Session report | pos.read |

### CRM Module

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| GET | `/customers` | List customers | crm.read |
| POST | `/customers` | Create customer | crm.create |
| GET | `/customers/:id` | Get customer details | crm.read |
| PATCH | `/customers/:id` | Update customer | crm.update |
| DELETE | `/customers/:id` | Delete customer | crm.delete |
| GET | `/customers/:id/history` | Purchase history | crm.read |
| GET | `/customers/:id/interactions` | Interaction history | crm.read |
| POST | `/customers/:id/interactions` | Log interaction | crm.create |
| GET | `/customers/:id/loyalty` | Loyalty transactions | crm.read |
| POST | `/customers/:id/loyalty/adjust` | Adjust loyalty points | crm.manage |
| GET | `/leads` | List leads | crm.read |
| POST | `/leads` | Create lead | crm.create |
| PATCH | `/leads/:id` | Update lead | crm.update |
| PATCH | `/leads/:id/stage` | Move lead to stage | crm.update |
| GET | `/crm/pipeline` | Pipeline overview | crm.read |
| GET | `/tasks` | List tasks | crm.read |
| POST | `/tasks` | Create task | crm.create |
| PATCH | `/tasks/:id` | Update task | crm.update |

### Purchasing Module

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| GET | `/suppliers` | List suppliers | purchasing.read |
| POST | `/suppliers` | Create supplier | purchasing.create |
| GET | `/suppliers/:id` | Get supplier details | purchasing.read |
| PATCH | `/suppliers/:id` | Update supplier | purchasing.update |
| GET | `/purchase-orders` | List POs | purchasing.read |
| POST | `/purchase-orders` | Create PO | purchasing.create |
| GET | `/purchase-orders/:id` | Get PO details | purchasing.read |
| PATCH | `/purchase-orders/:id` | Update PO | purchasing.update |
| POST | `/purchase-orders/:id/approve` | Approve PO | purchasing.approve |
| POST | `/purchase-orders/:id/receive` | Record goods receipt | purchasing.manage |
| POST | `/purchase-orders/:id/cancel` | Cancel PO | purchasing.manage |
| GET | `/suppliers/:id/debts` | Supplier debts | purchasing.read |
| POST | `/suppliers/:id/payments` | Record payment | purchasing.manage |

### Finance Module

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| GET | `/finance/accounts` | List accounts | finance.read |
| POST | `/finance/accounts` | Create account | finance.create |
| GET | `/finance/transactions` | List transactions | finance.read |
| POST | `/finance/transactions` | Create transaction | finance.create |
| GET | `/finance/categories` | Transaction categories | finance.read |
| GET | `/finance/debts` | Customer debts | finance.read |
| POST | `/finance/debts/:id/payments` | Record debt payment | finance.manage |
| GET | `/finance/reports/profit-loss` | P&L report | finance.read |
| GET | `/finance/reports/balance-sheet` | Balance sheet | finance.read |
| GET | `/finance/reports/cash-flow` | Cash flow report | finance.read |
| GET | `/finance/budgets` | List budgets | finance.read |
| POST | `/finance/budgets` | Create budget | finance.create |
| GET | `/finance/tax` | Tax records | finance.read |

### Manufacturing Module

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| GET | `/manufacturing/bom` | List BOMs | manufacturing.read |
| POST | `/manufacturing/bom` | Create BOM | manufacturing.create |
| GET | `/manufacturing/bom/:id` | Get BOM details | manufacturing.read |
| PATCH | `/manufacturing/bom/:id` | Update BOM | manufacturing.update |
| GET | `/manufacturing/orders` | List production orders | manufacturing.read |
| POST | `/manufacturing/orders` | Create production order | manufacturing.create |
| PATCH | `/manufacturing/orders/:id` | Update order status | manufacturing.update |
| POST | `/manufacturing/orders/:id/start` | Start production | manufacturing.manage |
| POST | `/manufacturing/orders/:id/complete` | Complete production | manufacturing.manage |
| GET | `/manufacturing/orders/:id/logs` | Production logs | manufacturing.read |

### HR Module

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| GET | `/hr/employees` | List employees | hr.read |
| POST | `/hr/employees` | Create employee | hr.create |
| GET | `/hr/employees/:id` | Get employee details | hr.read |
| PATCH | `/hr/employees/:id` | Update employee | hr.update |
| GET | `/hr/departments` | List departments | hr.read |
| POST | `/hr/departments` | Create department | hr.create |
| GET | `/hr/attendance` | List attendance | hr.read |
| POST | `/hr/attendance/check-in` | Record check-in | hr.create |
| POST | `/hr/attendance/check-out` | Record check-out | hr.create |
| GET | `/hr/payroll` | List payroll records | hr.read |
| POST | `/hr/payroll` | Generate payroll | hr.manage |
| POST | `/hr/payroll/:id/approve` | Approve payroll | hr.approve |
| GET | `/hr/leave-requests` | List leave requests | hr.read |
| POST | `/hr/leave-requests` | Submit leave request | hr.create |
| POST | `/hr/leave-requests/:id/approve` | Approve/reject | hr.approve |

### Notifications Module

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| GET | `/notifications` | List user notifications | Yes |
| PATCH | `/notifications/:id/read` | Mark as read | Yes |
| POST | `/notifications/read-all` | Mark all as read | Yes |
| GET | `/notifications/preferences` | Get preferences | Yes |
| PATCH | `/notifications/preferences` | Update preferences | Yes |
| GET | `/notifications/unread-count` | Unread count | Yes |

### Files Module

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| POST | `/files/upload` | Upload file | files.create |
| GET | `/files/:id` | Get file metadata | files.read |
| GET | `/files/:id/download` | Download file | files.read |
| DELETE | `/files/:id` | Delete file | files.delete |
| GET | `/files/:id/thumbnail` | Get thumbnail | files.read |

### Analytics Module

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| GET | `/analytics/dashboard` | Dashboard stats | analytics.read |
| GET | `/analytics/sales` | Sales analytics | analytics.read |
| GET | `/analytics/inventory` | Inventory analytics | analytics.read |
| GET | `/analytics/customers` | Customer analytics | analytics.read |
| GET | `/analytics/finance` | Financial analytics | analytics.read |
| POST | `/analytics/reports/generate` | Generate custom report | analytics.create |
| GET | `/analytics/reports` | List saved reports | analytics.read |

### Admin Module

| Method | Path | Description | Permission |
|--------|------|-------------|------------|
| GET | `/admin/tenant` | Get tenant settings | admin.read |
| PATCH | `/admin/tenant` | Update tenant settings | admin.manage |
| GET | `/admin/roles` | List roles | admin.read |
| POST | `/admin/roles` | Create role | admin.manage |
| PATCH | `/admin/roles/:id` | Update role | admin.manage |
| GET | `/admin/audit-logs` | View audit logs | admin.read |
| GET | `/admin/system/health` | System health | admin.read |
| POST | `/admin/data/export` | Export tenant data | admin.manage |

---

## WebSocket Events

### Connection

```javascript
const socket = io('wss://api.erp-platform.com', {
  auth: { token: 'Bearer <access_token>' },
  query: { tenant_id: 'uuid' }
});
```

### Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `notification.new` | Server -> Client | New notification received |
| `stock.updated` | Server -> Client | Stock level changed |
| `sale.completed` | Server -> Client | New sale completed (for dashboard) |
| `pos.session.updated` | Server -> Client | POS session state changed |
| `sync.progress` | Server -> Client | Integration sync progress |
| `user.typing` | Bidirectional | User is typing (for chat/notes) |
