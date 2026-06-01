import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PosService } from './pos.service';
import { SaleService } from './sale.service';
import { OpenSessionDto } from './dto/open-session.dto';
import { CloseSessionDto } from './dto/close-session.dto';
import { CreateSaleDto } from './dto/create-sale.dto';
import { SaleReturnDto } from './dto/sale-return.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { createPaginatedResponse } from '../../common/dto/api-response.dto';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('POS')
@ApiBearerAuth()
@Controller('pos')
export class PosController {
  constructor(
    private readonly posService: PosService,
    private readonly saleService: SaleService,
  ) {}

  @Post('sessions/open')
  @ApiOperation({ summary: 'Open a POS session' })
  async openSession(
    @Body() dto: OpenSessionDto,
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: any,
  ) {
    dto.tenant_id = tenantId;
    dto.cashier_id = dto.cashier_id || user.id;
    return this.posService.openSession(dto);
  }

  @Post('sessions/close')
  @ApiOperation({ summary: 'Close a POS session' })
  async closeSession(@Body() dto: CloseSessionDto) {
    return this.posService.closeSession(dto);
  }

  @Get('sessions/active')
  @ApiOperation({ summary: 'Get active session' })
  async getActiveSession(
    @Query('terminal_id') terminalId: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.posService.getActiveSession(tenantId, terminalId);
  }

  @Post('sales')
  @ApiOperation({ summary: 'Create a sale' })
  async createSale(
    @Body() dto: CreateSaleDto,
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: any,
  ) {
    dto.tenant_id = tenantId;
    dto.cashier_id = user.id;
    return this.saleService.createSale(dto);
  }

  @Get('sales')
  @ApiOperation({ summary: 'Get all sales' })
  async findAllSales(
    @Query() filter: PaginationDto,
    @CurrentTenant() tenantId: string,
  ) {
    const { data, total } = await this.saleService.findAll(tenantId, filter);
    return createPaginatedResponse(data, total, filter.page, filter.limit);
  }

  @Get('sales/:id')
  @ApiOperation({ summary: 'Get sale by ID' })
  async findSaleById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.saleService.findById(id, tenantId);
  }

  @Post('sales/:id/return')
  @ApiOperation({ summary: 'Process a sale return' })
  async processSaleReturn(
    @Param('id', ParseUUIDPipe) saleId: string,
    @Body() dto: SaleReturnDto,
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: any,
  ) {
    dto.sale_id = saleId;
    dto.tenant_id = tenantId;
    dto.cashier_id = user.id;
    return this.saleService.processSaleReturn(dto);
  }

  @Get('reports/daily')
  @ApiOperation({ summary: 'Get daily sales report' })
  async getDailyReport(
    @Query('date') dateStr: string,
    @CurrentTenant() tenantId: string,
  ) {
    const date = dateStr ? new Date(dateStr) : new Date();
    return this.saleService.getDailySummary(tenantId, date);
  }

  @Get('sales/:id/receipt')
  @ApiOperation({ summary: 'Generate receipt for a sale' })
  async generateReceipt(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.saleService.generateReceipt(id, tenantId);
  }
}
