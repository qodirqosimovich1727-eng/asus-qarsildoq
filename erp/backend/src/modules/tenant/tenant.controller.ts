import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { TenantSettingsDto } from './dto/tenant-settings.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { createPaginatedResponse } from '../../common/dto/api-response.dto';
import { TenantPlan } from './entities/tenant.entity';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Tenants')
@ApiBearerAuth()
@Controller('tenants')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Post()
  @Public()
  @ApiOperation({ summary: 'Create a new tenant' })
  async create(@Body() createTenantDto: CreateTenantDto) {
    return this.tenantService.create(createTenantDto);
  }

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'Get all tenants (admin only)' })
  async findAll(@Query() paginationDto: PaginationDto) {
    const { data, total } = await this.tenantService.findAll(paginationDto);
    return createPaginatedResponse(data, total, paginationDto.page, paginationDto.limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get tenant by ID' })
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.tenantService.findById(id);
  }

  @Put(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Update tenant' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTenantDto: UpdateTenantDto,
  ) {
    return this.tenantService.update(id, updateTenantDto);
  }

  @Patch(':id/settings')
  @ApiOperation({ summary: 'Update tenant settings' })
  async updateSettings(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() settingsDto: TenantSettingsDto,
  ) {
    return this.tenantService.updateSettings(id, settingsDto);
  }

  @Patch(':id/plan')
  @Roles('admin')
  @ApiOperation({ summary: 'Update tenant plan' })
  async updatePlan(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('plan') plan: TenantPlan,
  ) {
    return this.tenantService.updatePlan(id, plan);
  }

  @Patch(':id/suspend')
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Suspend tenant' })
  async suspend(@Param('id', ParseUUIDPipe) id: string) {
    return this.tenantService.suspend(id);
  }

  @Patch(':id/activate')
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Activate tenant' })
  async activate(@Param('id', ParseUUIDPipe) id: string) {
    return this.tenantService.activate(id);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete tenant (soft delete)' })
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    await this.tenantService.delete(id);
  }
}
