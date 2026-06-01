import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSalesPos1700000005 implements MigrationInterface {
  name = 'CreateSalesPos1700000005';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // POS Terminals
    await queryRunner.query(`
      CREATE TABLE pos_terminals (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        code VARCHAR(50) NOT NULL,
        warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
        is_active BOOLEAN NOT NULL DEFAULT true,
        last_activity_at TIMESTAMP WITH TIME ZONE,
        settings JSONB NOT NULL DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_terminals_tenant_code ON pos_terminals (tenant_id, code) WHERE deleted_at IS NULL;`);

    // POS Sessions
    await queryRunner.query(`
      CREATE TYPE session_status_enum AS ENUM ('open', 'closed', 'suspended');
    `);

    await queryRunner.query(`
      CREATE TABLE pos_sessions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        terminal_id UUID NOT NULL REFERENCES pos_terminals(id) ON DELETE CASCADE,
        cashier_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status session_status_enum NOT NULL DEFAULT 'open',
        opening_balance DECIMAL(12,2) NOT NULL DEFAULT 0,
        closing_balance DECIMAL(12,2),
        cash_sales DECIMAL(12,2) NOT NULL DEFAULT 0,
        card_sales DECIMAL(12,2) NOT NULL DEFAULT 0,
        total_sales DECIMAL(12,2) NOT NULL DEFAULT 0,
        total_returns DECIMAL(12,2) NOT NULL DEFAULT 0,
        transactions_count INTEGER NOT NULL DEFAULT 0,
        opened_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        closed_at TIMESTAMP WITH TIME ZONE,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_sessions_terminal_id ON pos_sessions (terminal_id);`);
    await queryRunner.query(`CREATE INDEX idx_sessions_cashier_id ON pos_sessions (cashier_id);`);

    // Sales
    await queryRunner.query(`
      CREATE TYPE payment_method_enum AS ENUM ('cash', 'card', 'transfer', 'qr', 'mixed');
    `);

    await queryRunner.query(`
      CREATE TYPE discount_type_enum AS ENUM ('percentage', 'fixed');
    `);

    await queryRunner.query(`
      CREATE TYPE sale_status_enum AS ENUM ('completed', 'returned', 'partially_returned', 'voided');
    `);

    await queryRunner.query(`
      CREATE TABLE sales (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        receipt_number VARCHAR(50) NOT NULL,
        session_id UUID REFERENCES pos_sessions(id) ON DELETE SET NULL,
        terminal_id UUID REFERENCES pos_terminals(id) ON DELETE SET NULL,
        cashier_id UUID NOT NULL REFERENCES users(id),
        customer_id UUID,
        items_count INTEGER NOT NULL DEFAULT 0,
        subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
        discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
        discount_type discount_type_enum,
        tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
        total DECIMAL(12,2) NOT NULL DEFAULT 0,
        payment_method payment_method_enum NOT NULL DEFAULT 'cash',
        payment_details JSONB,
        cash_received DECIMAL(12,2),
        change_given DECIMAL(12,2),
        status sale_status_enum NOT NULL DEFAULT 'completed',
        notes TEXT,
        completed_at TIMESTAMP WITH TIME ZONE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_sales_receipt ON sales (tenant_id, receipt_number) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_sales_session_id ON sales (session_id);`);
    await queryRunner.query(`CREATE INDEX idx_sales_customer_id ON sales (tenant_id, customer_id);`);
    await queryRunner.query(`CREATE INDEX idx_sales_cashier_id ON sales (cashier_id);`);
    await queryRunner.query(`CREATE INDEX idx_sales_completed_at ON sales (tenant_id, completed_at);`);

    // Sale items
    await queryRunner.query(`
      CREATE TABLE sale_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
        product_id UUID NOT NULL REFERENCES products(id),
        product_name VARCHAR(300) NOT NULL,
        sku VARCHAR(100) NOT NULL,
        quantity DECIMAL(10,3) NOT NULL,
        unit_price DECIMAL(10,2) NOT NULL,
        discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
        tax_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
        total DECIMAL(12,2) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_sale_items_sale_id ON sale_items (sale_id);`);
    await queryRunner.query(`CREATE INDEX idx_sale_items_product_id ON sale_items (product_id);`);

    // Sale returns
    await queryRunner.query(`
      CREATE TABLE sale_returns (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
        return_number VARCHAR(50) NOT NULL,
        reason TEXT NOT NULL,
        total_amount DECIMAL(12,2) NOT NULL,
        refund_method payment_method_enum NOT NULL DEFAULT 'cash',
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        processed_by UUID NOT NULL REFERENCES users(id),
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_returns_number ON sale_returns (tenant_id, return_number) WHERE deleted_at IS NULL;`);

    // Sale return items
    await queryRunner.query(`
      CREATE TABLE sale_return_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        return_id UUID NOT NULL REFERENCES sale_returns(id) ON DELETE CASCADE,
        sale_item_id UUID NOT NULL REFERENCES sale_items(id),
        product_id UUID NOT NULL REFERENCES products(id),
        quantity DECIMAL(10,3) NOT NULL,
        unit_price DECIMAL(10,2) NOT NULL,
        total DECIMAL(12,2) NOT NULL,
        reason TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_return_items_return_id ON sale_return_items (return_id);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS sale_return_items;`);
    await queryRunner.query(`DROP TABLE IF EXISTS sale_returns;`);
    await queryRunner.query(`DROP TABLE IF EXISTS sale_items;`);
    await queryRunner.query(`DROP TABLE IF EXISTS sales;`);
    await queryRunner.query(`DROP TYPE IF EXISTS sale_status_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS discount_type_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS payment_method_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS pos_sessions;`);
    await queryRunner.query(`DROP TYPE IF EXISTS session_status_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS pos_terminals;`);
  }
}
