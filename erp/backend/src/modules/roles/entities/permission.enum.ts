export enum ResourceType {
  PRODUCTS = 'products',
  WAREHOUSES = 'warehouses',
  INVENTORY = 'inventory',
  SALES = 'sales',
  PURCHASES = 'purchases',
  CUSTOMERS = 'customers',
  SUPPLIERS = 'suppliers',
  FINANCE = 'finance',
  HR = 'hr',
  MANUFACTURING = 'manufacturing',
  REPORTS = 'reports',
  SETTINGS = 'settings',
  USERS = 'users',
  ROLES = 'roles',
  TENANTS = 'tenants',
  AUDIT = 'audit',
  FILES = 'files',
  NOTIFICATIONS = 'notifications',
}

export enum ActionType {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  EXPORT = 'export',
  APPROVE = 'approve',
  IMPORT = 'import',
  BULK_UPDATE = 'bulk_update',
}

export interface Permission {
  resource: ResourceType;
  actions: ActionType[];
  conditions?: Record<string, any>;
}

export const DEFAULT_ADMIN_PERMISSIONS: Permission[] = Object.values(ResourceType).map(
  (resource) => ({
    resource,
    actions: Object.values(ActionType),
  }),
);

export const DEFAULT_MANAGER_PERMISSIONS: Permission[] = [
  { resource: ResourceType.PRODUCTS, actions: [ActionType.CREATE, ActionType.READ, ActionType.UPDATE, ActionType.EXPORT] },
  { resource: ResourceType.WAREHOUSES, actions: [ActionType.READ, ActionType.UPDATE] },
  { resource: ResourceType.INVENTORY, actions: [ActionType.CREATE, ActionType.READ, ActionType.UPDATE, ActionType.EXPORT] },
  { resource: ResourceType.SALES, actions: [ActionType.CREATE, ActionType.READ, ActionType.UPDATE, ActionType.APPROVE, ActionType.EXPORT] },
  { resource: ResourceType.PURCHASES, actions: [ActionType.CREATE, ActionType.READ, ActionType.UPDATE, ActionType.APPROVE] },
  { resource: ResourceType.CUSTOMERS, actions: [ActionType.CREATE, ActionType.READ, ActionType.UPDATE, ActionType.EXPORT] },
  { resource: ResourceType.SUPPLIERS, actions: [ActionType.CREATE, ActionType.READ, ActionType.UPDATE] },
  { resource: ResourceType.REPORTS, actions: [ActionType.READ, ActionType.EXPORT] },
  { resource: ResourceType.USERS, actions: [ActionType.READ] },
  { resource: ResourceType.FILES, actions: [ActionType.CREATE, ActionType.READ, ActionType.DELETE] },
];

export const DEFAULT_USER_PERMISSIONS: Permission[] = [
  { resource: ResourceType.PRODUCTS, actions: [ActionType.READ] },
  { resource: ResourceType.INVENTORY, actions: [ActionType.READ, ActionType.UPDATE] },
  { resource: ResourceType.SALES, actions: [ActionType.CREATE, ActionType.READ] },
  { resource: ResourceType.CUSTOMERS, actions: [ActionType.READ] },
  { resource: ResourceType.FILES, actions: [ActionType.CREATE, ActionType.READ] },
];
