export const PERMISSIONS = {
  // Tenant management
  TENANT_READ: 'tenant:read',
  TENANT_UPDATE: 'tenant:update',
  TENANT_DELETE: 'tenant:delete',

  // User management
  USERS_CREATE: 'users:create',
  USERS_READ: 'users:read',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',

  // Roles management
  ROLES_CREATE: 'roles:create',
  ROLES_READ: 'roles:read',
  ROLES_UPDATE: 'roles:update',
  ROLES_DELETE: 'roles:delete',

  // Products
  PRODUCTS_CREATE: 'products:create',
  PRODUCTS_READ: 'products:read',
  PRODUCTS_UPDATE: 'products:update',
  PRODUCTS_DELETE: 'products:delete',
  PRODUCTS_IMPORT: 'products:import',
  PRODUCTS_EXPORT: 'products:export',

  // Warehouse
  WAREHOUSE_CREATE: 'warehouse:create',
  WAREHOUSE_READ: 'warehouse:read',
  WAREHOUSE_UPDATE: 'warehouse:update',
  WAREHOUSE_DELETE: 'warehouse:delete',
  STOCK_MANAGE: 'stock:manage',
  STOCK_ADJUST: 'stock:adjust',
  STOCK_TRANSFER: 'stock:transfer',

  // POS / Sales
  POS_ACCESS: 'pos:access',
  POS_OPEN_SESSION: 'pos:open_session',
  POS_CLOSE_SESSION: 'pos:close_session',
  SALES_CREATE: 'sales:create',
  SALES_READ: 'sales:read',
  SALES_RETURN: 'sales:return',
  SALES_VOID: 'sales:void',
  SALES_DISCOUNT: 'sales:discount',

  // CRM
  CUSTOMERS_CREATE: 'customers:create',
  CUSTOMERS_READ: 'customers:read',
  CUSTOMERS_UPDATE: 'customers:update',
  CUSTOMERS_DELETE: 'customers:delete',
  LEADS_CREATE: 'leads:create',
  LEADS_READ: 'leads:read',
  LEADS_UPDATE: 'leads:update',
  LEADS_DELETE: 'leads:delete',

  // Purchasing
  PURCHASES_CREATE: 'purchases:create',
  PURCHASES_READ: 'purchases:read',
  PURCHASES_UPDATE: 'purchases:update',
  PURCHASES_APPROVE: 'purchases:approve',
  SUPPLIERS_CREATE: 'suppliers:create',
  SUPPLIERS_READ: 'suppliers:read',
  SUPPLIERS_UPDATE: 'suppliers:update',
  SUPPLIERS_DELETE: 'suppliers:delete',

  // Finance
  FINANCE_READ: 'finance:read',
  FINANCE_CREATE: 'finance:create',
  FINANCE_UPDATE: 'finance:update',
  FINANCE_DELETE: 'finance:delete',
  FINANCE_APPROVE: 'finance:approve',
  REPORTS_VIEW: 'reports:view',
  REPORTS_EXPORT: 'reports:export',

  // Manufacturing
  MANUFACTURING_READ: 'manufacturing:read',
  MANUFACTURING_CREATE: 'manufacturing:create',
  MANUFACTURING_UPDATE: 'manufacturing:update',
  MANUFACTURING_DELETE: 'manufacturing:delete',

  // HR
  HR_READ: 'hr:read',
  HR_CREATE: 'hr:create',
  HR_UPDATE: 'hr:update',
  HR_DELETE: 'hr:delete',
  PAYROLL_MANAGE: 'payroll:manage',
  ATTENDANCE_MANAGE: 'attendance:manage',

  // Analytics
  ANALYTICS_VIEW: 'analytics:view',
  ANALYTICS_EXPORT: 'analytics:export',

  // Integrations
  INTEGRATIONS_MANAGE: 'integrations:manage',
  API_KEYS_MANAGE: 'api_keys:manage',

  // Settings
  SETTINGS_MANAGE: 'settings:manage',

  // Audit
  AUDIT_VIEW: 'audit:view',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export interface RoleDefinition {
  name: string;
  description: string;
  permissions: Permission[];
  is_system: boolean;
}

export const DEFAULT_ROLES: Record<string, RoleDefinition> = {
  SUPER_ADMIN: {
    name: 'Super Admin',
    description: 'Full system access across all tenants',
    permissions: ALL_PERMISSIONS,
    is_system: true,
  },
  ADMIN: {
    name: 'Admin',
    description: 'Full access within tenant',
    permissions: ALL_PERMISSIONS,
    is_system: true,
  },
  MANAGER: {
    name: 'Manager',
    description: 'Manages products, warehouse, sales, and customers',
    permissions: [
      PERMISSIONS.PRODUCTS_CREATE,
      PERMISSIONS.PRODUCTS_READ,
      PERMISSIONS.PRODUCTS_UPDATE,
      PERMISSIONS.PRODUCTS_DELETE,
      PERMISSIONS.PRODUCTS_IMPORT,
      PERMISSIONS.PRODUCTS_EXPORT,
      PERMISSIONS.WAREHOUSE_CREATE,
      PERMISSIONS.WAREHOUSE_READ,
      PERMISSIONS.WAREHOUSE_UPDATE,
      PERMISSIONS.STOCK_MANAGE,
      PERMISSIONS.STOCK_ADJUST,
      PERMISSIONS.STOCK_TRANSFER,
      PERMISSIONS.POS_ACCESS,
      PERMISSIONS.POS_OPEN_SESSION,
      PERMISSIONS.POS_CLOSE_SESSION,
      PERMISSIONS.SALES_CREATE,
      PERMISSIONS.SALES_READ,
      PERMISSIONS.SALES_RETURN,
      PERMISSIONS.SALES_VOID,
      PERMISSIONS.SALES_DISCOUNT,
      PERMISSIONS.CUSTOMERS_CREATE,
      PERMISSIONS.CUSTOMERS_READ,
      PERMISSIONS.CUSTOMERS_UPDATE,
      PERMISSIONS.CUSTOMERS_DELETE,
      PERMISSIONS.LEADS_CREATE,
      PERMISSIONS.LEADS_READ,
      PERMISSIONS.LEADS_UPDATE,
      PERMISSIONS.PURCHASES_CREATE,
      PERMISSIONS.PURCHASES_READ,
      PERMISSIONS.PURCHASES_UPDATE,
      PERMISSIONS.SUPPLIERS_READ,
      PERMISSIONS.SUPPLIERS_CREATE,
      PERMISSIONS.SUPPLIERS_UPDATE,
      PERMISSIONS.REPORTS_VIEW,
      PERMISSIONS.ANALYTICS_VIEW,
    ],
    is_system: true,
  },
  CASHIER: {
    name: 'Cashier',
    description: 'POS operations only',
    permissions: [
      PERMISSIONS.POS_ACCESS,
      PERMISSIONS.POS_OPEN_SESSION,
      PERMISSIONS.POS_CLOSE_SESSION,
      PERMISSIONS.SALES_CREATE,
      PERMISSIONS.SALES_READ,
      PERMISSIONS.SALES_RETURN,
      PERMISSIONS.PRODUCTS_READ,
      PERMISSIONS.CUSTOMERS_READ,
      PERMISSIONS.CUSTOMERS_CREATE,
    ],
    is_system: true,
  },
  ACCOUNTANT: {
    name: 'Accountant',
    description: 'Finance and reports access',
    permissions: [
      PERMISSIONS.FINANCE_READ,
      PERMISSIONS.FINANCE_CREATE,
      PERMISSIONS.FINANCE_UPDATE,
      PERMISSIONS.FINANCE_APPROVE,
      PERMISSIONS.REPORTS_VIEW,
      PERMISSIONS.REPORTS_EXPORT,
      PERMISSIONS.ANALYTICS_VIEW,
      PERMISSIONS.ANALYTICS_EXPORT,
      PERMISSIONS.PURCHASES_READ,
      PERMISSIONS.SUPPLIERS_READ,
      PERMISSIONS.SALES_READ,
      PERMISSIONS.CUSTOMERS_READ,
    ],
    is_system: true,
  },
  WAREHOUSE_WORKER: {
    name: 'Warehouse Worker',
    description: 'Warehouse and stock management',
    permissions: [
      PERMISSIONS.WAREHOUSE_READ,
      PERMISSIONS.STOCK_MANAGE,
      PERMISSIONS.STOCK_ADJUST,
      PERMISSIONS.STOCK_TRANSFER,
      PERMISSIONS.PRODUCTS_READ,
      PERMISSIONS.PURCHASES_READ,
    ],
    is_system: true,
  },
  HR_MANAGER: {
    name: 'HR Manager',
    description: 'Human resources management',
    permissions: [
      PERMISSIONS.HR_READ,
      PERMISSIONS.HR_CREATE,
      PERMISSIONS.HR_UPDATE,
      PERMISSIONS.HR_DELETE,
      PERMISSIONS.PAYROLL_MANAGE,
      PERMISSIONS.ATTENDANCE_MANAGE,
      PERMISSIONS.REPORTS_VIEW,
    ],
    is_system: true,
  },
};
