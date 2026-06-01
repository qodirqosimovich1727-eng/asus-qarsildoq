import { AppDataSource } from '../typeorm.config';
import { seedTenant } from './tenant.seed';
import { seedRolesPermissions } from './roles-permissions.seed';
import { seedAdminUser } from './admin-user.seed';
import { seedDemoData } from './demo-data.seed';

async function runSeeds(): Promise<void> {
  console.log('Initializing database connection...');
  await AppDataSource.initialize();
  console.log('Database connected.\n');

  try {
    console.log('--- Running Seeds ---\n');

    // 1. Create demo tenant
    const tenantId = await seedTenant(AppDataSource);

    // 2. Create roles and permissions
    const adminRoleId = await seedRolesPermissions(AppDataSource, tenantId);

    // 3. Create admin user
    const adminUserId = await seedAdminUser(AppDataSource, tenantId, adminRoleId);

    // 4. Create demo data (products, customers, warehouses, stock)
    await seedDemoData(AppDataSource, tenantId, adminUserId);

    console.log('\n--- All seeds completed successfully ---');
    console.log('Demo credentials: admin@demo.com / Admin123!');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
  }
}

runSeeds();
