import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from './entities/product.entity';
import { ProductCategoryEntity } from './entities/product-category.entity';
import { ProductVariantEntity } from './entities/product-variant.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductFilterDto } from './dto/product-filter.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,
    @InjectRepository(ProductCategoryEntity)
    private readonly categoryRepository: Repository<ProductCategoryEntity>,
    @InjectRepository(ProductVariantEntity)
    private readonly variantRepository: Repository<ProductVariantEntity>,
  ) {}

  async create(dto: CreateProductDto): Promise<ProductEntity> {
    const existing = await this.productRepository.findOne({
      where: { sku: dto.sku, tenant_id: dto.tenant_id },
    });
    if (existing) {
      throw new ConflictException('Product with this SKU already exists');
    }

    const product = this.productRepository.create({
      ...dto,
    });
    return this.productRepository.save(product);
  }

  async findAll(
    tenantId: string,
    filter: ProductFilterDto,
  ): Promise<{ data: ProductEntity[]; total: number }> {
    const qb = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where('product.tenant_id = :tenantId', { tenantId });

    if (filter.search) {
      qb.andWhere(
        '(product.name ILIKE :search OR product.sku ILIKE :search OR product.barcode ILIKE :search)',
        { search: `%${filter.search}%` },
      );
    }

    if (filter.category_id) {
      qb.andWhere('product.category_id = :categoryId', { categoryId: filter.category_id });
    }

    if (filter.min_price !== undefined) {
      qb.andWhere('product.selling_price >= :minPrice', { minPrice: filter.min_price });
    }

    if (filter.max_price !== undefined) {
      qb.andWhere('product.selling_price <= :maxPrice', { maxPrice: filter.max_price });
    }

    if (filter.is_active !== undefined) {
      qb.andWhere('product.is_active = :isActive', { isActive: filter.is_active });
    }

    if (filter.supplier_id) {
      qb.andWhere('product.supplier_id = :supplierId', { supplierId: filter.supplier_id });
    }

    qb.orderBy(`product.${filter.sortBy}`, filter.sortOrder)
      .skip(filter.skip)
      .take(filter.limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async findById(id: string, tenantId: string): Promise<ProductEntity> {
    const product = await this.productRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ['category', 'variants'],
    });
    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }
    return product;
  }

  async findBySku(tenantId: string, sku: string): Promise<ProductEntity | null> {
    return this.productRepository.findOne({
      where: { tenant_id: tenantId, sku },
      relations: ['category'],
    });
  }

  async findByBarcode(tenantId: string, barcode: string): Promise<ProductEntity | null> {
    return this.productRepository.findOne({
      where: { tenant_id: tenantId, barcode },
      relations: ['category'],
    });
  }

  async update(id: string, dto: UpdateProductDto, tenantId?: string): Promise<ProductEntity> {
    const product = await this.findById(id, tenantId || dto.tenant_id);
    Object.assign(product, dto);
    return this.productRepository.save(product);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const product = await this.findById(id, tenantId);
    await this.productRepository.softRemove(product);
  }

  async updateStock(id: string, quantity: number): Promise<void> {
    await this.productRepository.update(id, { min_stock_level: quantity });
  }

  async bulkImport(
    tenantId: string,
    products: CreateProductDto[],
  ): Promise<{ imported: number; errors: string[] }> {
    const errors: string[] = [];
    let imported = 0;

    for (const dto of products) {
      try {
        dto.tenant_id = tenantId;
        await this.create(dto);
        imported++;
      } catch (error) {
        errors.push(`SKU ${dto.sku}: ${error.message}`);
      }
    }

    return { imported, errors };
  }

  async priceUpdate(
    tenantId: string,
    updates: { id: string; selling_price: number; cost_price?: number }[],
  ): Promise<void> {
    for (const update of updates) {
      await this.productRepository.update(
        { id: update.id, tenant_id: tenantId },
        {
          selling_price: update.selling_price,
          ...(update.cost_price !== undefined && { cost_price: update.cost_price }),
        },
      );
    }
  }

  async getCategoryTree(tenantId: string): Promise<ProductCategoryEntity[]> {
    return this.categoryRepository.find({
      where: { tenant_id: tenantId, parent_id: null },
      relations: ['children'],
      order: { sort_order: 'ASC' },
    });
  }

  async createCategory(
    tenantId: string,
    data: Partial<ProductCategoryEntity>,
  ): Promise<ProductCategoryEntity> {
    const category = this.categoryRepository.create({
      ...data,
      tenant_id: tenantId,
    });
    return this.categoryRepository.save(category);
  }
}
