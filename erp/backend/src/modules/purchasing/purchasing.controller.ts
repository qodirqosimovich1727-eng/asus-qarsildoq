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
import { SupplierService } from './supplier.service';
import { PurchaseOrderService } from './purchase-order.service';
import { PaymentService } from './payment.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ReceiveItemsDto } from './dto/receive-items.dto';
import { RecordPaymentDto } from './dto/record-payment.dto';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Purchasing')
@ApiBearerAuth()
@Controller('purchasing')
export class PurchasingController {
  constructor(
    private readonly supplierService: SupplierService,
    private readonly orderService: PurchaseOrderService,
    private readonly paymentService: PaymentService,
  ) {}

  // Supplier endpoints
  @Post('suppliers')
  @ApiOperation({ summary: 'Create a supplier' })
  async createSupplier(
    @Body() dto: CreateSupplierDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.supplierService.create(dto);
  }

  @Get('suppliers')
  @ApiOperation({ summary: 'Get all suppliers' })
  async findAllSuppliers(@CurrentTenant() tenantId: string) {
    return this.supplierService.findAll(tenantId);
  }

  @Get('suppliers/:id')
  @ApiOperation({ summary: 'Get supplier by ID' })
  async findSupplierById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.supplierService.findById(id, tenantId);
  }

  @Put('suppliers/:id')
  @ApiOperation({ summary: 'Update supplier' })
  async updateSupplier(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateSupplierDto>,
    @CurrentTenant() tenantId: string,
  ) {
    return this.supplierService.update(id, tenantId, dto);
  }

  @Delete('suppliers/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete supplier' })
  async deleteSupplier(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.supplierService.delete(id, tenantId);
  }

  // Purchase Order endpoints
  @Post('orders')
  @ApiOperation({ summary: 'Create a purchase order' })
  async createOrder(
    @Body() dto: CreatePurchaseOrderDto,
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: any,
  ) {
    dto.tenant_id = tenantId;
    dto.created_by = user.id;
    return this.orderService.create(dto);
  }

  @Get('orders')
  @ApiOperation({ summary: 'Get all purchase orders' })
  async findAllOrders(@CurrentTenant() tenantId: string) {
    return this.orderService.findAll(tenantId);
  }

  @Get('orders/:id')
  @ApiOperation({ summary: 'Get purchase order by ID' })
  async findOrderById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.orderService.findById(id, tenantId);
  }

  @Post('orders/:id/approve')
  @ApiOperation({ summary: 'Approve a purchase order' })
  async approveOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: any,
  ) {
    return this.orderService.approve(id, user.id);
  }

  @Post('orders/:id/receive')
  @ApiOperation({ summary: 'Receive items for a purchase order' })
  async receiveItems(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReceiveItemsDto,
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: any,
  ) {
    dto.tenant_id = tenantId;
    dto.received_by = user.id;
    return this.orderService.receiveItems(id, dto);
  }

  @Post('orders/:id/cancel')
  @ApiOperation({ summary: 'Cancel a purchase order' })
  async cancelOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.orderService.cancel(id, tenantId);
  }

  @Get('suggestions')
  @ApiOperation({ summary: 'Get auto-suggested purchases based on low stock' })
  async getSuggestions(@CurrentTenant() tenantId: string) {
    return this.orderService.getAutoSuggestPurchases(tenantId);
  }

  // Payment endpoints
  @Post('payments')
  @ApiOperation({ summary: 'Record a supplier payment' })
  async recordPayment(
    @Body() dto: RecordPaymentDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.paymentService.recordPayment(dto);
  }

  @Get('debt-summary')
  @ApiOperation({ summary: 'Get debt summary' })
  async getDebtSummary(@CurrentTenant() tenantId: string) {
    return this.supplierService.getDebtSummary(tenantId);
  }
}
