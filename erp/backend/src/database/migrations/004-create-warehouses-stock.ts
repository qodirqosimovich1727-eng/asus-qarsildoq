import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateWarehousesStock1700000004 implements MigrationInterface {
  name = 'CreateWarehousesStock1700000004';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Warehouses
    await queryRunner.query(`
      CREATE TYPE warehouse_type_enum AS ENUM ('main', 'retail', 'transit', 'production');
    `);

    await queryRunner.query(`
      CREATE TABLE warehouses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        code VARCHAR(50) NOT NULL,
        address JSONB,
        type warehouse_type_enum NOT NULL DEFAULT 'main',
        phone VARCHAR(20),
        manager_id UUID,
        is_active BOOLEAN NOT NULL DEFAULT true,
        is_default BOOLEAN NOT NULL DEFAULT false,
        capacity INTEGER,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_warehouses_tenant_code ON warehouses (tenant_id, code) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_warehouses_tenant_id ON warehouses (tenant_id);`);

    // Stock items
    await queryRunner.query(`
      CREATE TABLE stock_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
        quantity DECIMAL(10,3) NOT NULL DEFAULT 0,
        reserved_quantity DECIMAL(10,3) NOT NULL DEFAULT 0,
        available_quantity DECIMAL(10,3) GENERATED ALWAYS AS (quantity - reserved_quantity) STORED,
        batch_number VARCHAR(100),
        expiry_date DATE,
        unit_cost DECIMAL(10,2) NOT NULL DEFAULT 0,
        last_counted_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_stock_unique ON stock_items (tenant_id, product_id, warehouse_id, batch_number) WHERE deleted_at IS NULL AND batch_number IS NOT NULL;`);
    await queryRunner.query(`CREATE INDEX idx_stock_product_id ON stock_items (product_id);`);
    await queryRunner.query(`CREATE INDEX idx_stock_warehouse_id ON stock_items (warehouse_id);`);
    await queryRunner.query(`CREATE INDEX idx_stock_tenant_id ON stock_items (tenant_id);`);

    // Inventory movements
    await queryRunner.query(`
      CREATE TYPE movement_type_enum AS ENUM ('receipt', 'shipment', 'transfer', 'adjustment', 'write_off', 'return');
    `);

    await queryRunner.query(`
      CREATE TYPE movement_reference_enum AS ENUM ('purchase_order', 'sale', 'transfer', 'manual', 'production');
    `);

    await queryRunner.query(`
      CREATE TYPE movement_status_enum AS ENUM ('pending', 'confirmed', 'cancelled');
    `);

    await queryRunner.query(`
      CREATE TABLE inventory_movements (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        type movement_type_enum NOT NULL,
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        from_warehouse_id UUID REFERENCES warehouses(id) ON DELETE SET NULL,
        to_warehouse_id UUID REFERENCES warehouses(id) ON DELETE SET NULL,
        quantity DECIMAL(10,3) NOT NULL,
        unit_cost DECIMAL(10,2) NOT NULL DEFAULT 0,
        total_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
        reference_type movement_reference_enum NOT NULL DEFAULT 'manual',
        reference_id UUID,
        batch_number VARCHAR(100),
        serial_number VARCHAR(100),
        reason VARCHAR(500),
        notes TEXT,
        performed_by UUID NOT NULL,
        confirmed_by UUID,
        status movement_status_enum NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_movements_product_id ON inventory_movements (tenant_id, product_id);`);
    await queryRunner.query(`CREATE INDEX idx_movements_reference ON inventory_movements (tenant_id, reference_type, reference_id);`);
    await queryRunner.query(`CREATE INDEX idx_movements_status ON inventory_movements (tenant_id, status);`);

    // Stock reservations
    await queryRunner.query(`
      CREATE TABLE stock_reservations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        warehouse_id UUID NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
        quantity DECIMAL(10,3) NOT NULL,
        reference_type VARCHAR(50) NOT NULL,
        reference_id UUID NOT NULL,
        reserved_by UUID NOT NULL,
        expires_at TIMESTAMP WITH TIME ZONE,
        released_at TIMESTAMP WITH TIME ZONE,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_reservations_product_id ON stock_reservations (tenant_id, product_id);`);
    await queryRunner.query(`CREATE INDEX idx_reservations_status ON stock_reservations (status);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS stock_reservations;`);
    await queryRunner.query(`DROP TABLE IF EXISTS inventory_movements;`);
    await queryRunner.query(`DROP TYPE IF EXISTS movement_status_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS movement_reference_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS movement_type_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS stock_items;`);
    await queryRunner.query(`DROP TABLE IF EXISTS warehouses;`);
    await queryRunner.query(`DROP TYPE IF EXISTS warehouse_type_enum;`);
  }
}
