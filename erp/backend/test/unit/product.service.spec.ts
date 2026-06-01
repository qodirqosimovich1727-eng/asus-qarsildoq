import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductService } from '../../src/modules/products/products.service';
import { ProductEntity } from '../../src/modules/products/entities/product.entity';
import { ProductCategoryEntity } from '../../src/modules/products/entities/product-category.entity';

describe('ProductService', () => {
  let service: ProductService;
  let productRepository: any;
  let categoryRepository: any;

  const tenantId = 'tenant-uuid-1';

  const mockProduct = {
    id: 'product-uuid-1',
    tenant_id: tenantId,
    sku: 'TEST-001',
    name: 'Test Product',
    selling_price: 15000,
    cost_price: 10000,
    unit: 'piece',
    is_active: true,
    created_at: new Date(),
    updated_at: new Date(),
  };

  beforeEach(async () => {
    productRepository = {
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      softDelete: jest.fn(),
      createQueryBuilder: jest.fn(() => ({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[mockProduct], 1]),
      })),
      count: jest.fn(),
    };
    categoryRepository = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        { provide: getRepositoryToken(ProductEntity), useValue: productRepository },
        { provide: getRepositoryToken(ProductCategoryEntity), useValue: categoryRepository },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
  });

  describe('create', () => {
    it('should create a product with proper tenant isolation', async () => {
      const dto = {
        sku: 'NEW-001',
        name: 'New Product',
        cost_price: 5000,
        selling_price: 8000,
      };

      productRepository.findOne.mockResolvedValue(null); // No SKU conflict
      productRepository.create.mockReturnValue({ ...dto, tenant_id: tenantId });
      productRepository.save.mockResolvedValue({ ...mockProduct, ...dto });

      const result = await service.create(tenantId, dto);

      expect(result.tenant_id).toBe(tenantId);
      expect(productRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({ tenant_id: tenantId, sku: 'NEW-001' }),
      );
    });
  });

  describe('findAll', () => {
    it('should respect tenant_id filter and pagination', async () => {
      const result = await service.findAll(tenantId, { page: 1, limit: 10 });

      expect(result.data).toEqual([mockProduct]);
      expect(result.total).toBe(1);

      const qb = productRepository.createQueryBuilder();
      expect(qb.where).toHaveBeenCalledWith(
        expect.stringContaining('tenant_id'),
        expect.objectContaining({ tenantId }),
      );
    });
  });

  describe('findBySku', () => {
    it('should find product within tenant scope', async () => {
      productRepository.findOne.mockResolvedValue(mockProduct);

      const result = await service.findBySku(tenantId, 'TEST-001');

      expect(result).toEqual(mockProduct);
      expect(productRepository.findOne).toHaveBeenCalledWith({
        where: { tenant_id: tenantId, sku: 'TEST-001' },
      });
    });
  });

  describe('bulkImport', () => {
    it('should process multiple products and return success/error counts', async () => {
      const products = [
        { sku: 'BULK-001', name: 'Bulk 1', cost_price: 100, selling_price: 200 },
        { sku: 'BULK-002', name: 'Bulk 2', cost_price: 150, selling_price: 250 },
        { sku: 'EXISTING', name: 'Existing', cost_price: 50, selling_price: 100 },
      ];

      productRepository.findOne
        .mockResolvedValueOnce(null) // BULK-001 not exists
        .mockResolvedValueOnce(null) // BULK-002 not exists
        .mockResolvedValueOnce(mockProduct); // EXISTING already exists

      productRepository.create.mockImplementation((dto: any) => dto);
      productRepository.save.mockImplementation((entity: any) => Promise.resolve(entity));

      const result = await service.bulkImport(tenantId, products);

      expect(result.successCount).toBe(2);
      expect(result.errorCount).toBe(1);
      expect(result.errors[0]).toContain('EXISTING');
    });
  });
});
