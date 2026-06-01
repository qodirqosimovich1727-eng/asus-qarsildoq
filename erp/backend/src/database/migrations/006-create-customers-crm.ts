import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCustomersCrm1700000006 implements MigrationInterface {
  name = 'CreateCustomersCrm1700000006';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE customer_segment_enum AS ENUM ('regular', 'vip', 'wholesale', 'new');
    `);

    await queryRunner.query(`
      CREATE TYPE customer_source_enum AS ENUM ('walk_in', 'online', 'referral', 'advertising');
    `);

    await queryRunner.query(`
      CREATE TABLE customers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(200) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(20),
        secondary_phone VARCHAR(20),
        company_name VARCHAR(200),
        tax_id VARCHAR(50),
        address JSONB,
        shipping_address JSONB,
        segment customer_segment_enum NOT NULL DEFAULT 'regular',
        source customer_source_enum NOT NULL DEFAULT 'walk_in',
        loyalty_points INTEGER NOT NULL DEFAULT 0,
        total_purchases DECIMAL(12,2) NOT NULL DEFAULT 0,
        total_orders INTEGER NOT NULL DEFAULT 0,
        last_purchase_date TIMESTAMP WITH TIME ZONE,
        average_order_value DECIMAL(12,2) NOT NULL DEFAULT 0,
        credit_limit DECIMAL(12,2) NOT NULL DEFAULT 0,
        outstanding_balance DECIMAL(12,2) NOT NULL DEFAULT 0,
        discount_percentage DECIMAL(5,2) NOT NULL DEFAULT 0,
        tags TEXT[] DEFAULT ARRAY[]::text[],
        notes TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_customers_tenant_code ON customers (tenant_id, code) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_customers_email ON customers (tenant_id, email);`);
    await queryRunner.query(`CREATE INDEX idx_customers_phone ON customers (tenant_id, phone);`);
    await queryRunner.query(`CREATE INDEX idx_customers_segment ON customers (tenant_id, segment);`);

    // Customer interactions
    await queryRunner.query(`
      CREATE TABLE customer_interactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL,
        channel VARCHAR(50),
        subject VARCHAR(300),
        description TEXT,
        performed_by UUID NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_interactions_customer ON customer_interactions (customer_id);`);

    // Leads
    await queryRunner.query(`
      CREATE TYPE lead_stage_enum AS ENUM ('new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost');
    `);

    await queryRunner.query(`
      CREATE TABLE leads (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        title VARCHAR(300) NOT NULL,
        contact_name VARCHAR(200) NOT NULL,
        contact_email VARCHAR(255),
        contact_phone VARCHAR(20),
        company_name VARCHAR(200),
        stage lead_stage_enum NOT NULL DEFAULT 'new',
        source customer_source_enum NOT NULL DEFAULT 'walk_in',
        estimated_value DECIMAL(12,2) NOT NULL DEFAULT 0,
        assigned_to UUID,
        expected_close_date DATE,
        notes TEXT,
        tags TEXT[] DEFAULT ARRAY[]::text[],
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_leads_stage ON leads (tenant_id, stage);`);
    await queryRunner.query(`CREATE INDEX idx_leads_assigned_to ON leads (assigned_to);`);

    // Tasks
    await queryRunner.query(`
      CREATE TYPE task_priority_enum AS ENUM ('low', 'medium', 'high', 'urgent');
    `);

    await queryRunner.query(`
      CREATE TYPE task_status_enum AS ENUM ('todo', 'in_progress', 'completed', 'cancelled');
    `);

    await queryRunner.query(`
      CREATE TABLE tasks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        title VARCHAR(300) NOT NULL,
        description TEXT,
        priority task_priority_enum NOT NULL DEFAULT 'medium',
        status task_status_enum NOT NULL DEFAULT 'todo',
        assigned_to UUID,
        related_entity_type VARCHAR(50),
        related_entity_id UUID,
        due_date TIMESTAMP WITH TIME ZONE,
        completed_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_tasks_assigned_to ON tasks (assigned_to);`);
    await queryRunner.query(`CREATE INDEX idx_tasks_due_date ON tasks (tenant_id, due_date);`);
    await queryRunner.query(`CREATE INDEX idx_tasks_status ON tasks (tenant_id, status);`);

    // Loyalty transactions
    await queryRunner.query(`
      CREATE TABLE loyalty_transactions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        points INTEGER NOT NULL,
        type VARCHAR(20) NOT NULL,
        reference_type VARCHAR(50),
        reference_id UUID,
        description TEXT,
        balance_after INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_loyalty_customer ON loyalty_transactions (customer_id);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS loyalty_transactions;`);
    await queryRunner.query(`DROP TABLE IF EXISTS tasks;`);
    await queryRunner.query(`DROP TYPE IF EXISTS task_status_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS task_priority_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS leads;`);
    await queryRunner.query(`DROP TYPE IF EXISTS lead_stage_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS customer_interactions;`);
    await queryRunner.query(`DROP TABLE IF EXISTS customers;`);
    await queryRunner.query(`DROP TYPE IF EXISTS customer_source_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS customer_segment_enum;`);
  }
}
