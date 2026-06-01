import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerEntity, CustomerSegment } from './entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { CustomerFilterDto } from './dto/customer-filter.dto';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(CustomerEntity)
    private readonly customerRepository: Repository<CustomerEntity>,
  ) {}

  async create(dto: CreateCustomerDto): Promise<CustomerEntity> {
    const code = await this.generateCustomerCode(dto.tenant_id);
    const customer = this.customerRepository.create({
      ...dto,
      code,
    });
    return this.customerRepository.save(customer);
  }

  async findAll(
    tenantId: string,
    filter: CustomerFilterDto,
  ): Promise<{ data: CustomerEntity[]; total: number }> {
    const qb = this.customerRepository
      .createQueryBuilder('customer')
      .where('customer.tenant_id = :tenantId', { tenantId });

    if (filter.search) {
      qb.andWhere(
        '(customer.name ILIKE :search OR customer.email ILIKE :search OR customer.phone ILIKE :search OR customer.code ILIKE :search)',
        { search: `%${filter.search}%` },
      );
    }

    if (filter.segment) {
      qb.andWhere('customer.segment = :segment', { segment: filter.segment });
    }

    if (filter.tag) {
      qb.andWhere(':tag = ANY(customer.tags)', { tag: filter.tag });
    }

    qb.orderBy(`customer.${filter.sortBy}`, filter.sortOrder)
      .skip(filter.skip)
      .take(filter.limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async findById(id: string, tenantId: string): Promise<CustomerEntity> {
    const customer = await this.customerRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ['interactions'],
    });
    if (!customer) {
      throw new NotFoundException(`Customer with ID "${id}" not found`);
    }
    return customer;
  }

  async update(id: string, tenantId: string, dto: Partial<CreateCustomerDto>): Promise<CustomerEntity> {
    const customer = await this.findById(id, tenantId);
    Object.assign(customer, dto);
    return this.customerRepository.save(customer);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const customer = await this.findById(id, tenantId);
    await this.customerRepository.softRemove(customer);
  }

  async getSegmentation(tenantId: string): Promise<Record<string, number>> {
    const results = await this.customerRepository
      .createQueryBuilder('customer')
      .select('customer.segment', 'segment')
      .addSelect('COUNT(*)', 'count')
      .where('customer.tenant_id = :tenantId', { tenantId })
      .groupBy('customer.segment')
      .getRawMany();

    const segmentation: Record<string, number> = {};
    for (const row of results) {
      segmentation[row.segment] = Number(row.count);
    }
    return segmentation;
  }

  async updateLoyaltyPoints(id: string, points: number): Promise<void> {
    await this.customerRepository.update(id, { loyalty_points: points });
  }

  async updatePurchaseStats(
    id: string,
    tenantId: string,
    amount: number,
  ): Promise<void> {
    const customer = await this.findById(id, tenantId);
    customer.total_purchases = Number(customer.total_purchases) + amount;
    customer.total_orders = customer.total_orders + 1;
    customer.last_purchase_date = new Date();
    customer.average_order_value =
      Number(customer.total_purchases) / customer.total_orders;
    await this.customerRepository.save(customer);
  }

  private async generateCustomerCode(tenantId: string): Promise<string> {
    const count = await this.customerRepository.count({ where: { tenant_id: tenantId } });
    return `CUS-${(count + 1).toString().padStart(6, '0')}`;
  }
}
