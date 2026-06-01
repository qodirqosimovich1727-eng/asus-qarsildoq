import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoyaltyTransactionEntity, LoyaltyTransactionType } from './entities/loyalty-transaction.entity';
import { CustomerEntity } from './entities/customer.entity';
import { LoyaltyOperationDto } from './dto/loyalty-operation.dto';

@Injectable()
export class LoyaltyService {
  constructor(
    @InjectRepository(LoyaltyTransactionEntity)
    private readonly loyaltyRepository: Repository<LoyaltyTransactionEntity>,
    @InjectRepository(CustomerEntity)
    private readonly customerRepository: Repository<CustomerEntity>,
  ) {}

  async earnPoints(dto: LoyaltyOperationDto): Promise<LoyaltyTransactionEntity> {
    const customer = await this.customerRepository.findOne({
      where: { id: dto.customer_id, tenant_id: dto.tenant_id },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const newBalance = customer.loyalty_points + dto.points;
    customer.loyalty_points = newBalance;
    await this.customerRepository.save(customer);

    const transaction = this.loyaltyRepository.create({
      tenant_id: dto.tenant_id,
      customer_id: dto.customer_id,
      type: LoyaltyTransactionType.EARN,
      points: dto.points,
      balance_after: newBalance,
      reference_type: dto.reference_type || null,
      reference_id: dto.reference_id || null,
      description: dto.description || null,
    });

    return this.loyaltyRepository.save(transaction);
  }

  async redeemPoints(dto: LoyaltyOperationDto): Promise<LoyaltyTransactionEntity> {
    const customer = await this.customerRepository.findOne({
      where: { id: dto.customer_id, tenant_id: dto.tenant_id },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    if (customer.loyalty_points < dto.points) {
      throw new BadRequestException('Insufficient loyalty points');
    }

    const newBalance = customer.loyalty_points - dto.points;
    customer.loyalty_points = newBalance;
    await this.customerRepository.save(customer);

    const transaction = this.loyaltyRepository.create({
      tenant_id: dto.tenant_id,
      customer_id: dto.customer_id,
      type: LoyaltyTransactionType.REDEEM,
      points: -dto.points,
      balance_after: newBalance,
      reference_type: dto.reference_type || null,
      reference_id: dto.reference_id || null,
      description: dto.description || null,
    });

    return this.loyaltyRepository.save(transaction);
  }

  async getBalance(tenantId: string, customerId: string): Promise<number> {
    const customer = await this.customerRepository.findOne({
      where: { id: customerId, tenant_id: tenantId },
    });
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return customer.loyalty_points;
  }

  async getHistory(tenantId: string, customerId: string): Promise<LoyaltyTransactionEntity[]> {
    return this.loyaltyRepository.find({
      where: { tenant_id: tenantId, customer_id: customerId },
      order: { created_at: 'DESC' },
      take: 100,
    });
  }
}
