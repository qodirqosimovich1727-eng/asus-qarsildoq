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
import { CustomerService } from './customer.service';
import { LeadService } from './lead.service';
import { LoyaltyService } from './loyalty.service';
import { TaskService } from './task.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { CustomerFilterDto } from './dto/customer-filter.dto';
import { CreateLeadDto } from './dto/create-lead.dto';
import { MoveLeadStageDto } from './dto/move-lead-stage.dto';
import { CreateTaskDto } from './dto/create-task.dto';
import { LoyaltyOperationDto } from './dto/loyalty-operation.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { createPaginatedResponse } from '../../common/dto/api-response.dto';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('CRM')
@ApiBearerAuth()
@Controller('crm')
export class CrmController {
  constructor(
    private readonly customerService: CustomerService,
    private readonly leadService: LeadService,
    private readonly loyaltyService: LoyaltyService,
    private readonly taskService: TaskService,
  ) {}

  // Customer endpoints
  @Post('customers')
  @ApiOperation({ summary: 'Create a customer' })
  async createCustomer(
    @Body() dto: CreateCustomerDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.customerService.create(dto);
  }

  @Get('customers')
  @ApiOperation({ summary: 'Get all customers' })
  async findAllCustomers(
    @Query() filter: CustomerFilterDto,
    @CurrentTenant() tenantId: string,
  ) {
    const { data, total } = await this.customerService.findAll(tenantId, filter);
    return createPaginatedResponse(data, total, filter.page, filter.limit);
  }

  @Get('customers/:id')
  @ApiOperation({ summary: 'Get customer by ID' })
  async findCustomerById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customerService.findById(id, tenantId);
  }

  @Put('customers/:id')
  @ApiOperation({ summary: 'Update customer' })
  async updateCustomer(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateCustomerDto>,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customerService.update(id, tenantId, dto);
  }

  @Delete('customers/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete customer' })
  async deleteCustomer(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.customerService.delete(id, tenantId);
  }

  @Get('segments')
  @ApiOperation({ summary: 'Get customer segmentation stats' })
  async getSegments(@CurrentTenant() tenantId: string) {
    return this.customerService.getSegmentation(tenantId);
  }

  // Lead endpoints
  @Post('leads')
  @ApiOperation({ summary: 'Create a lead' })
  async createLead(
    @Body() dto: CreateLeadDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.leadService.create(dto);
  }

  @Get('leads')
  @ApiOperation({ summary: 'Get all leads' })
  async findAllLeads(
    @Query() filter: PaginationDto,
    @CurrentTenant() tenantId: string,
  ) {
    const { data, total } = await this.leadService.findAll(tenantId, filter);
    return createPaginatedResponse(data, total, filter.page, filter.limit);
  }

  @Get('leads/:id')
  @ApiOperation({ summary: 'Get lead by ID' })
  async findLeadById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.leadService.findById(id, tenantId);
  }

  @Put('leads/:id')
  @ApiOperation({ summary: 'Update lead' })
  async updateLead(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateLeadDto>,
    @CurrentTenant() tenantId: string,
  ) {
    return this.leadService.update(id, tenantId, dto);
  }

  @Put('leads/:id/stage')
  @ApiOperation({ summary: 'Move lead to new stage' })
  async moveLeadStage(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MoveLeadStageDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.leadService.moveStage(id, tenantId, dto);
  }

  @Delete('leads/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete lead' })
  async deleteLead(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.leadService.delete(id, tenantId);
  }

  @Get('pipeline')
  @ApiOperation({ summary: 'Get pipeline stats' })
  async getPipelineStats(@CurrentTenant() tenantId: string) {
    return this.leadService.getPipelineStats(tenantId);
  }

  // Loyalty endpoints
  @Post('loyalty/earn')
  @ApiOperation({ summary: 'Earn loyalty points' })
  async earnPoints(
    @Body() dto: LoyaltyOperationDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.loyaltyService.earnPoints(dto);
  }

  @Post('loyalty/redeem')
  @ApiOperation({ summary: 'Redeem loyalty points' })
  async redeemPoints(
    @Body() dto: LoyaltyOperationDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.loyaltyService.redeemPoints(dto);
  }

  // Task endpoints
  @Post('tasks')
  @ApiOperation({ summary: 'Create a task' })
  async createTask(
    @Body() dto: CreateTaskDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.taskService.create(dto);
  }

  @Get('tasks')
  @ApiOperation({ summary: 'Get all tasks' })
  async findAllTasks(
    @Query() filter: PaginationDto,
    @CurrentTenant() tenantId: string,
  ) {
    const { data, total } = await this.taskService.findAll(tenantId, filter);
    return createPaginatedResponse(data, total, filter.page, filter.limit);
  }

  @Put('tasks/:id')
  @ApiOperation({ summary: 'Update task' })
  async updateTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateTaskDto>,
    @CurrentTenant() tenantId: string,
  ) {
    return this.taskService.update(id, tenantId, dto);
  }

  @Put('tasks/:id/complete')
  @ApiOperation({ summary: 'Mark task as completed' })
  async completeTask(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.taskService.complete(id, tenantId);
  }

  @Delete('tasks/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete task' })
  async deleteTask(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.taskService.delete(id, tenantId);
  }
}
