# ERP Platform - Database Schema Documentation

## Table of Contents

1. [Overview](#overview)
2. [Conventions](#conventions)
3. [Core Module](#core-module)
4. [Products Module](#products-module)
5. [Warehouse Module](#warehouse-module)
6. [POS Module](#pos-module)
7. [CRM Module](#crm-module)
8. [Purchasing Module](#purchasing-module)
9. [Finance Module](#finance-module)
10. [Manufacturing Module](#manufacturing-module)
11. [HR Module](#hr-module)
12. [Integrations Module](#integrations-module)
13. [Notifications Module](#notifications-module)
14. [Files Module](#files-module)
15. [Indexes Strategy](#indexes-strategy)

---

## 1. Overview

The database uses PostgreSQL 16 with the following design principles:

- **UUID primary keys**: All tables use UUID v4 for primary keys (globally unique, no sequential guessing)
- **Multi-tenant**: Every business entity includes `tenant_id` with a foreign key to `tenants`
- **Soft delete**: `deleted_at` timestamp column (NULL = active, non-NULL = deleted)
- **Audit trail**: `created_at`, `updated_at` on all tables; dedicated `audit_logs` for sensitive operations
- **JSONB for flexibility**: Metadata and custom fields stored in JSONB columns with GIN indexes
- **Proper constraints**: NOT NULL by default, CHECK constraints for enums/ranges, UNIQUE where appropriate

### Total Table Count: 55+ tables across 12 modules

| Module | Tables | Key Relationships |
|--------|--------|-------------------|
| Core | 8 | Users, Roles, Permissions, Tenants, Sessions, Audit |
| Products | 6 | Products, Categories, Variants, Images, Attributes, Price Lists |
| Warehouse | 6 | Warehouses, Stock Items, Movements, Reservations, Serial Numbers, Batches |
| POS | 7 | Terminals, Sessions, Sales, Sale Items, Returns, Receipts, Payment Methods |
| CRM | 7 | Customers, Addresses, Interactions, Leads, Stages, Tasks, Loyalty |
| Purchasing | 4 | Suppliers, Purchase Orders, PO Items, Payments, Debts |
| Finance | 7 | Accounts, Transactions, Categories, Debts, Payments, Tax, Budgets, Reports |
| Manufacturing | 5 | BOM, Components, Production Orders, Stages, Logs |
| HR | 6 | Employees, Departments, Positions, Attendance, Payroll, Leave |
| Integrations | 4 | Marketplace Connections, Sync Logs, Webhooks, API Keys |
| Notifications | 3 | Notifications, Templates, Preferences |
| Files | 2 | Files, File Associations |

---

## 2. Conventions

### Naming Conventions

- Table names: `snake_case`, plural (e.g., `products`, `sale_items`)
- Column names: `snake_case` (e.g., `created_at`, `tenant_id`)
- Primary keys: `id` (UUID)
- Foreign keys: `{referenced_table_singular}_id` (e.g., `product_id`, `warehouse_id`)
- Indexes: `idx_{table}_{columns}` (e.g., `idx_products_tenant_sku`)
- Unique constraints: `uq_{table}_{columns}`
- Check constraints: `chk_{table}_{column}_{rule}`

### Common Patterns

All tenant-scoped tables include these standard columns:

```sql
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
deleted_at TIMESTAMP WITH TIME ZONE NULL  -- soft delete
```

Monetary values use `DECIMAL(15, 2)` to avoid floating point errors.
Quantities use `DECIMAL(12, 4)` for fractional units (weight, volume).

---

## 3. Core Module

### tenants

Master table for all organizations using the platform.

```sql
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    domain VARCHAR(255) NULL,
    logo_url VARCHAR(500) NULL,
    plan VARCHAR(50) NOT NULL DEFAULT 'trial',
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    settings JSONB NOT NULL DEFAULT '{}'::jsonb,
    max_users INTEGER NOT NULL DEFAULT 5,
    max_warehouses INTEGER NOT NULL DEFAULT 3,
    max_pos_terminals INTEGER NOT NULL DEFAULT 5,
    subscription_expires_at TIMESTAMP WITH TIME ZONE NULL,
    trial_ends_at TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT chk_tenants_plan CHECK (plan IN ('trial', 'starter', 'business', 'enterprise')),
    CONSTRAINT chk_tenants_status CHECK (status IN ('active', 'suspended', 'cancelled', 'trial'))
);

CREATE INDEX idx_tenants_slug ON tenants(slug) WHERE deleted_at IS NULL;
CREATE INDEX idx_tenants_status ON tenants(status) WHERE deleted_at IS NULL;
```

**Notes:**
- `settings` JSONB stores tenant-specific config (currency, locale, tax settings, branding)
- `plan` determines feature access and resource limits
- `slug` used for subdomain routing and URL identification

### users

All user accounts across all tenants.

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(500) NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    email_verified_at TIMESTAMP WITH TIME ZONE NULL,
    last_login_at TIMESTAMP WITH TIME ZONE NULL,
    last_login_ip INET NULL,
    failed_login_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until TIMESTAMP WITH TIME ZONE NULL,
    language VARCHAR(10) NOT NULL DEFAULT 'ru',
    timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Tashkent',
    settings JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT uq_users_tenant_email UNIQUE (tenant_id, email),
    CONSTRAINT chk_users_status CHECK (status IN ('active', 'inactive', 'suspended', 'pending'))
);

CREATE INDEX idx_users_tenant_id ON users(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_tenant_status ON users(tenant_id, status) WHERE deleted_at IS NULL;
```

**Notes:**
- Email is unique per tenant (same person can have accounts in different tenants)
- `locked_until` set after 5 failed login attempts (brute force protection)
- `settings` stores user preferences (dashboard layout, notification prefs, theme)

### roles

Role definitions per tenant (each tenant can customize roles).

```sql
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    description TEXT NULL,
    is_system BOOLEAN NOT NULL DEFAULT false,
    priority INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT uq_roles_tenant_slug UNIQUE (tenant_id, slug)
);

CREATE INDEX idx_roles_tenant_id ON roles(tenant_id) WHERE deleted_at IS NULL;
```

### permissions

Available permissions in the system (global, not per-tenant).

```sql
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL,
    description TEXT NULL,
    module VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_permissions_resource_action UNIQUE (resource, action)
);

CREATE INDEX idx_permissions_module ON permissions(module);
CREATE INDEX idx_permissions_resource ON permissions(resource);
```

### role_permissions

```sql
CREATE TABLE role_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    conditions JSONB NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_role_permissions UNIQUE (role_id, permission_id)
);

CREATE INDEX idx_role_permissions_role ON role_permissions(role_id);
CREATE INDEX idx_role_permissions_permission ON role_permissions(permission_id);
```

**Notes:** `conditions` JSONB allows conditional permissions (e.g., only own records, specific warehouse).

### user_roles

```sql
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_by UUID NULL REFERENCES users(id),
    assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_user_roles UNIQUE (user_id, role_id)
);

CREATE INDEX idx_user_roles_user ON user_roles(user_id);
CREATE INDEX idx_user_roles_role ON user_roles(role_id);
```

### sessions

```sql
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    refresh_token_hash VARCHAR(255) NOT NULL,
    device_info JSONB NULL,
    ip_address INET NULL,
    user_agent TEXT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    last_activity_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_sessions_refresh_token UNIQUE (refresh_token_hash)
);

CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_tenant ON sessions(tenant_id);
CREATE INDEX idx_sessions_expires ON sessions(expires_at);
```

### audit_logs

Immutable audit trail for compliance. Partitioned by created_at for performance.

```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NULL REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID NULL,
    old_values JSONB NULL,
    new_values JSONB NULL,
    ip_address INET NULL,
    user_agent TEXT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (created_at);

CREATE INDEX idx_audit_logs_tenant_created ON audit_logs(tenant_id, created_at DESC);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id, created_at DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
```

---

## 4. Products Module

### product_categories

Hierarchical product categorization (self-referencing for nested categories).

```sql
CREATE TABLE product_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    parent_id UUID NULL REFERENCES product_categories(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    description TEXT NULL,
    image_url VARCHAR(500) NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT uq_categories_tenant_slug UNIQUE (tenant_id, slug)
);

CREATE INDEX idx_categories_tenant ON product_categories(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_categories_parent ON product_categories(parent_id) WHERE deleted_at IS NULL;
```

### products

Main product catalog with full tracking capabilities.

```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    category_id UUID NULL REFERENCES product_categories(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NULL,
    barcode VARCHAR(100) NULL,
    description TEXT NULL,
    short_description VARCHAR(500) NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'simple',
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    cost_price DECIMAL(15, 2) NULL,
    selling_price DECIMAL(15, 2) NOT NULL,
    min_price DECIMAL(15, 2) NULL,
    tax_rate DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    unit VARCHAR(20) NOT NULL DEFAULT 'pcs',
    weight DECIMAL(10, 3) NULL,
    volume DECIMAL(10, 3) NULL,
    min_stock_level DECIMAL(12, 4) NOT NULL DEFAULT 0,
    max_stock_level DECIMAL(12, 4) NULL,
    reorder_point DECIMAL(12, 4) NULL,
    is_trackable BOOLEAN NOT NULL DEFAULT true,
    is_serialized BOOLEAN NOT NULL DEFAULT false,
    is_batch_tracked BOOLEAN NOT NULL DEFAULT false,
    allow_negative_stock BOOLEAN NOT NULL DEFAULT false,
    attributes JSONB DEFAULT '{}'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT uq_products_tenant_sku UNIQUE (tenant_id, sku),
    CONSTRAINT uq_products_tenant_barcode UNIQUE (tenant_id, barcode),
    CONSTRAINT chk_products_type CHECK (type IN ('simple', 'variable', 'service', 'bundle', 'raw_material')),
    CONSTRAINT chk_products_status CHECK (status IN ('active', 'inactive', 'draft', 'archived')),
    CONSTRAINT chk_products_price CHECK (selling_price >= 0),
    CONSTRAINT chk_products_cost CHECK (cost_price IS NULL OR cost_price >= 0)
);

CREATE INDEX idx_products_tenant ON products(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_tenant_category ON products(tenant_id, category_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_tenant_sku ON products(tenant_id, sku) WHERE deleted_at IS NULL AND sku IS NOT NULL;
CREATE INDEX idx_products_tenant_barcode ON products(tenant_id, barcode) WHERE deleted_at IS NULL AND barcode IS NOT NULL;
CREATE INDEX idx_products_tenant_status ON products(tenant_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_products_name_search ON products USING gin(to_tsvector('simple', name));
CREATE INDEX idx_products_attributes ON products USING gin(attributes);
```

**Notes:**
- `type`: simple (no variants), variable (has variants), service (no stock), bundle (composed), raw_material (for manufacturing)
- `is_serialized`: Each unit has unique serial number tracking
- `is_batch_tracked`: Track by production batch with expiry dates
- `attributes` JSONB: Custom attributes (color, size, material) with GIN index for filtering

### product_variants

```sql
CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NULL,
    barcode VARCHAR(100) NULL,
    cost_price DECIMAL(15, 2) NULL,
    selling_price DECIMAL(15, 2) NOT NULL,
    weight DECIMAL(10, 3) NULL,
    attributes JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT uq_variants_tenant_sku UNIQUE (tenant_id, sku),
    CONSTRAINT uq_variants_tenant_barcode UNIQUE (tenant_id, barcode)
);

CREATE INDEX idx_variants_product ON product_variants(product_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_variants_tenant ON product_variants(tenant_id) WHERE deleted_at IS NULL;
```

### product_images

```sql
CREATE TABLE product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_id UUID NULL REFERENCES product_variants(id) ON DELETE SET NULL,
    url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500) NULL,
    alt_text VARCHAR(255) NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_product_images_product ON product_images(product_id);
```

### product_attributes

```sql
CREATE TABLE product_attributes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'text',
    options JSONB NULL,
    is_filterable BOOLEAN NOT NULL DEFAULT false,
    is_required BOOLEAN NOT NULL DEFAULT false,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_attributes_tenant_slug UNIQUE (tenant_id, slug),
    CONSTRAINT chk_attributes_type CHECK (type IN ('text', 'number', 'select', 'multiselect', 'boolean', 'color', 'date'))
);

CREATE INDEX idx_product_attributes_tenant ON product_attributes(tenant_id);
```

### price_lists

Multiple price lists per tenant (retail, wholesale, VIP, seasonal).

```sql
CREATE TABLE price_lists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    description TEXT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UZS',
    type VARCHAR(50) NOT NULL DEFAULT 'fixed',
    is_default BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    valid_from TIMESTAMP WITH TIME ZONE NULL,
    valid_until TIMESTAMP WITH TIME ZONE NULL,
    rules JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT uq_price_lists_tenant_slug UNIQUE (tenant_id, slug),
    CONSTRAINT chk_price_lists_type CHECK (type IN ('fixed', 'percentage_markup', 'percentage_discount'))
);

CREATE INDEX idx_price_lists_tenant ON price_lists(tenant_id) WHERE deleted_at IS NULL;
```

---

## 5. Warehouse Module

### warehouses

Physical warehouse/store locations.

```sql
CREATE TABLE warehouses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'warehouse',
    address TEXT NULL,
    city VARCHAR(100) NULL,
    phone VARCHAR(50) NULL,
    manager_id UUID NULL REFERENCES users(id) ON DELETE SET NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_default BOOLEAN NOT NULL DEFAULT false,
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT uq_warehouses_tenant_code UNIQUE (tenant_id, code),
    CONSTRAINT chk_warehouses_type CHECK (type IN ('warehouse', 'store', 'transit', 'production', 'defective'))
);

CREATE INDEX idx_warehouses_tenant ON warehouses(tenant_id) WHERE deleted_at IS NULL;
```

### stock_items

Current stock levels per product per warehouse.

```sql
CREATE TABLE stock_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_id UUID NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
    quantity DECIMAL(12, 4) NOT NULL DEFAULT 0,
    reserved_quantity DECIMAL(12, 4) NOT NULL DEFAULT 0,
    cost_price DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    avg_cost_price DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    last_received_at TIMESTAMP WITH TIME ZONE NULL,
    last_sold_at TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_stock_items UNIQUE (tenant_id, product_id, variant_id, warehouse_id)
);

CREATE INDEX idx_stock_items_tenant ON stock_items(tenant_id);
CREATE INDEX idx_stock_items_product ON stock_items(product_id);
CREATE INDEX idx_stock_items_warehouse ON stock_items(warehouse_id);
CREATE INDEX idx_stock_items_tenant_warehouse ON stock_items(tenant_id, warehouse_id);
CREATE INDEX idx_stock_items_low_stock ON stock_items(tenant_id) WHERE quantity <= 0;
```

### inventory_movements

All stock changes (receipts, shipments, transfers, adjustments).

```sql
CREATE TABLE inventory_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'completed',
    reference_type VARCHAR(50) NULL,
    reference_id UUID NULL,
    source_warehouse_id UUID NULL REFERENCES warehouses(id),
    destination_warehouse_id UUID NULL REFERENCES warehouses(id),
    notes TEXT NULL,
    performed_by UUID NOT NULL REFERENCES users(id),
    completed_at TIMESTAMP WITH TIME ZONE NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_movements_type CHECK (type IN ('in', 'out', 'transfer', 'adjustment', 'production', 'return', 'write_off')),
    CONSTRAINT chk_movements_status CHECK (status IN ('draft', 'pending', 'in_progress', 'completed', 'cancelled'))
);

CREATE INDEX idx_movements_tenant ON inventory_movements(tenant_id);
CREATE INDEX idx_movements_tenant_type ON inventory_movements(tenant_id, type);
CREATE INDEX idx_movements_tenant_created ON inventory_movements(tenant_id, created_at DESC);
CREATE INDEX idx_movements_reference ON inventory_movements(reference_type, reference_id);
```

### stock_reservations

```sql
CREATE TABLE stock_reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    stock_item_id UUID NOT NULL REFERENCES stock_items(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    warehouse_id UUID NOT NULL REFERENCES warehouses(id),
    quantity DECIMAL(12, 4) NOT NULL,
    reference_type VARCHAR(50) NOT NULL,
    reference_id UUID NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    expires_at TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_reservations_quantity CHECK (quantity > 0),
    CONSTRAINT chk_reservations_status CHECK (status IN ('active', 'fulfilled', 'cancelled', 'expired'))
);

CREATE INDEX idx_reservations_tenant ON stock_reservations(tenant_id);
CREATE INDEX idx_reservations_stock_item ON stock_reservations(stock_item_id);
CREATE INDEX idx_reservations_active ON stock_reservations(tenant_id, status) WHERE status = 'active';
```

### serial_numbers

```sql
CREATE TABLE serial_numbers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    serial_number VARCHAR(255) NOT NULL,
    warehouse_id UUID NULL REFERENCES warehouses(id),
    status VARCHAR(50) NOT NULL DEFAULT 'in_stock',
    purchase_order_id UUID NULL,
    sale_id UUID NULL,
    notes TEXT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_serial_numbers UNIQUE (tenant_id, product_id, serial_number),
    CONSTRAINT chk_serial_status CHECK (status IN ('in_stock', 'sold', 'reserved', 'defective', 'returned'))
);

CREATE INDEX idx_serial_numbers_tenant ON serial_numbers(tenant_id);
CREATE INDEX idx_serial_numbers_product ON serial_numbers(product_id);
CREATE INDEX idx_serial_numbers_status ON serial_numbers(tenant_id, status);
```

### batches

```sql
CREATE TABLE batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    batch_number VARCHAR(100) NOT NULL,
    warehouse_id UUID NOT NULL REFERENCES warehouses(id),
    quantity DECIMAL(12, 4) NOT NULL DEFAULT 0,
    cost_price DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    manufactured_at DATE NULL,
    expires_at DATE NULL,
    received_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    notes TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_batches UNIQUE (tenant_id, product_id, batch_number, warehouse_id),
    CONSTRAINT chk_batches_quantity CHECK (quantity >= 0)
);

CREATE INDEX idx_batches_tenant ON batches(tenant_id);
CREATE INDEX idx_batches_product ON batches(product_id);
CREATE INDEX idx_batches_expires ON batches(expires_at) WHERE expires_at IS NOT NULL;
```

---

## 6. POS Module

### pos_terminals

```sql
CREATE TABLE pos_terminals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    warehouse_id UUID NOT NULL REFERENCES warehouses(id),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'cashier',
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    settings JSONB DEFAULT '{}'::jsonb,
    receipt_template TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT uq_terminals_tenant_code UNIQUE (tenant_id, code),
    CONSTRAINT chk_terminals_type CHECK (type IN ('cashier', 'self_service', 'mobile')),
    CONSTRAINT chk_terminals_status CHECK (status IN ('active', 'inactive', 'maintenance'))
);

CREATE INDEX idx_terminals_tenant ON pos_terminals(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_terminals_warehouse ON pos_terminals(warehouse_id) WHERE deleted_at IS NULL;
```

### pos_sessions

Cashier shift sessions with cash reconciliation.

```sql
CREATE TABLE pos_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    terminal_id UUID NOT NULL REFERENCES pos_terminals(id),
    user_id UUID NOT NULL REFERENCES users(id),
    status VARCHAR(50) NOT NULL DEFAULT 'open',
    opened_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    closed_at TIMESTAMP WITH TIME ZONE NULL,
    opening_balance DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    closing_balance DECIMAL(15, 2) NULL,
    expected_balance DECIMAL(15, 2) NULL,
    cash_sales_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    card_sales_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_sales INTEGER NOT NULL DEFAULT 0,
    total_returns INTEGER NOT NULL DEFAULT 0,
    notes TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_sessions_status CHECK (status IN ('open', 'closed', 'suspended'))
);

CREATE INDEX idx_pos_sessions_tenant ON pos_sessions(tenant_id);
CREATE INDEX idx_pos_sessions_terminal ON pos_sessions(terminal_id);
CREATE INDEX idx_pos_sessions_open ON pos_sessions(tenant_id, status) WHERE status = 'open';
```

### sales

Completed sale transactions.

```sql
CREATE TABLE sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    session_id UUID NULL REFERENCES pos_sessions(id),
    terminal_id UUID NULL REFERENCES pos_terminals(id),
    customer_id UUID NULL,
    seller_id UUID NOT NULL REFERENCES users(id),
    warehouse_id UUID NOT NULL REFERENCES warehouses(id),
    number VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'completed',
    subtotal DECIMAL(15, 2) NOT NULL,
    discount_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    discount_percent DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(15, 2) NOT NULL,
    paid_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    change_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    payment_method VARCHAR(50) NOT NULL DEFAULT 'cash',
    loyalty_points_earned INTEGER NOT NULL DEFAULT 0,
    loyalty_points_used INTEGER NOT NULL DEFAULT 0,
    notes TEXT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    completed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_sales_tenant_number UNIQUE (tenant_id, number),
    CONSTRAINT chk_sales_status CHECK (status IN ('draft', 'completed', 'partially_returned', 'fully_returned', 'cancelled')),
    CONSTRAINT chk_sales_total CHECK (total_amount >= 0),
    CONSTRAINT chk_sales_payment CHECK (payment_method IN ('cash', 'card', 'transfer', 'mixed', 'credit', 'loyalty'))
);

CREATE INDEX idx_sales_tenant ON sales(tenant_id);
CREATE INDEX idx_sales_tenant_created ON sales(tenant_id, created_at DESC);
CREATE INDEX idx_sales_customer ON sales(customer_id) WHERE customer_id IS NOT NULL;
CREATE INDEX idx_sales_seller ON sales(seller_id);
CREATE INDEX idx_sales_session ON sales(session_id);
CREATE INDEX idx_sales_warehouse ON sales(warehouse_id);
CREATE INDEX idx_sales_number ON sales(tenant_id, number);
```

### sale_items

```sql
CREATE TABLE sale_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    variant_id UUID NULL REFERENCES product_variants(id),
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NULL,
    quantity DECIMAL(12, 4) NOT NULL,
    unit_price DECIMAL(15, 2) NOT NULL,
    cost_price DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    discount_percent DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    tax_rate DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(15, 2) NOT NULL,
    serial_number_id UUID NULL,
    batch_id UUID NULL,
    notes TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_sale_items_quantity CHECK (quantity > 0),
    CONSTRAINT chk_sale_items_price CHECK (unit_price >= 0)
);

CREATE INDEX idx_sale_items_sale ON sale_items(sale_id);
CREATE INDEX idx_sale_items_product ON sale_items(product_id);
CREATE INDEX idx_sale_items_tenant ON sale_items(tenant_id);
```

### sale_returns

```sql
CREATE TABLE sale_returns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    sale_id UUID NOT NULL REFERENCES sales(id),
    number VARCHAR(50) NOT NULL,
    reason VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'completed',
    total_amount DECIMAL(15, 2) NOT NULL,
    refund_method VARCHAR(50) NOT NULL DEFAULT 'cash',
    processed_by UUID NOT NULL REFERENCES users(id),
    notes TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_returns_tenant_number UNIQUE (tenant_id, number),
    CONSTRAINT chk_returns_status CHECK (status IN ('pending', 'approved', 'completed', 'rejected'))
);

CREATE INDEX idx_sale_returns_tenant ON sale_returns(tenant_id);
CREATE INDEX idx_sale_returns_sale ON sale_returns(sale_id);
```

### sale_return_items

```sql
CREATE TABLE sale_return_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    return_id UUID NOT NULL REFERENCES sale_returns(id) ON DELETE CASCADE,
    sale_item_id UUID NOT NULL REFERENCES sale_items(id),
    product_id UUID NOT NULL REFERENCES products(id),
    quantity DECIMAL(12, 4) NOT NULL,
    unit_price DECIMAL(15, 2) NOT NULL,
    total_amount DECIMAL(15, 2) NOT NULL,
    return_to_stock BOOLEAN NOT NULL DEFAULT true,
    warehouse_id UUID NULL REFERENCES warehouses(id),
    condition VARCHAR(50) NOT NULL DEFAULT 'good',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_return_items_quantity CHECK (quantity > 0),
    CONSTRAINT chk_return_items_condition CHECK (condition IN ('good', 'damaged', 'defective'))
);

CREATE INDEX idx_return_items_return ON sale_return_items(return_id);
```

### receipts

```sql
CREATE TABLE receipts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    sale_id UUID NOT NULL REFERENCES sales(id),
    number VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'sale',
    fiscal_number VARCHAR(100) NULL,
    content TEXT NOT NULL,
    format VARCHAR(20) NOT NULL DEFAULT 'text',
    printed_at TIMESTAMP WITH TIME ZONE NULL,
    emailed_at TIMESTAMP WITH TIME ZONE NULL,
    email_address VARCHAR(255) NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_receipts_type CHECK (type IN ('sale', 'return', 'copy')),
    CONSTRAINT chk_receipts_format CHECK (format IN ('text', 'html', 'pdf'))
);

CREATE INDEX idx_receipts_sale ON receipts(sale_id);
```

### payment_methods

```sql
CREATE TABLE payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_default BOOLEAN NOT NULL DEFAULT false,
    settings JSONB DEFAULT '{}'::jsonb,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_payment_methods_type CHECK (type IN ('cash', 'card', 'transfer', 'mobile_payment', 'credit', 'loyalty_points'))
);

CREATE INDEX idx_payment_methods_tenant ON payment_methods(tenant_id);
```

---

## 7. CRM Module

### customers

```sql
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL DEFAULT 'individual',
    first_name VARCHAR(100) NULL,
    last_name VARCHAR(100) NULL,
    company_name VARCHAR(255) NULL,
    email VARCHAR(255) NULL,
    phone VARCHAR(50) NULL,
    secondary_phone VARCHAR(50) NULL,
    tax_id VARCHAR(50) NULL,
    loyalty_tier VARCHAR(50) NOT NULL DEFAULT 'standard',
    loyalty_points INTEGER NOT NULL DEFAULT 0,
    total_purchases DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_orders INTEGER NOT NULL DEFAULT 0,
    average_order_value DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    last_purchase_at TIMESTAMP WITH TIME ZONE NULL,
    date_of_birth DATE NULL,
    gender VARCHAR(20) NULL,
    source VARCHAR(50) NULL,
    notes TEXT NULL,
    tags JSONB DEFAULT '[]'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT chk_customers_type CHECK (type IN ('individual', 'company', 'government')),
    CONSTRAINT chk_customers_loyalty CHECK (loyalty_tier IN ('standard', 'silver', 'gold', 'platinum', 'vip'))
);

CREATE INDEX idx_customers_tenant ON customers(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_phone ON customers(tenant_id, phone) WHERE deleted_at IS NULL AND phone IS NOT NULL;
CREATE INDEX idx_customers_email ON customers(tenant_id, email) WHERE deleted_at IS NULL AND email IS NOT NULL;
CREATE INDEX idx_customers_loyalty ON customers(tenant_id, loyalty_tier) WHERE deleted_at IS NULL;
CREATE INDEX idx_customers_name_search ON customers USING gin(
    to_tsvector('simple', coalesce(first_name, '') || ' ' || coalesce(last_name, '') || ' ' || coalesce(company_name, ''))
);
CREATE INDEX idx_customers_tags ON customers USING gin(tags);
```

### customer_addresses

```sql
CREATE TABLE customer_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL DEFAULT 'shipping',
    label VARCHAR(100) NULL,
    address_line_1 VARCHAR(255) NOT NULL,
    address_line_2 VARCHAR(255) NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NULL,
    postal_code VARCHAR(20) NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'Uzbekistan',
    is_default BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_addresses_type CHECK (type IN ('shipping', 'billing', 'office', 'home'))
);

CREATE INDEX idx_customer_addresses_customer ON customer_addresses(customer_id);
```

### customer_interactions

```sql
CREATE TABLE customer_interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    user_id UUID NULL REFERENCES users(id),
    type VARCHAR(50) NOT NULL,
    channel VARCHAR(50) NOT NULL DEFAULT 'in_person',
    subject VARCHAR(255) NULL,
    content TEXT NULL,
    outcome VARCHAR(100) NULL,
    next_action VARCHAR(255) NULL,
    next_action_date DATE NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_interactions_type CHECK (type IN ('call', 'email', 'visit', 'meeting', 'note', 'complaint', 'feedback')),
    CONSTRAINT chk_interactions_channel CHECK (channel IN ('in_person', 'phone', 'email', 'telegram', 'whatsapp', 'web'))
);

CREATE INDEX idx_interactions_customer ON customer_interactions(customer_id);
CREATE INDEX idx_interactions_tenant_created ON customer_interactions(tenant_id, created_at DESC);
```

### leads

```sql
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    customer_id UUID NULL,
    assigned_to UUID NULL REFERENCES users(id),
    stage_id UUID NOT NULL,
    title VARCHAR(255) NOT NULL,
    company_name VARCHAR(255) NULL,
    contact_name VARCHAR(255) NULL,
    email VARCHAR(255) NULL,
    phone VARCHAR(50) NULL,
    estimated_value DECIMAL(15, 2) NULL,
    probability INTEGER NOT NULL DEFAULT 0,
    source VARCHAR(50) NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'medium',
    expected_close_date DATE NULL,
    won_at TIMESTAMP WITH TIME ZONE NULL,
    lost_at TIMESTAMP WITH TIME ZONE NULL,
    lost_reason VARCHAR(255) NULL,
    notes TEXT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT chk_leads_priority CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    CONSTRAINT chk_leads_probability CHECK (probability >= 0 AND probability <= 100)
);

CREATE INDEX idx_leads_tenant ON leads(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_leads_assigned ON leads(assigned_to) WHERE deleted_at IS NULL;
CREATE INDEX idx_leads_stage ON leads(stage_id) WHERE deleted_at IS NULL;
```

### lead_stages

```sql
CREATE TABLE lead_stages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    color VARCHAR(7) NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_won BOOLEAN NOT NULL DEFAULT false,
    is_lost BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_lead_stages_tenant_slug UNIQUE (tenant_id, slug)
);

CREATE INDEX idx_lead_stages_tenant ON lead_stages(tenant_id);
```

### tasks

```sql
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    assigned_to UUID NOT NULL REFERENCES users(id),
    created_by UUID NOT NULL REFERENCES users(id),
    customer_id UUID NULL,
    lead_id UUID NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'task',
    priority VARCHAR(20) NOT NULL DEFAULT 'medium',
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    due_date TIMESTAMP WITH TIME ZONE NULL,
    completed_at TIMESTAMP WITH TIME ZONE NULL,
    reminder_at TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_tasks_type CHECK (type IN ('task', 'call', 'meeting', 'email', 'follow_up')),
    CONSTRAINT chk_tasks_priority CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    CONSTRAINT chk_tasks_status CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled'))
);

CREATE INDEX idx_tasks_assigned ON tasks(assigned_to, status);
CREATE INDEX idx_tasks_due ON tasks(due_date) WHERE status NOT IN ('completed', 'cancelled');
```

### loyalty_transactions

```sql
CREATE TABLE loyalty_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL,
    sale_id UUID NULL,
    type VARCHAR(50) NOT NULL,
    points INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    description VARCHAR(255) NULL,
    created_by UUID NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_loyalty_type CHECK (type IN ('earned', 'redeemed', 'adjusted', 'expired', 'bonus'))
);

CREATE INDEX idx_loyalty_customer ON loyalty_transactions(customer_id);
CREATE INDEX idx_loyalty_tenant_created ON loyalty_transactions(tenant_id, created_at DESC);
```

### segments

```sql
CREATE TABLE segments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'dynamic',
    rules JSONB NOT NULL DEFAULT '[]'::jsonb,
    customer_count INTEGER NOT NULL DEFAULT 0,
    last_calculated_at TIMESTAMP WITH TIME ZONE NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_segments_type CHECK (type IN ('dynamic', 'static', 'manual'))
);

CREATE INDEX idx_segments_tenant ON segments(tenant_id);
```

---

## 8. Purchasing Module

### suppliers

```sql
CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NULL,
    company_name VARCHAR(255) NULL,
    contact_person VARCHAR(255) NULL,
    email VARCHAR(255) NULL,
    phone VARCHAR(50) NULL,
    secondary_phone VARCHAR(50) NULL,
    tax_id VARCHAR(50) NULL,
    address TEXT NULL,
    city VARCHAR(100) NULL,
    country VARCHAR(100) NULL,
    payment_terms INTEGER NOT NULL DEFAULT 30,
    currency VARCHAR(3) NOT NULL DEFAULT 'UZS',
    bank_details JSONB NULL,
    rating DECIMAL(3, 2) NULL,
    total_orders INTEGER NOT NULL DEFAULT 0,
    total_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    outstanding_debt DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    notes TEXT NULL,
    tags JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT uq_suppliers_tenant_code UNIQUE (tenant_id, code)
);

CREATE INDEX idx_suppliers_tenant ON suppliers(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_suppliers_name ON suppliers(tenant_id, name) WHERE deleted_at IS NULL;
```

### purchase_orders

```sql
CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    warehouse_id UUID NOT NULL REFERENCES warehouses(id),
    created_by UUID NOT NULL REFERENCES users(id),
    approved_by UUID NULL REFERENCES users(id),
    number VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'draft',
    subtotal DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    shipping_cost DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    paid_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) NOT NULL DEFAULT 'UZS',
    exchange_rate DECIMAL(12, 6) NOT NULL DEFAULT 1.000000,
    expected_delivery_date DATE NULL,
    delivered_at TIMESTAMP WITH TIME ZONE NULL,
    approved_at TIMESTAMP WITH TIME ZONE NULL,
    notes TEXT NULL,
    internal_notes TEXT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_purchase_orders_number UNIQUE (tenant_id, number),
    CONSTRAINT chk_po_status CHECK (status IN ('draft', 'pending_approval', 'approved', 'ordered', 'partially_received', 'received', 'cancelled'))
);

CREATE INDEX idx_purchase_orders_tenant ON purchase_orders(tenant_id);
CREATE INDEX idx_purchase_orders_supplier ON purchase_orders(supplier_id);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(tenant_id, status);
CREATE INDEX idx_purchase_orders_created ON purchase_orders(tenant_id, created_at DESC);
```

### purchase_order_items

```sql
CREATE TABLE purchase_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    variant_id UUID NULL REFERENCES product_variants(id),
    quantity_ordered DECIMAL(12, 4) NOT NULL,
    quantity_received DECIMAL(12, 4) NOT NULL DEFAULT 0,
    unit_price DECIMAL(15, 2) NOT NULL,
    discount_percent DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    tax_rate DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(15, 2) NOT NULL,
    notes TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_poi_quantity CHECK (quantity_ordered > 0)
);

CREATE INDEX idx_po_items_order ON purchase_order_items(purchase_order_id);
CREATE INDEX idx_po_items_product ON purchase_order_items(product_id);
```

### supplier_payments

```sql
CREATE TABLE supplier_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    purchase_order_id UUID NULL REFERENCES purchase_orders(id),
    number VARCHAR(50) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    reference_number VARCHAR(100) NULL,
    paid_by UUID NOT NULL REFERENCES users(id),
    notes TEXT NULL,
    paid_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_supplier_payments_number UNIQUE (tenant_id, number),
    CONSTRAINT chk_sp_amount CHECK (amount > 0)
);

CREATE INDEX idx_supplier_payments_supplier ON supplier_payments(supplier_id);
CREATE INDEX idx_supplier_payments_tenant ON supplier_payments(tenant_id);
```

### supplier_debts

```sql
CREATE TABLE supplier_debts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id),
    original_amount DECIMAL(15, 2) NOT NULL,
    remaining_amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UZS',
    due_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_sd_status CHECK (status IN ('active', 'partially_paid', 'paid', 'overdue', 'written_off'))
);

CREATE INDEX idx_supplier_debts_supplier ON supplier_debts(supplier_id);
CREATE INDEX idx_supplier_debts_due ON supplier_debts(due_date) WHERE status IN ('active', 'partially_paid');
```

---

## 9. Finance Module

### accounts

Chart of accounts for double-entry bookkeeping.

```sql
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    parent_id UUID NULL REFERENCES accounts(id),
    code VARCHAR(20) NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    category VARCHAR(50) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UZS',
    balance DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    is_system BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    description TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT uq_accounts_tenant_code UNIQUE (tenant_id, code),
    CONSTRAINT chk_accounts_type CHECK (type IN ('asset', 'liability', 'equity', 'revenue', 'expense')),
    CONSTRAINT chk_accounts_category CHECK (category IN ('cash', 'bank', 'receivable', 'payable', 'inventory', 'fixed_asset', 'income', 'cogs', 'operating_expense', 'other'))
);

CREATE INDEX idx_accounts_tenant ON accounts(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_accounts_type ON accounts(tenant_id, type) WHERE deleted_at IS NULL;
```

### transactions

Financial transactions (journal entries).

```sql
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id),
    category_id UUID NULL,
    type VARCHAR(50) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    balance_after DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UZS',
    exchange_rate DECIMAL(12, 6) NOT NULL DEFAULT 1.000000,
    reference_type VARCHAR(50) NULL,
    reference_id UUID NULL,
    counterparty_name VARCHAR(255) NULL,
    description VARCHAR(500) NOT NULL,
    notes TEXT NULL,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    reconciled BOOLEAN NOT NULL DEFAULT false,
    reconciled_at TIMESTAMP WITH TIME ZONE NULL,
    created_by UUID NOT NULL REFERENCES users(id),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_transactions_type CHECK (type IN ('debit', 'credit'))
);

CREATE INDEX idx_transactions_tenant ON transactions(tenant_id);
CREATE INDEX idx_transactions_account ON transactions(account_id);
CREATE INDEX idx_transactions_tenant_date ON transactions(tenant_id, transaction_date DESC);
CREATE INDEX idx_transactions_reference ON transactions(reference_type, reference_id);
```

### transaction_categories

```sql
CREATE TABLE transaction_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    parent_id UUID NULL REFERENCES transaction_categories(id),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    color VARCHAR(7) NULL,
    icon VARCHAR(50) NULL,
    is_system BOOLEAN NOT NULL DEFAULT false,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_tx_categories_tenant_slug UNIQUE (tenant_id, slug),
    CONSTRAINT chk_tx_categories_type CHECK (type IN ('income', 'expense', 'transfer'))
);

CREATE INDEX idx_tx_categories_tenant ON transaction_categories(tenant_id);
```

### debts

Customer debts (accounts receivable).

```sql
CREATE TABLE debts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL,
    sale_id UUID NULL,
    original_amount DECIMAL(15, 2) NOT NULL,
    remaining_amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'UZS',
    due_date DATE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    notes TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_debts_status CHECK (status IN ('active', 'partially_paid', 'paid', 'overdue', 'written_off')),
    CONSTRAINT chk_debts_amount CHECK (original_amount > 0)
);

CREATE INDEX idx_debts_tenant ON debts(tenant_id);
CREATE INDEX idx_debts_customer ON debts(customer_id);
CREATE INDEX idx_debts_status ON debts(tenant_id, status);
CREATE INDEX idx_debts_due ON debts(due_date) WHERE status IN ('active', 'partially_paid');
```

### debt_payments

```sql
CREATE TABLE debt_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    debt_id UUID NOT NULL REFERENCES debts(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    reference_number VARCHAR(100) NULL,
    received_by UUID NOT NULL REFERENCES users(id),
    notes TEXT NULL,
    paid_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_debt_payments_amount CHECK (amount > 0)
);

CREATE INDEX idx_debt_payments_debt ON debt_payments(debt_id);
CREATE INDEX idx_debt_payments_customer ON debt_payments(customer_id);
```

### tax_records

```sql
CREATE TABLE tax_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    taxable_amount DECIMAL(15, 2) NOT NULL,
    tax_rate DECIMAL(5, 2) NOT NULL,
    tax_amount DECIMAL(15, 2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'calculated',
    filed_at TIMESTAMP WITH TIME ZONE NULL,
    paid_at TIMESTAMP WITH TIME ZONE NULL,
    reference_number VARCHAR(100) NULL,
    notes TEXT NULL,
    details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_tax_type CHECK (type IN ('vat', 'income_tax', 'social_tax', 'property_tax', 'other')),
    CONSTRAINT chk_tax_status CHECK (status IN ('calculated', 'filed', 'paid', 'overdue'))
);

CREATE INDEX idx_tax_records_tenant ON tax_records(tenant_id);
CREATE INDEX idx_tax_records_period ON tax_records(tenant_id, period_start, period_end);
```

### budgets

```sql
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category_id UUID NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'monthly',
    planned_amount DECIMAL(15, 2) NOT NULL,
    actual_amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    notes TEXT NULL,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_budgets_type CHECK (type IN ('monthly', 'quarterly', 'annual', 'custom')),
    CONSTRAINT chk_budgets_status CHECK (status IN ('draft', 'active', 'closed', 'exceeded'))
);

CREATE INDEX idx_budgets_tenant ON budgets(tenant_id);
CREATE INDEX idx_budgets_period ON budgets(tenant_id, period_start, period_end);
```

### financial_reports

```sql
CREATE TABLE financial_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    data JSONB NOT NULL,
    generated_by UUID NOT NULL REFERENCES users(id),
    generated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_reports_type CHECK (type IN ('profit_loss', 'balance_sheet', 'cash_flow', 'sales_report', 'inventory_valuation', 'tax_report', 'custom'))
);

CREATE INDEX idx_financial_reports_tenant ON financial_reports(tenant_id);
CREATE INDEX idx_financial_reports_type ON financial_reports(tenant_id, type);
```

---

## 10. Manufacturing Module

### bill_of_materials

```sql
CREATE TABLE bill_of_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    name VARCHAR(255) NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    output_quantity DECIMAL(12, 4) NOT NULL DEFAULT 1,
    estimated_time_minutes INTEGER NULL,
    labor_cost DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    overhead_cost DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_material_cost DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    notes TEXT NULL,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT chk_bom_status CHECK (status IN ('draft', 'active', 'inactive', 'archived'))
);

CREATE INDEX idx_bom_tenant ON bill_of_materials(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_bom_product ON bill_of_materials(product_id) WHERE deleted_at IS NULL;
```

### bom_components

```sql
CREATE TABLE bom_components (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    bom_id UUID NOT NULL REFERENCES bill_of_materials(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    variant_id UUID NULL REFERENCES product_variants(id),
    quantity DECIMAL(12, 4) NOT NULL,
    unit VARCHAR(20) NOT NULL DEFAULT 'pcs',
    waste_percent DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    is_optional BOOLEAN NOT NULL DEFAULT false,
    substitute_product_id UUID NULL REFERENCES products(id),
    notes TEXT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_bom_components_qty CHECK (quantity > 0)
);

CREATE INDEX idx_bom_components_bom ON bom_components(bom_id);
CREATE INDEX idx_bom_components_product ON bom_components(product_id);
```

### production_orders

```sql
CREATE TABLE production_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    bom_id UUID NOT NULL REFERENCES bill_of_materials(id),
    product_id UUID NOT NULL REFERENCES products(id),
    warehouse_id UUID NOT NULL REFERENCES warehouses(id),
    number VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'planned',
    planned_quantity DECIMAL(12, 4) NOT NULL,
    produced_quantity DECIMAL(12, 4) NOT NULL DEFAULT 0,
    defective_quantity DECIMAL(12, 4) NOT NULL DEFAULT 0,
    planned_start DATE NOT NULL,
    planned_end DATE NOT NULL,
    actual_start TIMESTAMP WITH TIME ZONE NULL,
    actual_end TIMESTAMP WITH TIME ZONE NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'medium',
    assigned_to UUID NULL REFERENCES users(id),
    created_by UUID NOT NULL REFERENCES users(id),
    total_cost DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    notes TEXT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_production_orders_number UNIQUE (tenant_id, number),
    CONSTRAINT chk_prod_status CHECK (status IN ('planned', 'in_progress', 'completed', 'cancelled', 'on_hold')),
    CONSTRAINT chk_prod_priority CHECK (priority IN ('low', 'medium', 'high', 'urgent'))
);

CREATE INDEX idx_production_orders_tenant ON production_orders(tenant_id);
CREATE INDEX idx_production_orders_status ON production_orders(tenant_id, status);
CREATE INDEX idx_production_orders_dates ON production_orders(planned_start, planned_end);
```

### production_stages

```sql
CREATE TABLE production_stages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    production_order_id UUID NOT NULL REFERENCES production_orders(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    assigned_to UUID NULL REFERENCES users(id),
    estimated_minutes INTEGER NULL,
    actual_minutes INTEGER NULL,
    started_at TIMESTAMP WITH TIME ZONE NULL,
    completed_at TIMESTAMP WITH TIME ZONE NULL,
    notes TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_stages_status CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped', 'failed'))
);

CREATE INDEX idx_production_stages_order ON production_stages(production_order_id);
```

### production_logs

```sql
CREATE TABLE production_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    production_order_id UUID NOT NULL REFERENCES production_orders(id) ON DELETE CASCADE,
    stage_id UUID NULL REFERENCES production_stages(id),
    type VARCHAR(50) NOT NULL,
    quantity DECIMAL(12, 4) NULL,
    description TEXT NULL,
    logged_by UUID NOT NULL REFERENCES users(id),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_prod_logs_type CHECK (type IN ('started', 'completed', 'defect', 'material_used', 'note', 'quality_check', 'pause', 'resume'))
);

CREATE INDEX idx_production_logs_order ON production_logs(production_order_id);
CREATE INDEX idx_production_logs_created ON production_logs(tenant_id, created_at DESC);
```

---

## 11. HR Module

### departments

```sql
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    parent_id UUID NULL REFERENCES departments(id),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL,
    head_id UUID NULL,
    description TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_departments_tenant_code UNIQUE (tenant_id, code)
);

CREATE INDEX idx_departments_tenant ON departments(tenant_id);
```

### positions

```sql
CREATE TABLE positions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    department_id UUID NULL REFERENCES departments(id),
    title VARCHAR(255) NOT NULL,
    code VARCHAR(50) NULL,
    min_salary DECIMAL(15, 2) NULL,
    max_salary DECIMAL(15, 2) NULL,
    description TEXT NULL,
    requirements TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_positions_tenant ON positions(tenant_id);
CREATE INDEX idx_positions_department ON positions(department_id);
```

### employees

```sql
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NULL REFERENCES users(id),
    department_id UUID NULL REFERENCES departments(id),
    position_id UUID NULL REFERENCES positions(id),
    manager_id UUID NULL REFERENCES employees(id),
    employee_number VARCHAR(50) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100) NULL,
    date_of_birth DATE NULL,
    gender VARCHAR(10) NULL,
    phone VARCHAR(50) NULL,
    personal_email VARCHAR(255) NULL,
    address TEXT NULL,
    passport_number VARCHAR(50) NULL,
    tax_id VARCHAR(50) NULL,
    hire_date DATE NOT NULL,
    termination_date DATE NULL,
    employment_type VARCHAR(50) NOT NULL DEFAULT 'full_time',
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    salary DECIMAL(15, 2) NULL,
    salary_currency VARCHAR(3) NOT NULL DEFAULT 'UZS',
    bank_account VARCHAR(50) NULL,
    emergency_contact JSONB NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT uq_employees_tenant_number UNIQUE (tenant_id, employee_number),
    CONSTRAINT chk_employees_type CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'intern', 'freelance')),
    CONSTRAINT chk_employees_status CHECK (status IN ('active', 'on_leave', 'suspended', 'terminated'))
);

CREATE INDEX idx_employees_tenant ON employees(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_employees_department ON employees(department_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_employees_status ON employees(tenant_id, status) WHERE deleted_at IS NULL;
```

### attendance_records

```sql
CREATE TABLE attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    check_in TIMESTAMP WITH TIME ZONE NULL,
    check_out TIMESTAMP WITH TIME ZONE NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'present',
    worked_hours DECIMAL(5, 2) NULL,
    overtime_hours DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    notes TEXT NULL,
    approved_by UUID NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_attendance_employee_date UNIQUE (employee_id, date),
    CONSTRAINT chk_attendance_status CHECK (status IN ('present', 'absent', 'late', 'half_day', 'remote', 'holiday', 'sick_leave', 'vacation'))
);

CREATE INDEX idx_attendance_employee ON attendance_records(employee_id);
CREATE INDEX idx_attendance_date ON attendance_records(tenant_id, date);
```

### payroll_records

```sql
CREATE TABLE payroll_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'draft',
    total_gross DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_deductions DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_net DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    employee_count INTEGER NOT NULL DEFAULT 0,
    processed_by UUID NULL REFERENCES users(id),
    approved_by UUID NULL REFERENCES users(id),
    processed_at TIMESTAMP WITH TIME ZONE NULL,
    paid_at TIMESTAMP WITH TIME ZONE NULL,
    notes TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_payroll_status CHECK (status IN ('draft', 'calculated', 'approved', 'paid', 'cancelled'))
);

CREATE INDEX idx_payroll_records_tenant ON payroll_records(tenant_id);
CREATE INDEX idx_payroll_records_period ON payroll_records(tenant_id, period_start);
```

### payroll_items

```sql
CREATE TABLE payroll_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    payroll_id UUID NOT NULL REFERENCES payroll_records(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES employees(id),
    base_salary DECIMAL(15, 2) NOT NULL,
    overtime_pay DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    bonuses DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    allowances DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    gross_pay DECIMAL(15, 2) NOT NULL,
    tax_deduction DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    social_security DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    other_deductions DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_deductions DECIMAL(15, 2) NOT NULL,
    net_pay DECIMAL(15, 2) NOT NULL,
    worked_days INTEGER NOT NULL DEFAULT 0,
    overtime_hours DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    notes TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_payroll_items UNIQUE (payroll_id, employee_id)
);

CREATE INDEX idx_payroll_items_payroll ON payroll_items(payroll_id);
CREATE INDEX idx_payroll_items_employee ON payroll_items(employee_id);
```

### leave_requests

```sql
CREATE TABLE leave_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    approved_by UUID NULL REFERENCES users(id),
    type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days_count INTEGER NOT NULL,
    reason TEXT NULL,
    rejection_reason TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_leave_type CHECK (type IN ('annual', 'sick', 'personal', 'maternity', 'paternity', 'unpaid', 'study', 'other')),
    CONSTRAINT chk_leave_status CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    CONSTRAINT chk_leave_dates CHECK (end_date >= start_date)
);

CREATE INDEX idx_leave_requests_employee ON leave_requests(employee_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(status) WHERE status = 'pending';
```

---

## 12. Integrations Module

### marketplace_connections

```sql
CREATE TABLE marketplace_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    credentials JSONB NOT NULL,
    settings JSONB DEFAULT '{}'::jsonb,
    last_sync_at TIMESTAMP WITH TIME ZONE NULL,
    sync_frequency_minutes INTEGER NOT NULL DEFAULT 60,
    error_count INTEGER NOT NULL DEFAULT 0,
    last_error TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT chk_marketplace_platform CHECK (platform IN ('uzum', 'olx', 'telegram_shop', 'custom_api', 'woocommerce', 'other')),
    CONSTRAINT chk_marketplace_status CHECK (status IN ('active', 'paused', 'error', 'disconnected'))
);

CREATE INDEX idx_marketplace_tenant ON marketplace_connections(tenant_id) WHERE deleted_at IS NULL;
```

### sync_logs

```sql
CREATE TABLE sync_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    connection_id UUID NOT NULL REFERENCES marketplace_connections(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    direction VARCHAR(10) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'started',
    items_processed INTEGER NOT NULL DEFAULT 0,
    items_failed INTEGER NOT NULL DEFAULT 0,
    items_skipped INTEGER NOT NULL DEFAULT 0,
    error_details JSONB NULL,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_sync_type CHECK (type IN ('products', 'stock', 'orders', 'prices', 'customers', 'full')),
    CONSTRAINT chk_sync_direction CHECK (direction IN ('push', 'pull', 'both')),
    CONSTRAINT chk_sync_status CHECK (status IN ('started', 'in_progress', 'completed', 'failed', 'partial'))
);

CREATE INDEX idx_sync_logs_connection ON sync_logs(connection_id);
CREATE INDEX idx_sync_logs_created ON sync_logs(tenant_id, created_at DESC);
```

### webhook_endpoints

```sql
CREATE TABLE webhook_endpoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    url VARCHAR(500) NOT NULL,
    secret VARCHAR(255) NOT NULL,
    events JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    description VARCHAR(255) NULL,
    last_triggered_at TIMESTAMP WITH TIME ZONE NULL,
    failure_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL
);

CREATE INDEX idx_webhooks_tenant ON webhook_endpoints(tenant_id) WHERE deleted_at IS NULL;
```

### api_keys

```sql
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    name VARCHAR(255) NOT NULL,
    key_hash VARCHAR(255) NOT NULL UNIQUE,
    key_prefix VARCHAR(10) NOT NULL,
    permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
    rate_limit INTEGER NOT NULL DEFAULT 1000,
    expires_at TIMESTAMP WITH TIME ZONE NULL,
    last_used_at TIMESTAMP WITH TIME ZONE NULL,
    last_used_ip INET NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL
);

CREATE INDEX idx_api_keys_hash ON api_keys(key_hash) WHERE deleted_at IS NULL AND is_active = true;
CREATE INDEX idx_api_keys_tenant ON api_keys(tenant_id) WHERE deleted_at IS NULL;
```

---

## 13. Notifications Module

### notifications

```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL,
    channel VARCHAR(50) NOT NULL DEFAULT 'in_app',
    title VARCHAR(255) NOT NULL,
    body TEXT NULL,
    data JSONB DEFAULT '{}'::jsonb,
    action_url VARCHAR(500) NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'normal',
    is_read BOOLEAN NOT NULL DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE NULL,
    sent_at TIMESTAMP WITH TIME ZONE NULL,
    expires_at TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_notifications_channel CHECK (channel IN ('in_app', 'email', 'sms', 'push', 'telegram')),
    CONSTRAINT chk_notifications_priority CHECK (priority IN ('low', 'normal', 'high', 'urgent'))
);

CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications(user_id) WHERE is_read = false;
```

### notification_templates

```sql
CREATE TABLE notification_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NULL REFERENCES tenants(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL,
    channel VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NULL,
    body_template TEXT NOT NULL,
    variables JSONB DEFAULT '[]'::jsonb,
    is_system BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notification_templates_type ON notification_templates(type, channel);
```

### notification_preferences

```sql
CREATE TABLE notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notification_type VARCHAR(100) NOT NULL,
    channel VARCHAR(50) NOT NULL,
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_notification_prefs UNIQUE (user_id, notification_type, channel)
);

CREATE INDEX idx_notification_prefs_user ON notification_preferences(user_id);
```

---

## 14. Files Module

### files

```sql
CREATE TABLE files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    uploaded_by UUID NOT NULL REFERENCES users(id),
    original_name VARCHAR(500) NOT NULL,
    storage_key VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size_bytes BIGINT NOT NULL,
    width INTEGER NULL,
    height INTEGER NULL,
    thumbnail_key VARCHAR(500) NULL,
    bucket VARCHAR(100) NOT NULL DEFAULT 'erp-files',
    checksum VARCHAR(64) NULL,
    is_public BOOLEAN NOT NULL DEFAULT false,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL,

    CONSTRAINT chk_files_size CHECK (size_bytes > 0)
);

CREATE INDEX idx_files_tenant ON files(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_files_storage_key ON files(storage_key);
```

### file_associations

Polymorphic file-to-entity relationships.

```sql
CREATE TABLE file_associations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    file_id UUID NOT NULL REFERENCES files(id) ON DELETE CASCADE,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID NOT NULL,
    association_type VARCHAR(50) NOT NULL DEFAULT 'attachment',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_file_associations UNIQUE (file_id, entity_type, entity_id, association_type)
);

CREATE INDEX idx_file_assoc_entity ON file_associations(entity_type, entity_id);
CREATE INDEX idx_file_assoc_file ON file_associations(file_id);
```

---

## 15. Indexes Strategy

### Index Types Used

| Index Type | Use Case | Example |
|-----------|----------|---------|
| B-tree (default) | Equality and range queries | `idx_products_tenant_sku` |
| GIN | JSONB containment, full-text search, arrays | `idx_products_attributes` |
| Partial | Filtered queries (soft delete, status) | `WHERE deleted_at IS NULL` |
| Composite | Multi-column queries | `(tenant_id, created_at DESC)` |
| Unique | Data integrity | `uq_products_tenant_sku` |

### Performance Rules

1. Every `tenant_id` column has an index (most queries filter by tenant)
2. Foreign keys always have indexes for JOIN performance
3. Composite indexes follow "most selective first" ordering
4. Partial indexes exclude soft-deleted records
5. JSONB columns with query patterns get GIN indexes
6. Full-text search uses `to_tsvector` with GIN indexes
7. Tables over 10M rows are partitioned by date (audit_logs, transactions)

### Connection Pooling

- PgBouncer in transaction mode
- Max 100 connections per backend pod
- Statement-level timeout: 30 seconds
- Advisory locks for critical inventory operations
