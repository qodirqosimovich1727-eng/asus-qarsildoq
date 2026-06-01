import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TenantEntity, TenantPlan, TenantStatus } from './entities/tenant.entity';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { TenantSettingsDto } from './dto/tenant-settings.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class TenantService {
  constructor(
    @InjectRepository(TenantEntity)
    private readonly tenantRepository: Repository<TenantEntity>,
  ) {}

  async create(createTenantDto: CreateTenantDto): Promise<TenantEntity> {
    const existingTenant = await this.tenantRepository.findOne({
      where: { slug: createTenantDto.slug },
    });

    if (existingTenant) {
      throw new ConflictException('Tenant with this slug already exists');
    }

    const tenant = this.tenantRepository.create({
      ...createTenantDto,
      status: TenantStatus.TRIAL,
      settings: {
        currency: 'USD',
        timezone: 'UTC',
        language: 'en',
        modules_enabled: ['inventory', 'sales', 'customers'],
      },
      limits: this.getDefaultLimits(createTenantDto.plan || TenantPlan.FREE),
      trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    });

    return this.tenantRepository.save(tenant);
  }

  async findAll(paginationDto: PaginationDto): Promise<{ data: TenantEntity[]; total: number }> {
    const [data, total] = await this.tenantRepository.findAndCount({
      skip: paginationDto.skip,
      take: paginationDto.limit,
      order: { [paginationDto.sortBy]: paginationDto.sortOrder },
    });

    return { data, total };
  }

  async findById(id: string): Promise<TenantEntity> {
    const tenant = await this.tenantRepository.findOne({ where: { id } });
    if (!tenant) {
      throw new NotFoundException(`Tenant with ID "${id}" not found`);
    }
    return tenant;
  }

  async findBySlug(slug: string): Promise<TenantEntity | null> {
    return this.tenantRepository.findOne({ where: { slug } });
  }

  async findByDomain(domain: string): Promise<TenantEntity | null> {
    return this.tenantRepository.findOne({ where: { domain } });
  }

  async update(id: string, updateTenantDto: UpdateTenantDto): Promise<TenantEntity> {
    const tenant = await this.findById(id);
    Object.assign(tenant, updateTenantDto);
    return this.tenantRepository.save(tenant);
  }

  async updateSettings(id: string, settings: TenantSettingsDto): Promise<TenantEntity> {
    const tenant = await this.findById(id);
    tenant.settings = { ...tenant.settings, ...settings };
    return this.tenantRepository.save(tenant);
  }

  async updatePlan(id: string, plan: TenantPlan): Promise<TenantEntity> {
    const tenant = await this.findById(id);
    tenant.plan = plan;
    tenant.limits = this.getDefaultLimits(plan);
    tenant.status = TenantStatus.ACTIVE;
    tenant.subscription_started_at = new Date();
    return this.tenantRepository.save(tenant);
  }

  async suspend(id: string): Promise<TenantEntity> {
    const tenant = await this.findById(id);
    tenant.status = TenantStatus.SUSPENDED;
    return this.tenantRepository.save(tenant);
  }

  async activate(id: string): Promise<TenantEntity> {
    const tenant = await this.findById(id);
    tenant.status = TenantStatus.ACTIVE;
    return this.tenantRepository.save(tenant);
  }

  async delete(id: string): Promise<void> {
    const tenant = await this.findById(id);
    await this.tenantRepository.softRemove(tenant);
  }

  async checkUsage(tenantId: string, resource: string, currentCount: number): Promise<boolean> {
    const tenant = await this.findById(tenantId);
    const limits = tenant.limits;

    switch (resource) {
      case 'users':
        return currentCount < limits.max_users;
      case 'products':
        return currentCount < limits.max_products;
      case 'warehouses':
        return currentCount < limits.max_warehouses;
      default:
        return true;
    }
  }

  private getDefaultLimits(plan: TenantPlan) {
    const planLimits = {
      [TenantPlan.FREE]: {
        max_users: 3,
        max_products: 100,
        max_warehouses: 1,
        storage_limit_mb: 500,
      },
      [TenantPlan.STARTER]: {
        max_users: 10,
        max_products: 1000,
        max_warehouses: 3,
        storage_limit_mb: 5000,
      },
      [TenantPlan.PROFESSIONAL]: {
        max_users: 50,
        max_products: 10000,
        max_warehouses: 10,
        storage_limit_mb: 50000,
      },
      [TenantPlan.ENTERPRISE]: {
        max_users: 500,
        max_products: 100000,
        max_warehouses: 100,
        storage_limit_mb: 500000,
      },
    };

    return planLimits[plan] || planLimits[TenantPlan.FREE];
  }
}
