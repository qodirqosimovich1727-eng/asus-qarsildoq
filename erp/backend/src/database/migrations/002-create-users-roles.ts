import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsersRoles1700000002 implements MigrationInterface {
  name = 'CreateUsersRoles1700000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Roles table
    await queryRunner.query(`
      CREATE TABLE roles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        description VARCHAR(500),
        permissions JSONB NOT NULL DEFAULT '[]',
        is_system BOOLEAN NOT NULL DEFAULT false,
        is_default BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_roles_tenant_name ON roles (tenant_id, name) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_roles_tenant_id ON roles (tenant_id);`);

    // Users table
    await queryRunner.query(`
      CREATE TYPE user_status_enum AS ENUM ('active', 'inactive', 'blocked');
    `);

    await queryRunner.query(`
      CREATE TABLE users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        email VARCHAR(255) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        avatar_url VARCHAR(500),
        role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
        status user_status_enum NOT NULL DEFAULT 'active',
        is_email_verified BOOLEAN NOT NULL DEFAULT false,
        last_login_at TIMESTAMP WITH TIME ZONE,
        last_login_ip VARCHAR(45),
        failed_login_attempts INTEGER NOT NULL DEFAULT 0,
        locked_until TIMESTAMP WITH TIME ZONE,
        preferences JSONB NOT NULL DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_users_tenant_email ON users (tenant_id, email) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_users_email ON users (email);`);
    await queryRunner.query(`CREATE INDEX idx_users_tenant_id ON users (tenant_id);`);
    await queryRunner.query(`CREATE INDEX idx_users_role_id ON users (role_id);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS users;`);
    await queryRunner.query(`DROP TYPE IF EXISTS user_status_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS roles;`);
  }
}
