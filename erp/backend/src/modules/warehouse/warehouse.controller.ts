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
import { WarehouseService } from './warehouse.service';
import { StockService } from './stock.service';
import { InventoryMovementService } from './inventory-movement.service';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { StockFilterDto } from './dto/stock-filter.dto';
import { CreateMovementDto } from './dto/create-movement.dto';
import { TransferStockDto } from './dto/transfer-stock.dto';
import { AdjustStockDto } from './dto/adjust-stock.dto';
import { createPaginatedResponse } from '../../common/dto/api-response.dto';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Warehouse')
@ApiBearerAuth()
@Controller('warehouses')
export class WarehouseController {
  constructor(
    private readonly warehouseService: WarehouseService,
    private readonly stockService: StockService,
    private readonly movementService: InventoryMovementService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new warehouse' })
  async create(
    @Body() dto: CreateWarehouseDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.warehouseService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all warehouses' })
  async findAll(@CurrentTenant() tenantId: string) {
    return this.warehouseService.findAll(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get warehouse by ID' })
  async findById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.warehouseService.findById(id, tenantId);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update warehouse' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateWarehouseDto>,
    @CurrentTenant() tenantId: string,
  ) {
    return this.warehouseService.update(id, tenantId, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete warehouse' })
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.warehouseService.delete(id, tenantId);
  }

  @Get(':id/stock')
  @ApiOperation({ summary: 'Get stock in a warehouse' })
  async getWarehouseStock(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() filter: StockFilterDto,
    @CurrentTenant() tenantId: string,
  ) {
    filter.warehouse_id = id;
    const { data, total } = await this.stockService.getStock(tenantId, filter);
    return createPaginatedResponse(data, total, filter.page, filter.limit);
  }

  @Post('stock/movements')
  @ApiOperation({ summary: 'Create inventory movement' })
  async createMovement(
    @Body() dto: CreateMovementDto,
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: any,
  ) {
    dto.tenant_id = tenantId;
    dto.performed_by = user.id;
    return this.movementService.createMovement(dto);
  }

  @Post('stock/transfer')
  @ApiOperation({ summary: 'Transfer stock between warehouses' })
  async transferStock(
    @Body() dto: TransferStockDto,
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: any,
  ) {
    dto.tenant_id = tenantId;
    dto.performed_by = user.id;
    return this.movementService.transferBetweenWarehouses(dto);
  }

  @Post('stock/adjust')
  @ApiOperation({ summary: 'Adjust stock quantity' })
  async adjustStock(
    @Body() dto: AdjustStockDto,
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: any,
  ) {
    dto.tenant_id = tenantId;
    dto.performed_by = user.id;
    return this.movementService.adjustStock(dto);
  }

  @Get('stock/alerts')
  @ApiOperation({ summary: 'Get low stock alerts' })
  async getLowStockAlerts(@CurrentTenant() tenantId: string) {
    return this.stockService.getLowStockAlerts(tenantId);
  }

  @Get('stock/valuation')
  @ApiOperation({ summary: 'Get stock valuation' })
  async getStockValuation(
    @Query('warehouse_id') warehouseId: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.stockService.getStockValuation(tenantId, warehouseId);
  }
}
