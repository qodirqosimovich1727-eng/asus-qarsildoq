import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTenants1700000001 implements MigrationInterface {
  name = 'CreateTenants1700000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE tenant_plan_enum AS ENUM ('free', 'starter', 'professional', 'enterprise');
    `);

    await queryRunner.query(`
      CREATE TYPE tenant_status_enum AS ENUM ('active', 'suspended', 'trial', 'cancelled');
    `);

    await queryRunner.query(`
      CREATE TABLE tenants (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(100) NOT NULL,
        domain VARCHAR(255),
        plan tenant_plan_enum NOT NULL DEFAULT 'free',
        status tenant_status_enum NOT NULL DEFAULT 'trial',
        settings JSONB NOT NULL DEFAULT '{}',
        limits JSONB NOT NULL DEFAULT '{}',
        trial_ends_at TIMESTAMP WITH TIME ZONE,
        subscription_started_at TIMESTAMP WITH TIME ZONE,
        subscription_ends_at TIMESTAMP WITH TIME ZONE,
        billing_email VARCHAR(255),
        owner_id UUID,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_tenants_slug ON tenants (slug) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_tenants_status ON tenants (status);`);
    await queryRunner.query(`CREATE INDEX idx_tenants_plan ON tenants (plan);`);
    await queryRunner.query(`CREATE INDEX idx_tenants_created_at ON tenants (created_at);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS tenants;`);
    await queryRunner.query(`DROP TYPE IF EXISTS tenant_status_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS tenant_plan_enum;`);
  }
}
