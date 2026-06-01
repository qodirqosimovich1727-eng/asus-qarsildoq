import { DataSource } from 'typeorm';

export async function seedTenant(dataSource: DataSource): Promise<string> {
  const queryRunner = dataSource.createQueryRunner();

  const tenantId = '00000000-0000-4000-a000-000000000001';

  await queryRunner.query(`
    INSERT INTO tenants (id, name, slug, plan, status, settings, limits, billing_email)
    VALUES (
      $1,
      'Demo Company',
      'demo-company',
      'professional',
      'active',
      '{"currency": "UZS", "timezone": "Asia/Tashkent", "language": "uz", "modules_enabled": ["products", "warehouse", "pos", "crm", "purchasing", "finance", "manufacturing", "hr", "analytics", "integrations"]}'::jsonb,
      '{"max_users": 50, "max_products": 10000, "max_warehouses": 10, "storage_limit_mb": 5120}'::jsonb,
      'admin@demo-company.uz'
    )
    ON CONFLICT DO NOTHING;
  `, [tenantId]);

  await queryRunner.release();
  console.log('Tenant seed completed: Demo Company');
  return tenantId;
}
