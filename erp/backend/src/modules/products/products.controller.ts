import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductFilterDto } from './dto/product-filter.dto';
import { createPaginatedResponse } from '../../common/dto/api-response.dto';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@ApiTags('Products')
@ApiBearerAuth()
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new product' })
  async create(
    @Body() dto: CreateProductDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.productsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all products with filters' })
  async findAll(
    @Query() filter: ProductFilterDto,
    @CurrentTenant() tenantId: string,
  ) {
    const { data, total } = await this.productsService.findAll(tenantId, filter);
    return createPaginatedResponse(data, total, filter.page, filter.limit);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search products by name, SKU, or barcode' })
  async search(
    @Query('q') query: string,
    @CurrentTenant() tenantId: string,
  ) {
    const filter = new ProductFilterDto();
    filter.search = query;
    const { data, total } = await this.productsService.findAll(tenantId, filter);
    return createPaginatedResponse(data, total, filter.page, filter.limit);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get category tree' })
  async getCategories(@CurrentTenant() tenantId: string) {
    return this.productsService.getCategoryTree(tenantId);
  }

  @Post('categories')
  @ApiOperation({ summary: 'Create a product category' })
  async createCategory(
    @Body() data: any,
    @CurrentTenant() tenantId: string,
  ) {
    return this.productsService.createCategory(tenantId, data);
  }

  @Post('bulk-import')
  @ApiOperation({ summary: 'Bulk import products' })
  async bulkImport(
    @Body() products: CreateProductDto[],
    @CurrentTenant() tenantId: string,
  ) {
    return this.productsService.bulkImport(tenantId, products);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.productsService.findById(id, tenantId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update product' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.productsService.update(id, dto, tenantId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete product' })
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.productsService.delete(id, tenantId);
  }
}
