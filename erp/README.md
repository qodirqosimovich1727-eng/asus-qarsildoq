# ERP Platform

> Enterprise Resource Planning platform for Small and Medium Enterprises (SMEs), built with modern technologies and designed for multi-tenant SaaS deployment.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue.svg)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10.x-red.svg)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue.svg)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Available Scripts](#available-scripts)
- [API Documentation](#api-documentation)
- [Environment Variables](#environment-variables)
- [Module Descriptions](#module-descriptions)
- [Database](#database)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

ERP Platform is a comprehensive, modular enterprise resource planning solution designed for small and medium businesses. It provides a unified platform for managing all aspects of business operations including inventory, sales, CRM, finance, manufacturing, and human resources.

The system is built as a **multi-tenant SaaS** application, allowing multiple organizations to operate on the same infrastructure while maintaining strict data isolation and customization options per tenant.

### Target Market

- Retail businesses with multiple outlets
- Manufacturing companies with production tracking needs
- Wholesale distributors managing complex supply chains
- Service businesses requiring project and resource management
- Any SME seeking to digitize and streamline operations

---

## Key Features

| Module | Description |
|--------|-------------|
| **Products & Categories** | Complete product catalog with variants, barcodes, pricing tiers |
| **Warehouse & Inventory** | Multi-warehouse stock management, movements, reservations |
| **Point of Sale (POS)** | Terminal management, sessions, sales processing, returns |
| **CRM & Loyalty** | Customer management, lead pipeline, tasks, loyalty programs |
| **Purchasing** | Supplier management, purchase orders, receiving, payments |
| **Finance** | Multi-account bookkeeping, transactions, debts, reporting |
| **Manufacturing** | Bill of materials, production orders, stage tracking |
| **Human Resources** | Employees, departments, attendance, payroll, leave |
| **Analytics** | Dashboards, custom reports, forecasting, data export |
| **Integrations** | Marketplace connections, webhooks, API keys, sync engine |

### Cross-Cutting Capabilities

- Multi-tenant architecture with per-tenant data isolation
- Role-based access control (RBAC) with fine-grained permissions
- Real-time event-driven communication via WebSockets
- Full audit trail for compliance and accountability
- File management with multi-provider storage support
- Notification system (in-app, email, SMS)
- Internationalization ready (UZ, EN, RU)

---

## Tech Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 18+ | Runtime |
| NestJS | 10.x | Application framework |
| TypeORM | 0.3.x | ORM and migrations |
| PostgreSQL | 16 | Primary database |
| Redis | 7.x | Caching, sessions, queues |
| Bull | 4.x | Job queue processing |
| Passport | 0.7.x | Authentication strategies |
| class-validator | 0.14.x | Request validation |
| EventEmitter2 | 3.x | In-process event bus |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 14.x | React framework (App Router) |
| React | 18.x | UI library |
| TailwindCSS | 3.x | Utility-first CSS |
| Zustand | 4.x | State management |
| React Query | 5.x | Server state / caching |
| React Hook Form | 7.x | Form handling |
| Recharts | 2.x | Charts and data visualization |
| next-intl | 3.x | Internationalization |

### Infrastructure
| Technology | Purpose |
|-----------|---------|
| Docker | Containerization |
| Docker Compose | Local development orchestration |
| Kubernetes | Production orchestration |
| Nginx | Reverse proxy, load balancing |
| GitHub Actions | CI/CD pipeline |
| Prometheus + Grafana | Monitoring and alerting |

---

## Architecture

```
+----------------------------------------------+
|              Client Applications              |
|  +--------+  +--------+  +----------------+  |
|  |  Web   |  | Mobile |  | Third-party    |  |
|  | Next.js|  |  React |  | Integrations   |  |
|  +---+----+  +---+----+  +-------+--------+  |
+------+----------+--+-------------+-----------+
       |          |  |             |
       v          v  v             v
+----------------------------------------------+
|              API Gateway / Load Balancer       |
|                   (Nginx)                     |
+-------------------+-----+--------------------+
                    |     |
          +---------+     +---------+
          v                         v
+-------------------+    +-------------------+
|  NestJS Backend   |    |  NestJS Backend   |
|   (Instance 1)    |    |   (Instance N)    |
+--------+----------+    +--------+----------+
         |                         |
    +----+----+               +----+----+
    |         |               |         |
    v         v               v         v
+-------+ +-------+     +-------+ +-------+
|  PG   | | Redis |     |  PG   | | Redis |
|Primary| |Cluster|     |Replica| |Cluster|
+-------+ +-------+     +-------+ +-------+
```

### Design Principles

1. **Modular Monolith** - Organized as independent NestJS modules with clear boundaries, allowing future extraction to microservices
2. **Multi-Tenant by Design** - Every entity scoped by `tenant_id`, enforced at query and guard levels
3. **Event-Driven** - Modules communicate via events (EventEmitter2), enabling loose coupling
4. **CQRS-Ready** - Separate read/write models for complex domains (analytics, reporting)
5. **API-First** - RESTful endpoints with OpenAPI/Swagger documentation

---

## Prerequisites

- **Node.js** >= 18.0.0
- **pnpm** >= 8.0.0 (recommended) or npm >= 9.0.0
- **PostgreSQL** >= 16.0
- **Redis** >= 7.0
- **Docker** >= 24.0 (optional, for containerized setup)
- **Docker Compose** >= 2.20 (optional)

---

## Quick Start

The fastest way to get the platform running is with Docker Compose:

```bash
# Clone the repository
git clone https://github.com/your-org/erp-platform.git
cd erp-platform/erp

# Copy environment files
cp .env.example .env
cp backend/.env.example backend/.env

# Start all services
docker-compose up -d

# Run database migrations
docker-compose exec backend npx ts-node -r tsconfig-paths/register src/database/typeorm.config.ts migration:run

# Seed demo data
docker-compose exec backend npx ts-node src/database/seeds/seed.ts

# The application is now available:
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:4000
# - API Docs (Swagger): http://localhost:4000/api/docs
# - pgAdmin: http://localhost:5050
```

### Demo Credentials

| Email | Password | Role |
|-------|----------|------|
| admin@demo.com | Admin123! | Admin |

---

## Development Setup

### Step 1: Install Dependencies

```bash
# From the erp/ directory
pnpm install
```

### Step 2: Set Up Databases

```bash
# Using Docker (recommended)
docker-compose up -d postgres redis

# Or manually install PostgreSQL and Redis, then create the database:
createdb erp_platform
```

### Step 3: Configure Environment

```bash
cp .env.example .env
cp backend/.env.example backend/.env

# Edit backend/.env with your database credentials
```

### Step 4: Run Migrations

```bash
cd backend
npx ts-node -r tsconfig-paths/register src/database/typeorm.config.ts migration:run
```

### Step 5: Seed Data

```bash
npx ts-node src/database/seeds/seed.ts
```

### Step 6: Start Development Servers

```bash
# From the erp/ root - starts all services in parallel
pnpm run dev

# Or start individually:
cd backend && pnpm run start:dev   # Backend on port 4000
cd frontend && pnpm run dev        # Frontend on port 3000
```

---

## Project Structure

```
erp/
+-- backend/                    # NestJS API server
|   +-- src/
|   |   +-- common/            # Shared decorators, guards, filters, pipes
|   |   +-- config/            # Configuration modules (database, redis, jwt)
|   |   +-- database/          # TypeORM config, migrations, seeds, base entities
|   |   +-- modules/
|   |   |   +-- auth/          # Authentication (JWT, refresh tokens)
|   |   |   +-- users/         # User management
|   |   |   +-- roles/         # RBAC roles and permissions
|   |   |   +-- tenant/        # Multi-tenant management
|   |   |   +-- products/      # Product catalog
|   |   |   +-- warehouse/     # Inventory and stock
|   |   |   +-- pos/           # Point of sale
|   |   |   +-- crm/           # Customer relationship management
|   |   |   +-- purchasing/    # Supplier and purchase orders
|   |   |   +-- finance/       # Accounts and transactions
|   |   |   +-- manufacturing/ # Production management
|   |   |   +-- hr/            # Human resources
|   |   |   +-- analytics/     # Reports and dashboards
|   |   |   +-- integrations/  # External system connections
|   |   |   +-- notifications/ # Notification service
|   |   |   +-- audit/         # Audit logging
|   |   |   +-- files/         # File upload and management
|   |   +-- app.module.ts      # Root application module
|   |   +-- main.ts            # Application entry point
|   +-- test/
|   |   +-- e2e/               # End-to-end integration tests
|   |   +-- unit/              # Unit tests
|   |   +-- jest.config.ts     # Jest configuration
|   +-- package.json
|   +-- tsconfig.json
|   +-- nest-cli.json
|
+-- frontend/                   # Next.js web application
|   +-- src/
|   |   +-- app/               # Next.js App Router pages
|   |   +-- components/        # Reusable UI components
|   |   +-- hooks/             # Custom React hooks
|   |   +-- lib/               # Utilities and API client
|   |   +-- stores/            # Zustand state stores
|   |   +-- types/             # TypeScript type definitions
|   +-- public/                # Static assets
|   +-- package.json
|   +-- next.config.js
|   +-- tailwind.config.ts
|
+-- shared/                     # Shared TypeScript types and utilities
|   +-- src/
|   |   +-- types/             # Shared interfaces and enums
|   |   +-- constants/         # Roles, statuses, currencies, error codes
|   |   +-- utils/             # Validation, formatting, calculations
|   +-- package.json
|   +-- tsconfig.json
|
+-- docs/                       # Architecture and design documentation
|   +-- ARCHITECTURE.md        # System architecture overview
|   +-- DATABASE.md            # Database schema documentation
|   +-- API.md                 # API design and endpoint reference
|   +-- DEPLOYMENT.md          # Deployment and DevOps guide
|
+-- infrastructure/             # Docker, Kubernetes, CI/CD configs
|   +-- docker/
|   +-- k8s/
|   +-- monitoring/
|
+-- docker-compose.yml          # Local development services
+-- package.json                # Workspace root (pnpm workspaces)
+-- turbo.json                  # Turborepo build configuration
+-- tsconfig.base.json          # Shared TypeScript config
+-- .env.example                # Environment variable template
```

---

## Available Scripts

### Root Level (monorepo)

```bash
pnpm run dev          # Start all services in development mode
pnpm run build        # Build all packages
pnpm run lint         # Lint all packages
pnpm run test         # Run all tests
pnpm run clean        # Clean all build artifacts
```

### Backend

```bash
pnpm run start:dev      # Start with hot reload
pnpm run start:prod     # Start production build
pnpm run build          # Compile TypeScript
pnpm run lint           # ESLint with auto-fix
pnpm run test           # Unit tests
pnpm run test:e2e       # End-to-end tests
pnpm run test:cov       # Test with coverage report
pnpm run migration:run  # Run pending migrations
pnpm run migration:revert  # Revert last migration
pnpm run seed           # Run database seeders
```

### Frontend

```bash
pnpm run dev          # Start Next.js dev server
pnpm run build        # Production build
pnpm run start        # Start production server
pnpm run lint         # ESLint
pnpm run test         # Jest tests
```

### Shared Library

```bash
pnpm run build        # Compile shared types
pnpm run dev          # Watch mode compilation
pnpm run lint         # Lint shared code
```

---

## API Documentation

Full API documentation is available via Swagger UI at:

```
http://localhost:4000/api/docs
```

### Authentication Example

```bash
# Register a new account
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!",
    "first_name": "John",
    "last_name": "Doe",
    "tenantName": "My Company",
    "tenantSlug": "my-company"
  }'

# Login
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "SecurePass123!"}'

# Response:
# { "accessToken": "eyJ...", "refreshToken": "eyJ...", "expiresIn": 3600 }

# Use token in subsequent requests
curl http://localhost:4000/products \
  -H "Authorization: Bearer eyJ..."
```

### API Response Format

All API responses follow a consistent format:

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed",
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  }
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "code": "PRD_001",
    "message": "Product not found",
    "details": null,
    "timestamp": "2024-01-15T10:30:00.000Z",
    "path": "/products/invalid-id"
  }
}
```

---

## Environment Variables

### Backend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `4000` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USERNAME` | Database username | `postgres` |
| `DB_PASSWORD` | Database password | `postgres` |
| `DB_DATABASE` | Database name | `erp_platform` |
| `DB_SSL` | Enable SSL connection | `false` |
| `DB_LOGGING` | Enable query logging | `false` |
| `REDIS_HOST` | Redis host | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `REDIS_PASSWORD` | Redis password | _(empty)_ |
| `JWT_SECRET` | JWT signing secret | _(required)_ |
| `JWT_EXPIRES_IN` | Access token TTL | `1h` |
| `JWT_REFRESH_SECRET` | Refresh token secret | _(required)_ |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token TTL | `7d` |
| `SMTP_HOST` | Email server host | - |
| `SMTP_PORT` | Email server port | `587` |
| `SMTP_USER` | Email username | - |
| `SMTP_PASSWORD` | Email password | - |
| `FILE_UPLOAD_MAX_SIZE` | Max upload size (bytes) | `10485760` |
| `FILE_STORAGE_PROVIDER` | Storage provider (local/s3) | `local` |
| `AWS_S3_BUCKET` | S3 bucket name | - |
| `AWS_S3_REGION` | S3 region | - |
| `CORS_ORIGINS` | Allowed CORS origins | `http://localhost:3000` |
| `THROTTLE_TTL` | Rate limit window (seconds) | `60` |
| `THROTTLE_LIMIT` | Max requests per window | `100` |

### Frontend (.env.local)

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:4000` |
| `NEXT_PUBLIC_WS_URL` | WebSocket URL | `ws://localhost:4000` |
| `NEXT_PUBLIC_APP_NAME` | Application name | `ERP Platform` |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | Default language | `uz` |

---

## Module Descriptions

### Authentication & Authorization

Handles user registration, login, token management, and permission verification.

```
POST /auth/register       # Create account + tenant
POST /auth/login          # Authenticate user
POST /auth/refresh        # Refresh access token
POST /auth/logout         # Invalidate refresh token
POST /auth/forgot-password  # Request password reset
POST /auth/reset-password   # Set new password
```

### Products & Categories

Full product catalog management with hierarchical categories, variants, and bulk operations.

```
GET    /products          # List with pagination, search, filters
POST   /products          # Create product
GET    /products/:id      # Get single product
PUT    /products/:id      # Update product
DELETE /products/:id      # Soft delete
POST   /products/import   # Bulk import from CSV/Excel
GET    /products/export   # Export product catalog
```

### Warehouse & Inventory

Multi-location inventory tracking with real-time stock levels, movements, and alerts.

```
GET    /warehouses        # List warehouses
POST   /stock/movements   # Create stock movement (receipt/shipment/adjust)
POST   /stock/transfer    # Transfer between warehouses
GET    /stock/alerts      # Low stock alerts
POST   /stock/reservations  # Reserve stock for orders
GET    /stock/levels      # Current stock levels by product
```

### Point of Sale

Complete POS terminal management with session tracking, sales processing, and returns.

```
POST   /pos/sessions/open   # Open cashier session
POST   /pos/sessions/close  # Close session with reconciliation
POST   /pos/sales           # Process sale
POST   /pos/sales/:id/return  # Process return
GET    /pos/sessions/:id/report  # Session summary report
```

### Finance

Double-entry style bookkeeping with multi-currency support and automated transaction creation.

```
GET    /finance/accounts      # List accounts
POST   /finance/transactions  # Record transaction
POST   /finance/transfers     # Transfer between accounts
GET    /finance/debts         # List receivables/payables
POST   /finance/debts/:id/payments  # Record debt payment
GET    /finance/reports/pnl   # Profit and loss report
GET    /finance/reports/cashflow  # Cash flow statement
```

### Manufacturing

Production planning with bill of materials, work orders, and stage tracking.

```
POST   /manufacturing/bom           # Create bill of materials
POST   /manufacturing/orders        # Create production order
PUT    /manufacturing/orders/:id/start  # Start production
PUT    /manufacturing/orders/:id/complete  # Complete order
GET    /manufacturing/orders/:id/stages  # View production stages
```

---

## Database

### Migrations

TypeORM migrations manage the database schema. Migration files are in `backend/src/database/migrations/`.

```bash
# Run all pending migrations
npx typeorm migration:run -d src/database/typeorm.config.ts

# Revert last migration
npx typeorm migration:revert -d src/database/typeorm.config.ts

# Generate migration from entity changes
npx typeorm migration:generate -d src/database/typeorm.config.ts -n MigrationName
```

### Schema Overview

The database contains 40+ tables organized by module:
- Core: `tenants`, `users`, `roles`
- Products: `products`, `product_categories`, `product_variants`
- Warehouse: `warehouses`, `stock_items`, `inventory_movements`, `stock_reservations`
- Sales: `pos_terminals`, `pos_sessions`, `sales`, `sale_items`, `sale_returns`
- CRM: `customers`, `leads`, `tasks`, `loyalty_transactions`
- Purchasing: `suppliers`, `purchase_orders`, `purchase_order_items`
- Finance: `finance_accounts`, `transactions`, `debts`, `debt_payments`
- Manufacturing: `bill_of_materials`, `production_orders`, `production_stages`
- HR: `employees`, `departments`, `attendance_records`, `payroll_records`, `leave_requests`
- System: `audit_logs`, `notifications`, `files`, `webhooks`, `api_keys`

---

## Testing

### Running Tests

```bash
# Unit tests
pnpm run test

# E2E tests (requires running database)
pnpm run test:e2e

# Coverage report
pnpm run test:cov

# Run specific test file
npx jest test/unit/auth.service.spec.ts
```

### Test Structure

```
test/
+-- unit/                    # Unit tests (mocked dependencies)
|   +-- auth.service.spec.ts
|   +-- product.service.spec.ts
|   +-- stock.service.spec.ts
|   +-- finance.service.spec.ts
+-- e2e/                     # Integration tests (real HTTP)
|   +-- auth.e2e-spec.ts
|   +-- products.e2e-spec.ts
|   +-- warehouse.e2e-spec.ts
|   +-- sales.e2e-spec.ts
+-- jest.config.ts           # Test configuration
```

### Writing Tests

- Unit tests use Jest mocks for all dependencies
- E2E tests boot the full NestJS application
- Each test file is independent (no shared state between files)
- Follow AAA pattern: Arrange, Act, Assert

---

## Deployment

### Docker

```bash
# Build production images
docker build -t erp-backend -f infrastructure/docker/backend.Dockerfile .
docker build -t erp-frontend -f infrastructure/docker/frontend.Dockerfile .

# Run with docker-compose
docker-compose -f docker-compose.prod.yml up -d
```

### Kubernetes

```bash
# Apply configurations
kubectl apply -f infrastructure/k8s/namespace.yml
kubectl apply -f infrastructure/k8s/secrets.yml
kubectl apply -f infrastructure/k8s/postgres.yml
kubectl apply -f infrastructure/k8s/redis.yml
kubectl apply -f infrastructure/k8s/backend.yml
kubectl apply -f infrastructure/k8s/frontend.yml
kubectl apply -f infrastructure/k8s/ingress.yml
```

### CI/CD Pipeline

The GitHub Actions workflow handles:
1. Lint and type-check on every PR
2. Run unit and integration tests
3. Build Docker images on merge to main
4. Deploy to staging automatically
5. Deploy to production with manual approval

---

## Contributing

We welcome contributions! Please follow these guidelines:

### Getting Started

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make your changes
4. Run tests: `pnpm run test`
5. Run linting: `pnpm run lint`
6. Commit with conventional format: `feat: add new feature`
7. Push and create a Pull Request

### Commit Convention

We use [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style (formatting, missing semicolons)
- `refactor:` - Code refactoring
- `test:` - Adding or modifying tests
- `chore:` - Maintenance tasks

### Code Style

- Follow the existing ESLint and Prettier configuration
- Write meaningful variable and function names
- Add JSDoc comments for public APIs
- Keep functions focused and small
- Write tests for new features

### Pull Request Process

1. Ensure all tests pass
2. Update documentation if needed
3. Add your changes to CHANGELOG.md
4. Request review from at least one maintainer
5. Squash commits before merging

---

## License

This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.

---

## Acknowledgments

Built with the following open-source projects:
- [NestJS](https://nestjs.com/) - Progressive Node.js framework
- [Next.js](https://nextjs.org/) - React framework for production
- [TypeORM](https://typeorm.io/) - TypeScript ORM
- [TailwindCSS](https://tailwindcss.com/) - Utility-first CSS framework
- [PostgreSQL](https://www.postgresql.org/) - Advanced open source database
