import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSuppliersPurchasing1700000007 implements MigrationInterface {
  name = 'CreateSuppliersPurchasing1700000007';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE payment_terms_enum AS ENUM ('immediate', 'net_15', 'net_30', 'net_60', 'net_90');
    `);

    await queryRunner.query(`
      CREATE TABLE suppliers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        code VARCHAR(50) NOT NULL,
        name VARCHAR(200) NOT NULL,
        contact_person VARCHAR(200),
        email VARCHAR(255),
        phone VARCHAR(20),
        address JSONB,
        tax_id VARCHAR(50),
        payment_terms payment_terms_enum NOT NULL DEFAULT 'net_30',
        lead_time_days INTEGER NOT NULL DEFAULT 7,
        rating DECIMAL(3,2) NOT NULL DEFAULT 0,
        total_orders INTEGER NOT NULL DEFAULT 0,
        total_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
        notes TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_suppliers_tenant_code ON suppliers (tenant_id, code) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_suppliers_tenant_id ON suppliers (tenant_id);`);

    // Purchase orders
    await queryRunner.query(`
      CREATE TYPE purchase_order_status_enum AS ENUM ('draft', 'sent', 'confirmed', 'partially_received', 'received', 'cancelled');
    `);

    await queryRunner.query(`
      CREATE TABLE purchase_orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        order_number VARCHAR(50) NOT NULL,
        supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
        warehouse_id UUID NOT NULL REFERENCES warehouses(id),
        status purchase_order_status_enum NOT NULL DEFAULT 'draft',
        payment_terms payment_terms_enum NOT NULL DEFAULT 'net_30',
        subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
        tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
        shipping_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
        total DECIMAL(12,2) NOT NULL DEFAULT 0,
        notes TEXT,
        expected_delivery_date DATE,
        actual_delivery_date DATE,
        approved_by UUID,
        approved_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_po_order_number ON purchase_orders (tenant_id, order_number) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_po_supplier_id ON purchase_orders (supplier_id);`);
    await queryRunner.query(`CREATE INDEX idx_po_status ON purchase_orders (tenant_id, status);`);
    await queryRunner.query(`CREATE INDEX idx_po_delivery_date ON purchase_orders (expected_delivery_date);`);

    // Purchase order items
    await queryRunner.query(`
      CREATE TABLE purchase_order_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
        product_id UUID NOT NULL REFERENCES products(id),
        quantity_ordered DECIMAL(10,3) NOT NULL,
        quantity_received DECIMAL(10,3) NOT NULL DEFAULT 0,
        unit_price DECIMAL(10,2) NOT NULL,
        tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
        total DECIMAL(12,2) NOT NULL,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_po_items_order_id ON purchase_order_items (order_id);`);

    // Supplier payments
    await queryRunner.query(`
      CREATE TABLE supplier_payments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
        order_id UUID REFERENCES purchase_orders(id) ON DELETE SET NULL,
        amount DECIMAL(12,2) NOT NULL,
        payment_method VARCHAR(50) NOT NULL,
        reference_number VARCHAR(100),
        payment_date DATE NOT NULL,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_sp_supplier_id ON supplier_payments (supplier_id);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS supplier_payments;`);
    await queryRunner.query(`DROP TABLE IF EXISTS purchase_order_items;`);
    await queryRunner.query(`DROP TABLE IF EXISTS purchase_orders;`);
    await queryRunner.query(`DROP TYPE IF EXISTS purchase_order_status_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS suppliers;`);
    await queryRunner.query(`DROP TYPE IF EXISTS payment_terms_enum;`);
  }
}
