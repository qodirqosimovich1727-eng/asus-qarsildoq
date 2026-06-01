# ERP Platform - System Architecture

## Table of Contents

1. [System Overview](#system-overview)
2. [Design Philosophy](#design-philosophy)
3. [Architecture Pattern: Modular Monolith](#architecture-pattern-modular-monolith)
4. [Multi-Tenant SaaS Architecture](#multi-tenant-saas-architecture)
5. [Module Structure and Dependencies](#module-structure-and-dependencies)
6. [Event-Driven Communication](#event-driven-communication)
7. [API Gateway Pattern](#api-gateway-pattern)
8. [Authentication and Authorization](#authentication-and-authorization)
9. [Caching Strategy](#caching-strategy)
10. [Data Flow Diagrams](#data-flow-diagrams)
11. [Horizontal Scaling](#horizontal-scaling)
12. [Technology Stack](#technology-stack)
13. [Error Handling](#error-handling)
14. [Monitoring and Observability](#monitoring-and-observability)

---

## 1. System Overview

The ERP Platform is a comprehensive enterprise resource planning system designed for small and medium
businesses (SMBs) in Central Asia. It provides integrated management of inventory, sales, purchasing,
finance, manufacturing, HR, and customer relationships through a unified web interface.

### Key Characteristics

- **Multi-tenant SaaS**: Single deployment serves multiple organizations with complete data isolation
- **Modular Monolith**: Logically separated modules within a single deployable unit
- **Event-Driven**: Modules communicate through domain events for loose coupling
- **Real-time**: WebSocket support for live updates (POS, inventory changes, notifications)
- **Offline-capable**: Critical POS operations work offline with sync when connectivity returns
- **Internationalized**: Full i18n support (Russian, Uzbek, English)

### System Boundaries

```
+------------------------------------------------------------------+
|                        Client Layer                                |
|  [Web App (Next.js)]  [Mobile App (React Native)]  [POS Terminal] |
+------------------------------------------------------------------+
         |                      |                       |
         v                      v                       v
+------------------------------------------------------------------+
|                    API Gateway (Nginx)                             |
|  - Rate Limiting  - SSL Termination  - Load Balancing             |
|  - Request Routing  - Static File Serving  - WebSocket Proxy      |
+------------------------------------------------------------------+
         |
         v
+------------------------------------------------------------------+
|                    Application Layer (NestJS)                      |
|  +----------+ +----------+ +----------+ +----------+ +---------+ |
|  |   Auth   | | Products | |Warehouse | |   POS    | |   CRM   | |
|  +----------+ +----------+ +----------+ +----------+ +---------+ |
|  +----------+ +----------+ +----------+ +----------+ +---------+ |
|  |Purchasing| | Finance  | |   Mfg    | |    HR    | |  Files  | |
|  +----------+ +----------+ +----------+ +----------+ +---------+ |
|  +----------+ +----------+ +----------+                           |
|  |  Notify  | |Analytics | |Integr.   |                          |
|  +----------+ +----------+ +----------+                           |
+------------------------------------------------------------------+
         |              |              |              |
         v              v              v              v
+------------+  +------------+  +------------+  +------------+
| PostgreSQL |  |   Redis    |  | RabbitMQ   |  |   MinIO    |
| (Primary)  |  | (Cache/Q)  |  | (Async Msg)|  | (Files)    |
+------------+  +------------+  +------------+  +------------+
```

---

## 2. Design Philosophy

### Principles

1. **Simplicity Over Cleverness**: Straightforward solutions that any mid-level developer can understand
2. **Convention Over Configuration**: Consistent patterns reduce cognitive load
3. **Explicit Over Implicit**: Dependencies, side effects, and data flows are clearly visible
4. **Fail Fast, Recover Gracefully**: Validate early, provide meaningful errors, implement retries
5. **Security by Default**: Every endpoint requires authentication unless explicitly public
6. **Performance-Aware**: Pagination, caching, and lazy loading built into the architecture

### Trade-offs Made

| Decision | Chosen | Alternative | Rationale |
|----------|--------|-------------|-----------|
| Architecture | Modular Monolith | Microservices | Team size (3-5 devs), simpler ops, refactor to MS later |
| ORM | TypeORM | Prisma, Knex | Decorator-based fits NestJS, migration support, mature |
| State Mgmt | Zustand | Redux, MobX | Minimal boilerplate, TypeScript-first, small bundle |
| Styling | Tailwind CSS | CSS Modules, styled-components | Utility-first, consistent design, fast development |
| Queue | Bull (Redis) | RabbitMQ direct | Simpler setup, good enough for current scale, dashboard |
| File Storage | MinIO | Local FS, AWS S3 | S3-compatible, self-hosted, easy migration to AWS later |

---

## 3. Architecture Pattern: Modular Monolith

### Why Not Microservices?

For a team of 3-5 developers building an MVP, microservices introduce:
- Network complexity (service mesh, distributed tracing)
- Operational overhead (multiple deployments, monitoring per service)
- Data consistency challenges (saga patterns, eventual consistency)
- Development velocity reduction (cross-service changes)

A modular monolith provides:
- Clear module boundaries (enforced by NestJS module system)
- Shared database with schema isolation potential
- Simple deployment (single Docker image)
- Easy refactoring to microservices when scale demands it

### Module Boundary Rules

1. Each module has its own directory under `src/modules/`
2. Modules expose a public API through their module's service layer
3. Direct database access across module boundaries is FORBIDDEN
4. Cross-module communication uses events or explicit service injection
5. Each module owns its entities, DTOs, and migrations

### Directory Structure Per Module

```
src/modules/{module-name}/
  +-- {module-name}.module.ts       # NestJS module definition
  +-- controllers/                  # HTTP endpoints
  |   +-- {resource}.controller.ts
  +-- services/                     # Business logic
  |   +-- {resource}.service.ts
  +-- entities/                     # TypeORM entities
  |   +-- {entity}.entity.ts
  +-- dto/                          # Data Transfer Objects
  |   +-- create-{resource}.dto.ts
  |   +-- update-{resource}.dto.ts
  |   +-- {resource}-query.dto.ts
  +-- events/                       # Domain events
  |   +-- {event-name}.event.ts
  +-- listeners/                    # Event handlers
  |   +-- {handler-name}.listener.ts
  +-- guards/                       # Module-specific guards
  +-- interfaces/                   # TypeScript interfaces
  +-- constants/                    # Module constants
  +-- tests/                        # Unit and integration tests
```

---

## 4. Multi-Tenant SaaS Architecture

### Tenant Isolation Strategy: Row-Level Security

Every business entity table includes a `tenant_id` column. All queries are automatically scoped
to the current tenant using TypeORM's global query scopes and custom decorators.

```typescript
// Base entity that all tenant-scoped entities extend
@Entity()
export abstract class TenantBaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  @Index()
  tenant_id: string;

  @ManyToOne(() => Tenant)
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn()
  deleted_at: Date | null;
}
```

### Tenant Resolution Flow

```
Request arrives
    |
    v
[Extract tenant from JWT claims or x-tenant-id header]
    |
    v
[TenantGuard validates tenant exists and is active]
    |
    v
[TenantInterceptor adds tenant_id to all query builders]
    |
    v
[Repository methods automatically filter by tenant_id]
    |
    v
[Response returned - no cross-tenant data leakage]
```

### Tenant Provisioning

When a new organization signs up:
1. Create tenant record in `tenants` table
2. Create admin user with OWNER role
3. Seed default data (categories, roles, settings)
4. Configure default warehouses and POS terminals
5. Send welcome email with setup wizard link

### Data Isolation Guarantees

- **Query Level**: TypeORM subscriber adds WHERE tenant_id = ? to all queries
- **API Level**: TenantGuard rejects requests without valid tenant context
- **Index Level**: Composite indexes include tenant_id for query performance
- **Backup Level**: Tenant data can be exported/imported independently
- **Deletion Level**: Cascade delete removes all tenant data on account closure

---

## 5. Module Structure and Dependencies

### Module Dependency Graph

```
                          +--------+
                          |  Core  |
                          | (Auth, |
                          | Tenant)|
                          +---+----+
                              |
            +---------+-------+-------+---------+
            |         |               |         |
            v         v               v         v
      +---------+ +--------+    +----------+ +------+
      |Products | |  CRM   |    |   HR     | |Files |
      +---------+ +--------+    +----------+ +------+
            |         |               |
      +-----+----+    |               |
      |          |    |               |
      v          v    v               v
+----------+ +-----+ +----------+ +--------+
|Warehouse | | POS | |Purchasing| |Payroll |
+----------+ +-----+ +----------+ +--------+
      |          |         |
      +-----+----+----+----+
            |          |
            v          v
      +----------+ +----------+
      | Finance  | |Analytics |
      +----------+ +----------+
            |
            v
      +-----------+
      |Manufacturing|
      +-----------+
```

### Module Descriptions

| Module | Responsibility | Key Entities |
|--------|---------------|--------------|
| **Core** | Auth, tenants, users, roles, permissions, audit | User, Tenant, Role, Permission |
| **Products** | Product catalog, categories, variants, pricing | Product, Category, Variant, PriceList |
| **Warehouse** | Inventory management, stock movements, reservations | Warehouse, StockItem, Movement |
| **POS** | Point of sale, sessions, receipts, returns | Terminal, Session, Sale, Receipt |
| **CRM** | Customers, leads, loyalty, interactions | Customer, Lead, LoyaltyTransaction |
| **Purchasing** | Suppliers, purchase orders, supplier payments | Supplier, PurchaseOrder, SupplierPayment |
| **Finance** | Accounts, transactions, debts, tax, budgets | Account, Transaction, Debt, TaxRecord |
| **Manufacturing** | BOM, production orders, stages, quality | BOM, ProductionOrder, ProductionStage |
| **HR** | Employees, attendance, payroll, leave | Employee, Attendance, PayrollRecord |
| **Files** | File uploads, associations, image processing | File, FileAssociation |
| **Notifications** | Push, email, SMS, in-app notifications | Notification, Template, Preference |
| **Analytics** | Reports, dashboards, data aggregation | ReportDefinition, ScheduledReport |
| **Integrations** | Marketplace sync, webhooks, external APIs | MarketplaceConnection, WebhookEndpoint |

---

## 6. Event-Driven Communication

### Event System Architecture

The platform uses NestJS EventEmitter2 for synchronous in-process events and Bull queues
for asynchronous background processing.

### Event Categories

1. **Domain Events** (synchronous): Immediate side effects within the same request
2. **Integration Events** (asynchronous): Background processing via Bull queues
3. **Notification Events**: Trigger user notifications (email, push, in-app)

### Event Naming Convention

```
{module}.{entity}.{action}

Examples:
- warehouse.stock.decreased
- pos.sale.completed
- crm.customer.created
- finance.payment.received
- purchasing.order.approved
```

### Key Event Flows

#### Sale Completion Event Chain

```
POS Module: sale.completed
    |
    +---> Warehouse Module: Decrease stock for sold items
    |         |
    |         +---> If stock < reorder_point: purchasing.reorder.triggered
    |
    +---> Finance Module: Record revenue transaction
    |
    +---> CRM Module: Update customer purchase history, loyalty points
    |
    +---> Analytics Module: Update real-time sales dashboard
    |
    +---> Notifications Module: Send receipt to customer (if email provided)
```

#### Stock Movement Event Chain

```
Warehouse Module: inventory.movement.created
    |
    +---> Finance Module: Record inventory valuation change
    |
    +---> Analytics Module: Update inventory turnover metrics
    |
    +---> Notifications Module: Alert if stock critical (< safety_stock)
    |
    +---> Integrations Module: Sync stock to connected marketplaces
```

### Event Payload Structure

```typescript
interface DomainEvent<T = any> {
  id: string;            // Unique event ID (UUID)
  type: string;          // Event type (dot notation)
  tenant_id: string;     // Tenant context
  actor_id: string;      // User who triggered the event
  timestamp: Date;       // When the event occurred
  payload: T;            // Event-specific data
  metadata?: {
    correlation_id?: string;  // Request correlation
    causation_id?: string;    // Parent event that caused this
    version?: number;         // Event schema version
  };
}
```

---

## 7. API Gateway Pattern

### Nginx as API Gateway

The Nginx reverse proxy serves as the API gateway, handling:

1. **Request Routing**: Direct traffic to backend API or frontend app
2. **Rate Limiting**: Per-IP and per-tenant request throttling
3. **SSL Termination**: TLS 1.2/1.3 with strong cipher suites
4. **Compression**: Gzip for JSON and static assets
5. **Static File Serving**: Next.js static assets with long cache headers
6. **WebSocket Proxy**: Upgrade connections for real-time features
7. **Request Buffering**: Protect backend from slow clients
8. **Health Checks**: Upstream health monitoring

### URL Structure

```
/api/v1/auth/*          -> Backend: Authentication endpoints
/api/v1/products/*      -> Backend: Product management
/api/v1/warehouse/*     -> Backend: Inventory management
/api/v1/pos/*           -> Backend: Point of sale
/api/v1/crm/*           -> Backend: Customer relations
/api/v1/purchasing/*    -> Backend: Procurement
/api/v1/finance/*       -> Backend: Financial management
/api/v1/manufacturing/* -> Backend: Production
/api/v1/hr/*            -> Backend: Human resources
/api/v1/files/*         -> Backend: File management
/api/v1/notifications/* -> Backend: Notification management
/api/v1/analytics/*     -> Backend: Reports and dashboards
/api/v1/admin/*         -> Backend: System administration
/ws/*                   -> Backend: WebSocket connections
/*                      -> Frontend: Next.js application
```

---

## 8. Authentication and Authorization

### Authentication Flow

```
1. Login Request (email + password)
       |
       v
2. Validate credentials against bcrypt hash
       |
       v
3. Generate JWT access token (15 min) + refresh token (7 days)
       |
       v
4. Store refresh token in Redis (revocable)
       |
       v
5. Return tokens + user profile to client
       |
       v
6. Client stores access token in memory, refresh token in httpOnly cookie
```

### JWT Token Structure

```json
{
  "sub": "user-uuid",
  "tenant_id": "tenant-uuid",
  "email": "user@company.com",
  "roles": ["admin", "warehouse_manager"],
  "permissions": ["products.read", "products.write", "warehouse.manage"],
  "iat": 1700000000,
  "exp": 1700000900,
  "iss": "erp-platform"
}
```

### RBAC Permission Model

The permission system uses a resource-action-condition model:

```
Permission = Resource + Action + Conditions

Resources: products, warehouses, sales, customers, suppliers, finances, employees, reports
Actions: create, read, update, delete, manage, export, approve
Conditions: own (own records only), department, warehouse (specific warehouse)
```

### Permission Resolution

```typescript
// Permission check flow
canActivate(context):
  1. Extract user from JWT
  2. Load user roles from cache (Redis) or DB
  3. Aggregate permissions from all roles
  4. Check if required permission exists
  5. If conditional permission, evaluate condition against resource
  6. Return allow/deny
```

### Built-in Roles

| Role | Description | Example Permissions |
|------|-------------|-------------------|
| OWNER | Full system access | * (all) |
| ADMIN | Administrative access | All except tenant.delete |
| MANAGER | Department management | products.*, warehouse.*, pos.*, reports.read |
| CASHIER | POS operations | pos.create, pos.read, products.read |
| ACCOUNTANT | Financial management | finance.*, reports.*, purchasing.read |
| WAREHOUSE_WORKER | Inventory operations | warehouse.*, products.read |
| HR_MANAGER | People management | hr.*, employees.*, reports.read |
| VIEWER | Read-only access | *.read |

---

## 9. Caching Strategy

### Redis Cache Architecture

```
Redis Instance
  |
  +-- Sessions (DB 0)
  |     Key: session:{session_id}
  |     TTL: 24 hours
  |
  +-- User Permissions (DB 0)
  |     Key: permissions:{user_id}
  |     TTL: 5 minutes
  |
  +-- Query Cache (DB 0)
  |     Key: cache:{tenant_id}:{entity}:{hash}
  |     TTL: 1-60 minutes (configurable per entity)
  |
  +-- Rate Limits (DB 0)
  |     Key: ratelimit:{ip}:{endpoint}
  |     TTL: 60 seconds (sliding window)
  |
  +-- Real-time Data (DB 0)
  |     Key: rt:{tenant_id}:{channel}
  |     TTL: varies
  |
  +-- Bull Queues (DB 1)
        Key: bull:{queue_name}:*
```

### Cache Invalidation Strategy

1. **Time-based (TTL)**: Most caches expire after a configured duration
2. **Event-based**: Domain events trigger cache invalidation for affected entities
3. **Manual**: Admin can flush specific cache keys or patterns
4. **Write-through**: Critical data (permissions) updated in cache on write

### Cache Patterns by Entity

| Entity | Cache TTL | Invalidation Trigger |
|--------|-----------|---------------------|
| User permissions | 5 min | role.updated, permission.changed |
| Product list | 10 min | product.created, product.updated |
| Product detail | 30 min | product.updated, price.changed |
| Stock levels | 1 min | stock.changed, sale.completed |
| Customer list | 15 min | customer.created, customer.updated |
| Dashboard stats | 5 min | sale.completed, stock.changed |
| Price lists | 60 min | pricelist.updated |
| System settings | 60 min | settings.changed |

---

## 10. Data Flow Diagrams

### Sale Processing Flow

```
Customer -> Cashier -> POS Terminal
                          |
                          v
              [1. Create Sale Draft]
                          |
                          v
              [2. Scan/Add Items]
              - Validate stock availability
              - Apply price list rules
              - Calculate discounts
                          |
                          v
              [3. Apply Discounts/Loyalty]
              - Check customer loyalty tier
              - Apply promotional rules
                          |
                          v
              [4. Process Payment]
              - Cash / Card / Mixed
              - Calculate change
              - Record payment method
                          |
                          v
              [5. Complete Sale]
              - Emit sale.completed event
                          |
         +----------------+----------------+
         |                |                |
         v                v                v
  [Decrease Stock]  [Record Revenue]  [Update Customer]
  - Reserve -> Commit  - Debit cash     - Purchase history
  - Update stock_items - Credit revenue  - Loyalty points
                          |
                          v
              [6. Generate Receipt]
              - Print thermal receipt
              - Send email/SMS if requested
```

### Stock Movement Flow

```
[Trigger: Manual / Sale / Purchase / Transfer / Production]
         |
         v
[1. Create Movement Record]
- type: IN | OUT | TRANSFER | ADJUSTMENT | PRODUCTION
- source_warehouse, destination_warehouse
- items with quantities
         |
         v
[2. Validate]
- Check stock availability (for OUT/TRANSFER)
- Validate warehouse access permissions
- Check serial numbers if tracked
         |
         v
[3. Execute Movement]
- Update stock_items quantities
- Update cost basis (weighted average)
- Record serial number locations
         |
         v
[4. Post-processing]
- Emit inventory.movement.created
- Update reserved quantities
- Check reorder points
- Sync to connected systems
```

### Order Fulfillment Flow

```
[Purchase Order Created]
         |
         v
[1. Approval Workflow]
- Auto-approve if < threshold
- Manager approval if > threshold
- Finance approval if > budget
         |
         v
[2. Send to Supplier]
- Generate PO document
- Email/API to supplier
- Set expected delivery date
         |
         v
[3. Receive Goods]
- Partial or full receipt
- Quality inspection (if required)
- Record discrepancies
         |
         v
[4. Stock In]
- Create inventory movement (IN)
- Update stock quantities
- Update product cost basis
         |
         v
[5. Financial Settlement]
- Create supplier debt record
- Schedule payment per terms
- Record in accounts payable
```

---

## 11. Horizontal Scaling

### Scaling Strategy

The platform is designed to scale horizontally at multiple levels:

#### Application Tier
- **Stateless Backend**: No server-side session state (JWT + Redis)
- **Multiple Replicas**: Kubernetes HPA scales pods based on CPU/memory/RPS
- **Sticky Sessions**: Not required due to stateless design

#### Database Tier
- **Read Replicas**: PostgreSQL streaming replication for read-heavy queries
- **Connection Pooling**: PgBouncer for efficient connection management
- **Partitioning**: Large tables (audit_logs, transactions) partitioned by tenant/date

#### Cache Tier
- **Redis Cluster**: Sharding for large-scale deployments
- **Redis Sentinel**: High availability with automatic failover

#### File Storage
- **MinIO Cluster**: Distributed object storage
- **CDN Integration**: CloudFlare/AWS CloudFront for static assets

### Load Patterns and Scaling Rules

| Metric | Scale Up Threshold | Scale Down Threshold | Min Pods | Max Pods |
|--------|-------------------|---------------------|----------|----------|
| CPU Utilization | > 70% for 60s | < 30% for 300s | 3 | 15 |
| Memory Usage | > 80% | < 40% for 300s | 3 | 15 |
| Request Rate | > 100 RPS per pod | < 20 RPS per pod | 3 | 15 |
| Response Latency | p95 > 500ms | p95 < 100ms | 3 | 15 |

### Capacity Planning

| Tenant Count | Expected RPS | Backend Pods | DB Connections | Redis Memory |
|-------------|-------------|--------------|----------------|--------------|
| 1-10 | 50-200 | 3 | 50 | 256MB |
| 10-50 | 200-1000 | 5-8 | 100 | 1GB |
| 50-200 | 1000-5000 | 8-15 | 200 | 4GB |
| 200+ | 5000+ | Consider microservices migration | Read replicas | Redis Cluster |

---

## 12. Technology Stack

### Backend

| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 20 LTS | Runtime |
| NestJS | 10.x | Application framework |
| TypeORM | 0.3.x | Database ORM |
| PostgreSQL | 16 | Primary database |
| Redis | 7.x | Cache, sessions, queues |
| Bull | 4.x | Job queue (Redis-backed) |
| Socket.IO | 4.x | WebSocket real-time |
| Passport | 0.7.x | Authentication |
| class-validator | 0.14.x | Input validation |
| Winston | 3.x | Structured logging |
| MinIO | - | Object storage (S3-compatible) |

### Frontend

| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 14.x | React framework (App Router) |
| React | 18.x | UI library |
| TypeScript | 5.4+ | Type safety |
| Tailwind CSS | 3.4.x | Utility-first styling |
| Zustand | 4.x | Client state management |
| React Query | 5.x | Server state management |
| React Hook Form | 7.x | Form handling |
| Zod | 3.x | Schema validation |
| Recharts | 2.x | Charts and dashboards |
| Socket.IO Client | 4.x | Real-time updates |

### Infrastructure

| Technology | Purpose |
|-----------|---------|
| Docker | Containerization |
| Kubernetes | Container orchestration |
| Nginx | Reverse proxy / API gateway |
| GitHub Actions | CI/CD pipeline |
| Prometheus | Metrics collection |
| Grafana | Monitoring dashboards |
| ELK Stack | Log aggregation |
| cert-manager | TLS certificate management |

---

## 13. Error Handling

### Error Response Format

All API errors follow a consistent format:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format",
      "code": "INVALID_EMAIL"
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/api/v1/auth/register",
  "requestId": "req_abc123"
}
```

### Error Categories

| HTTP Code | Category | Example |
|-----------|----------|---------|
| 400 | Validation Error | Invalid input, missing required fields |
| 401 | Authentication Error | Invalid/expired token |
| 403 | Authorization Error | Insufficient permissions |
| 404 | Not Found | Resource does not exist |
| 409 | Conflict | Duplicate entry, concurrent modification |
| 422 | Business Rule Violation | Insufficient stock, budget exceeded |
| 429 | Rate Limit | Too many requests |
| 500 | Internal Error | Unexpected server error |

### Global Exception Filter

```typescript
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    // 1. Log the error with context
    // 2. Map to appropriate HTTP status
    // 3. Sanitize error message (no internal details in production)
    // 4. Add request correlation ID
    // 5. Return standardized error response
  }
}
```

---

## 14. Monitoring and Observability

### Three Pillars

1. **Metrics** (Prometheus + Grafana)
   - Request rate, latency, error rate (RED metrics)
   - Resource utilization (CPU, memory, disk)
   - Business metrics (sales/hour, active users, stock alerts)

2. **Logging** (Winston + ELK)
   - Structured JSON logs
   - Request/response logging (sanitized)
   - Error stack traces
   - Audit trail for sensitive operations

3. **Tracing** (Correlation IDs)
   - Request ID propagated through all services
   - Event chain tracking (causation_id)
   - Performance profiling for slow requests

### Health Check Endpoints

```
GET /api/v1/health          -> Basic liveness (200 OK)
GET /api/v1/health/ready    -> Readiness (DB, Redis, queue connections)
GET /api/v1/health/detailed -> Full status with component health (admin only)
```

### Key Dashboards

1. **System Overview**: Request rate, error rate, latency p50/p95/p99
2. **Database**: Query time, connection pool, slow queries, table sizes
3. **Cache**: Hit rate, memory usage, eviction rate
4. **Business**: Active tenants, sales volume, stock alerts, user sessions
5. **Security**: Failed logins, rate limit hits, suspicious activity

---

## Appendix: Decision Log

| Date | Decision | Context | Status |
|------|----------|---------|--------|
| 2024-01 | Modular monolith over microservices | Small team, MVP focus | Active |
| 2024-01 | PostgreSQL over MongoDB | Relational data, ACID transactions | Active |
| 2024-01 | TypeORM over Prisma | Better NestJS integration, decorator pattern | Active |
| 2024-01 | Row-level tenancy over schema-per-tenant | Simpler operations, sufficient isolation | Active |
| 2024-01 | Redis for both cache and queues | Reduce infrastructure complexity | Active |
| 2024-01 | Next.js 14 App Router | Latest features, server components, streaming | Active |
| 2024-01 | Zustand over Redux | Less boilerplate, simpler mental model | Active |
| 2024-01 | MinIO over direct S3 | Self-hosted, no cloud lock-in, S3-compatible | Active |
