import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProductsCategories1700000003 implements MigrationInterface {
  name = 'CreateProductsCategories1700000003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Product categories
    await queryRunner.query(`
      CREATE TABLE product_categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        name VARCHAR(200) NOT NULL,
        slug VARCHAR(200) NOT NULL,
        parent_id UUID REFERENCES product_categories(id) ON DELETE SET NULL,
        description TEXT,
        image_url VARCHAR(500),
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_categories_tenant_slug ON product_categories (tenant_id, slug) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_categories_tenant_id ON product_categories (tenant_id);`);
    await queryRunner.query(`CREATE INDEX idx_categories_parent_id ON product_categories (parent_id);`);

    // Products
    await queryRunner.query(`
      CREATE TYPE product_unit_enum AS ENUM ('piece', 'kg', 'liter', 'meter', 'box', 'pack');
    `);

    await queryRunner.query(`
      CREATE TABLE products (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        sku VARCHAR(100) NOT NULL,
        barcode VARCHAR(100),
        name VARCHAR(300) NOT NULL,
        description TEXT,
        category_id UUID REFERENCES product_categories(id) ON DELETE SET NULL,
        unit product_unit_enum NOT NULL DEFAULT 'piece',
        cost_price DECIMAL(10,2) NOT NULL DEFAULT 0,
        selling_price DECIMAL(10,2) NOT NULL DEFAULT 0,
        tax_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
        min_stock_level INTEGER NOT NULL DEFAULT 0,
        max_stock_level INTEGER NOT NULL DEFAULT 0,
        weight DECIMAL(10,3),
        dimensions JSONB,
        attributes JSONB,
        images TEXT[] DEFAULT ARRAY[]::text[],
        is_active BOOLEAN NOT NULL DEFAULT true,
        is_service BOOLEAN NOT NULL DEFAULT false,
        supplier_id UUID,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_products_tenant_sku ON products (tenant_id, sku) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE UNIQUE INDEX idx_products_tenant_barcode ON products (tenant_id, barcode) WHERE deleted_at IS NULL AND barcode IS NOT NULL;`);
    await queryRunner.query(`CREATE INDEX idx_products_tenant_id ON products (tenant_id);`);
    await queryRunner.query(`CREATE INDEX idx_products_category_id ON products (category_id);`);
    await queryRunner.query(`CREATE INDEX idx_products_is_active ON products (tenant_id, is_active);`);

    // Product variants
    await queryRunner.query(`
      CREATE TABLE product_variants (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        sku VARCHAR(100) NOT NULL,
        name VARCHAR(200) NOT NULL,
        options JSONB,
        price_adjustment DECIMAL(10,2) NOT NULL DEFAULT 0,
        stock_quantity DECIMAL(10,3) NOT NULL DEFAULT 0,
        barcode VARCHAR(100),
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP WITH TIME ZONE,
        created_by UUID,
        updated_by UUID
      );
    `);

    await queryRunner.query(`CREATE UNIQUE INDEX idx_variants_tenant_sku ON product_variants (tenant_id, sku) WHERE deleted_at IS NULL;`);
    await queryRunner.query(`CREATE INDEX idx_variants_product_id ON product_variants (product_id);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS product_variants;`);
    await queryRunner.query(`DROP TABLE IF EXISTS products;`);
    await queryRunner.query(`DROP TYPE IF EXISTS product_unit_enum;`);
    await queryRunner.query(`DROP TABLE IF EXISTS product_categories;`);
  }
}
