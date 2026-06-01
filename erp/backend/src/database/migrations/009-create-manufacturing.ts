import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateManufacturing1700000009 implements MigrationInterface {
  name = 'CreateManufacturing1700000009';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Bill of Materials
    await queryRunner.query(`
      CREATE TABLE bill_of_materials (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        version VARCHAR(50) NOT NULL DEFAULT '1.0',
        output_quantity DECIMAL(10,3) NOT NULL DEFAULT 1,
        estimated_time_minutes INTEGER NOT NULL DEFAULT 0,
        estimated_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
        notes TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_bom_product_id ON bill_of_materials (tenant_id, product_id);`);

    // BOM components
    await queryRunner.query(`
      CREATE TABLE bom_components (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        bom_id UUID NOT NULL REFERENCES bill_of_materials(id) ON DELETE CASCADE,
        material_id UUID NOT NULL REFERENCES products(id),
        quantity DECIMAL(10,3) NOT NULL,
        unit VARCHAR(20) NOT NULL DEFAULT 'piece',
        waste_percentage DECIMAL(5,2) NOT NULL DEFAULT 0,
        is_optional BOOLEAN NOT NULL DEFAULT false,
        notes TEXT,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_bom_components_bom ON bom_components (bom_id);`);

    // Production orders
    await queryRunner.query(`
      CREATE TYPE production_status_enum AS ENUM ('planned', 'materials_reserved', 'in_progress', 'quality_check', 'completed', 'cancelled');
    `);

    await queryRunner.query(`
      CREATE TYPE production_priority_enum AS ENUM ('low', 'medium', 'high', 'urgent');
    `);

    await queryRunner.query(`
      CREATE TABLE production_orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        order_number VARCHAR(50) NOT NULL,
        bom_id UUID NOT NULL REFERENCES bill_of_materials(id) ON DELETE CASCADE,
        product_id UUID NOT NULL REFERENCES products(id),
        quantity_planned DECIMAL(10,3) NOT NULL DEFAULT 1,
        quantity_produced DECIMAL(10,3) NOT NULL DEFAULT 0,
        status production_status_enum NOT NULL DEFAULT 'planned',
        priority production_priority_enum NOT NULL DEFAULT 'medium',
        planned_start_date DATE,
        planned_end_date DATE,
        actual_start_date TIMESTAMP WITH TIME ZONE,
        actual_end_date TIMESTAMP WITH TIME ZONE,
        warehouse_id UUID REFERENCES warehouses(id) ON DELETE SET NULL,
        estimated_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
        actual_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
        notes TEXT,
        assigned_to UUID,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_production_order_number ON production_orders (tenant_id, order_number) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_production_status ON production_orders (tenant_id, status);`);
    await queryRunner.query(`CREATE INDEX idx_production_start_date ON production_orders (planned_start_date);`);

    // Production stages
    await queryRunner.query(`
      CREATE TABLE production_stages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        production_order_id UUID NOT NULL REFERENCES production_orders(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        sequence INTEGER NOT NULL DEFAULT 0,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        started_at TIMESTAMP WITH TIME ZONE,
        completed_at TIMESTAMP WITH TIME ZONE,
        assigned_to UUID,
        notes TEXT,
        duration_minutes INTEGER,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE INDEX idx_stages_production_order ON production_stages (production_order_id);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS production_stages;`);
    await queryRunner.query(`DROP TABLE IF EXISTS production_orders;`);
    await queryRunner.query(`DROP TYPE IF EXISTS production_priority_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS production_status_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS bom_components;`);
    await queryRunner.query(`DROP TABLE IF EXISTS bill_of_materials;`);
  }
}
