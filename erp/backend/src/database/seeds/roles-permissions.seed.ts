import { DataSource } from 'typeorm';

const ROLE_DEFINITIONS = [
  {
    id: '00000000-0000-4000-a000-000000000100',
    name: 'Admin',
    description: 'Full access within tenant',
    permissions: ['*'],
    is_system: true,
    is_default: false,
  },
  {
    id: '00000000-0000-4000-a000-000000000101',
    name: 'Manager',
    description: 'Manages products, warehouse, sales, and customers',
    permissions: [
      'products:create', 'products:read', 'products:update', 'products:delete',
      'warehouse:read', 'warehouse:update', 'stock:manage', 'stock:adjust', 'stock:transfer',
      'pos:access', 'pos:open_session', 'pos:close_session',
      'sales:create', 'sales:read', 'sales:return', 'sales:void', 'sales:discount',
      'customers:create', 'customers:read', 'customers:update', 'customers:delete',
      'purchases:create', 'purchases:read', 'purchases:update',
      'suppliers:read', 'suppliers:create', 'suppliers:update',
      'reports:view', 'analytics:view',
    ],
    is_system: true,
    is_default: false,
  },
  {
    id: '00000000-0000-4000-a000-000000000102',
    name: 'Cashier',
    description: 'POS operations only',
    permissions: [
      'pos:access', 'pos:open_session', 'pos:close_session',
      'sales:create', 'sales:read', 'sales:return',
      'products:read', 'customers:read', 'customers:create',
    ],
    is_system: true,
    is_default: true,
  },
  {
    id: '00000000-0000-4000-a000-000000000103',
    name: 'Accountant',
    description: 'Finance and reports access',
    permissions: [
      'finance:read', 'finance:create', 'finance:update', 'finance:approve',
      'reports:view', 'reports:export', 'analytics:view', 'analytics:export',
      'purchases:read', 'suppliers:read', 'sales:read', 'customers:read',
    ],
    is_system: true,
    is_default: false,
  },
  {
    id: '00000000-0000-4000-a000-000000000104',
    name: 'Warehouse Worker',
    description: 'Warehouse and stock management',
    permissions: [
      'warehouse:read', 'stock:manage', 'stock:adjust', 'stock:transfer',
      'products:read', 'purchases:read',
    ],
    is_system: true,
    is_default: false,
  },
  {
    id: '00000000-0000-4000-a000-000000000105',
    name: 'HR Manager',
    description: 'Human resources management',
    permissions: [
      'hr:read', 'hr:create', 'hr:update', 'hr:delete',
      'payroll:manage', 'attendance:manage', 'reports:view',
    ],
    is_system: true,
    is_default: false,
  },
];

export async function seedRolesPermissions(
  dataSource: DataSource,
  tenantId: string,
): Promise<string> {
  const queryRunner = dataSource.createQueryRunner();

  for (const role of ROLE_DEFINITIONS) {
    await queryRunner.query(`
      INSERT INTO roles (id, tenant_id, name, description, permissions, is_system, is_default)
      VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7)
      ON CONFLICT DO NOTHING;
    `, [
      role.id,
      tenantId,
      role.name,
      role.description,
      JSON.stringify(role.permissions),
      role.is_system,
      role.is_default,
    ]);
  }

  await queryRunner.release();
  console.log('Roles & permissions seed completed');

  // Return admin role ID
  return ROLE_DEFINITIONS[0].id;
}
