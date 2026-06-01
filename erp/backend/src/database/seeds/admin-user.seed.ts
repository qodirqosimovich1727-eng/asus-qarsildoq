import { DataSource } from 'typeorm';

/**
 * Creates the admin user for the demo tenant.
 * Password: Admin123! (bcrypt hashed)
 */
export async function seedAdminUser(
  dataSource: DataSource,
  tenantId: string,
  adminRoleId: string,
): Promise<string> {
  const queryRunner = dataSource.createQueryRunner();

  const userId = '00000000-0000-4000-a000-000000000010';

  // Pre-computed bcrypt hash of "Admin123!" with 10 rounds
  const passwordHash = '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36zQEqe2SHXR3rLyqKzlm2a';

  await queryRunner.query(`
    INSERT INTO users (id, tenant_id, email, password_hash, first_name, last_name, phone, role_id, status, is_email_verified)
    VALUES (
      $1, $2, 'admin@demo.com', $3, 'Admin', 'User', '+998901234567', $4, 'active', true
    )
    ON CONFLICT DO NOTHING;
  `, [userId, tenantId, passwordHash, adminRoleId]);

  // Update tenant owner
  await queryRunner.query(`
    UPDATE tenants SET owner_id = $1 WHERE id = $2;
  `, [userId, tenantId]);

  await queryRunner.release();
  console.log('Admin user seed completed: admin@demo.com / Admin123!');
  return userId;
}
