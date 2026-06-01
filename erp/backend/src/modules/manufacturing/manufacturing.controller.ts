import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BomService } from './bom.service';
import { ProductionService } from './production.service';
import { ManufacturingAnalyticsService } from './analytics.service';
import { CreateBomDto } from './dto/create-bom.dto';
import { CreateProductionOrderDto } from './dto/create-production-order.dto';
import { UpdateStageDto } from './dto/update-stage.dto';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@ApiTags('Manufacturing')
@ApiBearerAuth()
@Controller('manufacturing')
export class ManufacturingController {
  constructor(
    private readonly bomService: BomService,
    private readonly productionService: ProductionService,
    private readonly analyticsService: ManufacturingAnalyticsService,
  ) {}

  // BOM endpoints
  @Post('boms')
  @ApiOperation({ summary: 'Create a Bill of Materials' })
  async createBom(
    @Body() dto: CreateBomDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.bomService.create(dto);
  }

  @Get('boms')
  @ApiOperation({ summary: 'Get all BOMs' })
  async findAllBoms(@CurrentTenant() tenantId: string) {
    return this.bomService.findAll(tenantId);
  }

  @Get('boms/:id')
  @ApiOperation({ summary: 'Get BOM by ID' })
  async findBomById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.bomService.findById(id, tenantId);
  }

  @Put('boms/:id')
  @ApiOperation({ summary: 'Update BOM' })
  async updateBom(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateBomDto>,
    @CurrentTenant() tenantId: string,
  ) {
    return this.bomService.update(id, tenantId, dto);
  }

  @Delete('boms/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete BOM' })
  async deleteBom(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.bomService.delete(id, tenantId);
  }

  @Get('boms/:id/cost')
  @ApiOperation({ summary: 'Calculate BOM cost' })
  async calculateBomCost(@Param('id', ParseUUIDPipe) id: string) {
    const cost = await this.bomService.calculateCost(id);
    return { total_cost: cost };
  }

  // Production Order endpoints
  @Post('orders')
  @ApiOperation({ summary: 'Create a production order' })
  async createOrder(
    @Body() dto: CreateProductionOrderDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.productionService.createOrder(dto);
  }

  @Get('orders')
  @ApiOperation({ summary: 'Get all production orders' })
  async findAllOrders(@CurrentTenant() tenantId: string) {
    return this.productionService.findAll(tenantId);
  }

  @Get('orders/:id')
  @ApiOperation({ summary: 'Get production order by ID' })
  async findOrderById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.productionService.findById(id, tenantId);
  }

  @Post('orders/:id/start')
  @ApiOperation({ summary: 'Start production' })
  async startProduction(@Param('id', ParseUUIDPipe) id: string) {
    return this.productionService.startProduction(id);
  }

  @Post('orders/:id/stages/:stageId/complete')
  @ApiOperation({ summary: 'Complete a production stage' })
  async completeStage(
    @Param('id', ParseUUIDPipe) orderId: string,
    @Param('stageId', ParseUUIDPipe) stageId: string,
    @Body() dto: UpdateStageDto,
  ) {
    return this.productionService.completeStage(orderId, stageId, dto);
  }

  @Post('orders/:id/complete')
  @ApiOperation({ summary: 'Complete production order' })
  async completeProduction(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { quantity_produced: number },
  ) {
    return this.productionService.completeProduction(id, body.quantity_produced);
  }

  // Analytics
  @Get('analytics')
  @ApiOperation({ summary: 'Get manufacturing analytics' })
  async getAnalytics(@CurrentTenant() tenantId: string) {
    const [efficiency, materialUsage, costAnalysis] = await Promise.all([
      this.analyticsService.productionEfficiency(tenantId),
      this.analyticsService.materialUsage(tenantId),
      this.analyticsService.costAnalysis(tenantId),
    ]);
    return { efficiency, materialUsage, costAnalysis };
  }
}
