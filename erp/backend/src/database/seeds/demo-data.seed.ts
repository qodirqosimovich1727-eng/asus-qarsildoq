import { DataSource } from 'typeorm';

export async function seedDemoData(
  dataSource: DataSource,
  tenantId: string,
  adminUserId: string,
): Promise<void> {
  const queryRunner = dataSource.createQueryRunner();

  // Product categories
  const categories = [
    { id: '00000000-0000-4000-b000-000000000001', name: 'Electronics', slug: 'electronics' },
    { id: '00000000-0000-4000-b000-000000000002', name: 'Food & Beverages', slug: 'food-beverages' },
    { id: '00000000-0000-4000-b000-000000000003', name: 'Clothing', slug: 'clothing' },
    { id: '00000000-0000-4000-b000-000000000004', name: 'Office Supplies', slug: 'office-supplies' },
    { id: '00000000-0000-4000-b000-000000000005', name: 'Raw Materials', slug: 'raw-materials' },
  ];

  for (const cat of categories) {
    await queryRunner.query(`
      INSERT INTO product_categories (id, tenant_id, name, slug, is_active, created_by)
      VALUES ($1, $2, $3, $4, true, $5) ON CONFLICT DO NOTHING;
    `, [cat.id, tenantId, cat.name, cat.slug, adminUserId]);
  }

  // Products (20 items)
  const products = [
    { sku: 'ELEC-001', name: 'Smartphone Samsung Galaxy A54', price: 4500000, cost: 3800000, cat: 0 },
    { sku: 'ELEC-002', name: 'Laptop Lenovo ThinkPad', price: 12000000, cost: 10500000, cat: 0 },
    { sku: 'ELEC-003', name: 'Wireless Mouse Logitech', price: 350000, cost: 250000, cat: 0 },
    { sku: 'ELEC-004', name: 'USB-C Charger 65W', price: 180000, cost: 120000, cat: 0 },
    { sku: 'FOOD-001', name: 'Green Tea Pack (100g)', price: 25000, cost: 15000, cat: 1 },
    { sku: 'FOOD-002', name: 'Instant Coffee Nescafe 200g', price: 45000, cost: 32000, cat: 1 },
    { sku: 'FOOD-003', name: 'Mineral Water 1.5L (Pack of 6)', price: 18000, cost: 12000, cat: 1 },
    { sku: 'FOOD-004', name: 'Sugar 1kg', price: 12000, cost: 9000, cat: 1 },
    { sku: 'CLTH-001', name: 'Men T-Shirt Cotton XL', price: 85000, cost: 45000, cat: 2 },
    { sku: 'CLTH-002', name: 'Women Dress Summer Collection', price: 250000, cost: 150000, cat: 2 },
    { sku: 'CLTH-003', name: 'Sports Sneakers Size 42', price: 450000, cost: 280000, cat: 2 },
    { sku: 'CLTH-004', name: 'Winter Jacket Unisex', price: 680000, cost: 420000, cat: 2 },
    { sku: 'OFFC-001', name: 'A4 Paper Pack (500 sheets)', price: 45000, cost: 35000, cat: 3 },
    { sku: 'OFFC-002', name: 'Ballpoint Pen (Box of 50)', price: 35000, cost: 22000, cat: 3 },
    { sku: 'OFFC-003', name: 'Stapler Heavy Duty', price: 65000, cost: 40000, cat: 3 },
    { sku: 'OFFC-004', name: 'Whiteboard 120x80cm', price: 280000, cost: 180000, cat: 3 },
    { sku: 'RAW-001', name: 'Cotton Fabric Roll (50m)', price: 850000, cost: 620000, cat: 4 },
    { sku: 'RAW-002', name: 'Plastic Granules 25kg', price: 320000, cost: 240000, cat: 4 },
    { sku: 'RAW-003', name: 'Steel Sheet 2mm (1x2m)', price: 450000, cost: 350000, cat: 4 },
    { sku: 'RAW-004', name: 'Packaging Cardboard (100pcs)', price: 120000, cost: 85000, cat: 4 },
  ];

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const productId = `00000000-0000-4000-c000-${String(i + 1).padStart(12, '0')}`;
    await queryRunner.query(`
      INSERT INTO products (id, tenant_id, sku, name, category_id, selling_price, cost_price, min_stock_level, max_stock_level, is_active, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 10, 1000, true, $8) ON CONFLICT DO NOTHING;
    `, [productId, tenantId, p.sku, p.name, categories[p.cat].id, p.price, p.cost, adminUserId]);
  }

  // Warehouses
  const warehouses = [
    { id: '00000000-0000-4000-d000-000000000001', name: 'Main Warehouse', code: 'WH-MAIN', type: 'main' },
    { id: '00000000-0000-4000-d000-000000000002', name: 'Retail Store', code: 'WH-RETAIL', type: 'retail' },
    { id: '00000000-0000-4000-d000-000000000003', name: 'Transit Warehouse', code: 'WH-TRANSIT', type: 'transit' },
  ];

  for (const wh of warehouses) {
    await queryRunner.query(`
      INSERT INTO warehouses (id, tenant_id, name, code, type, is_active, is_default, created_by)
      VALUES ($1, $2, $3, $4, $5, true, $6, $7) ON CONFLICT DO NOTHING;
    `, [wh.id, tenantId, wh.name, wh.code, wh.type, wh.code === 'WH-MAIN', adminUserId]);
  }

  // Customers (10)
  const customers = [
    { code: 'CUST-001', name: 'Aziz Karimov', phone: '+998901112233', segment: 'vip' },
    { code: 'CUST-002', name: 'Nodira Tashkent LLC', phone: '+998712223344', segment: 'wholesale', company: 'Nodira LLC' },
    { code: 'CUST-003', name: 'Sardor Aliyev', phone: '+998903334455', segment: 'regular' },
    { code: 'CUST-004', name: 'Malika Usmanova', phone: '+998904445566', segment: 'vip' },
    { code: 'CUST-005', name: 'TechWorld Solutions', phone: '+998715556677', segment: 'wholesale', company: 'TechWorld' },
    { code: 'CUST-006', name: 'Bobur Rakhimov', phone: '+998906667788', segment: 'regular' },
    { code: 'CUST-007', name: 'Dilfuza Ergasheva', phone: '+998907778899', segment: 'new' },
    { code: 'CUST-008', name: 'Green Valley Farm', phone: '+998718889900', segment: 'wholesale', company: 'Green Valley' },
    { code: 'CUST-009', name: 'Jasur Mirzayev', phone: '+998909990011', segment: 'regular' },
    { code: 'CUST-010', name: 'Feruza Kamilova', phone: '+998900001122', segment: 'new' },
  ];

  for (const c of customers) {
    await queryRunner.query(`
      INSERT INTO customers (tenant_id, code, name, phone, company_name, segment, is_active, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, true, $7) ON CONFLICT DO NOTHING;
    `, [tenantId, c.code, c.name, c.phone, c.company || null, c.segment, adminUserId]);
  }

  // Suppliers (5)
  const suppliers = [
    { code: 'SUP-001', name: 'Samsung Electronics Uzbekistan', phone: '+998712001001' },
    { code: 'SUP-002', name: 'Tashkent Textile Factory', phone: '+998712002002' },
    { code: 'SUP-003', name: 'Global Office Supplies', phone: '+998712003003' },
    { code: 'SUP-004', name: 'Fresh Foods Distributor', phone: '+998712004004' },
    { code: 'SUP-005', name: 'MetalProm Industries', phone: '+998712005005' },
  ];

  for (const s of suppliers) {
    await queryRunner.query(`
      INSERT INTO suppliers (tenant_id, code, name, phone, is_active, created_by)
      VALUES ($1, $2, $3, $4, true, $5) ON CONFLICT DO NOTHING;
    `, [tenantId, s.code, s.name, s.phone, adminUserId]);
  }

  // Finance accounts (2)
  await queryRunner.query(`
    INSERT INTO finance_accounts (tenant_id, name, type, currency, balance, initial_balance, is_active, is_default, created_by)
    VALUES ($1, 'Main Cash Register', 'cash', 'UZS', 5000000, 5000000, true, true, $2) ON CONFLICT DO NOTHING;
  `, [tenantId, adminUserId]);

  await queryRunner.query(`
    INSERT INTO finance_accounts (tenant_id, name, type, currency, balance, initial_balance, is_active, is_default, bank_name, account_number, created_by)
    VALUES ($1, 'Business Bank Account', 'bank', 'UZS', 50000000, 50000000, true, false, 'Kapitalbank', '20208000900123456789', $2) ON CONFLICT DO NOTHING;
  `, [tenantId, adminUserId]);

  // Initial stock for products in warehouses
  for (let i = 0; i < 20; i++) {
    const productId = `00000000-0000-4000-c000-${String(i + 1).padStart(12, '0')}`;
    const mainQty = Math.floor(Math.random() * 90) + 10;
    const retailQty = Math.floor(Math.random() * 30) + 5;

    await queryRunner.query(`
      INSERT INTO stock_items (tenant_id, product_id, warehouse_id, quantity, reserved_quantity, unit_cost, created_by)
      VALUES ($1, $2, $3, $4, 0, $5, $6) ON CONFLICT DO NOTHING;
    `, [tenantId, productId, warehouses[0].id, mainQty, products[i].cost, adminUserId]);

    await queryRunner.query(`
      INSERT INTO stock_items (tenant_id, product_id, warehouse_id, quantity, reserved_quantity, unit_cost, created_by)
      VALUES ($1, $2, $3, $4, 0, $5, $6) ON CONFLICT DO NOTHING;
    `, [tenantId, productId, warehouses[1].id, retailQty, products[i].cost, adminUserId]);
  }

  await queryRunner.release();
  console.log('Demo data seed completed');
}
