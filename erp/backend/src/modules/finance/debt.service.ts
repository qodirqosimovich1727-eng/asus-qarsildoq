import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { DebtEntity, DebtType, DebtStatus } from './entities/debt.entity';
import { DebtPaymentEntity } from './entities/debt-payment.entity';
import { CreateDebtDto } from './dto/create-debt.dto';
import { RecordDebtPaymentDto } from './dto/record-debt-payment.dto';

@Injectable()
export class DebtService {
  constructor(
    @InjectRepository(DebtEntity)
    private readonly debtRepository: Repository<DebtEntity>,
    @InjectRepository(DebtPaymentEntity)
    private readonly paymentRepository: Repository<DebtPaymentEntity>,
  ) {}

  async create(dto: CreateDebtDto): Promise<DebtEntity> {
    const debt = this.debtRepository.create({
      ...dto,
      original_amount: dto.amount,
      remaining_amount: dto.amount,
      due_date: dto.due_date ? new Date(dto.due_date) : null,
    });
    return this.debtRepository.save(debt);
  }

  async findAll(tenantId: string, type?: DebtType): Promise<DebtEntity[]> {
    const where: any = { tenant_id: tenantId };
    if (type) where.type = type;
    return this.debtRepository.find({
      where,
      relations: ['payments'],
      order: { created_at: 'DESC' },
    });
  }

  async findById(id: string, tenantId: string): Promise<DebtEntity> {
    const debt = await this.debtRepository.findOne({
      where: { id, tenant_id: tenantId },
      relations: ['payments'],
    });
    if (!debt) {
      throw new NotFoundException('Debt not found');
    }
    return debt;
  }

  async recordPayment(dto: RecordDebtPaymentDto): Promise<DebtPaymentEntity> {
    const debt = await this.findById(dto.debt_id, dto.tenant_id);

    if (dto.amount > Number(debt.remaining_amount)) {
      throw new BadRequestException('Payment amount exceeds remaining debt');
    }

    const payment = this.paymentRepository.create({
      tenant_id: dto.tenant_id,
      debt_id: dto.debt_id,
      amount: dto.amount,
      payment_method: dto.payment_method,
      account_id: dto.account_id || null,
      payment_date: new Date(dto.payment_date),
      notes: dto.notes || null,
    });

    const savedPayment = await this.paymentRepository.save(payment);

    debt.remaining_amount = Number(debt.remaining_amount) - dto.amount;
    if (Number(debt.remaining_amount) <= 0) {
      debt.remaining_amount = 0;
      debt.status = DebtStatus.PAID;
    }
    await this.debtRepository.save(debt);

    return savedPayment;
  }

  async getOverdue(tenantId: string): Promise<DebtEntity[]> {
    return this.debtRepository.find({
      where: {
        tenant_id: tenantId,
        status: DebtStatus.ACTIVE,
        due_date: LessThan(new Date()),
      },
      order: { due_date: 'ASC' },
    });
  }

  async agingReport(tenantId: string): Promise<{
    current: number;
    days_1_30: number;
    days_31_60: number;
    days_61_90: number;
    over_90: number;
  }> {
    const debts = await this.debtRepository.find({
      where: { tenant_id: tenantId, status: DebtStatus.ACTIVE },
    });

    const now = new Date();
    let current = 0, days_1_30 = 0, days_31_60 = 0, days_61_90 = 0, over_90 = 0;

    for (const debt of debts) {
      if (!debt.due_date) {
        current += Number(debt.remaining_amount);
        continue;
      }
      const diffDays = Math.floor((now.getTime() - new Date(debt.due_date).getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays <= 0) current += Number(debt.remaining_amount);
      else if (diffDays <= 30) days_1_30 += Number(debt.remaining_amount);
      else if (diffDays <= 60) days_31_60 += Number(debt.remaining_amount);
      else if (diffDays <= 90) days_61_90 += Number(debt.remaining_amount);
      else over_90 += Number(debt.remaining_amount);
    }

    return { current, days_1_30, days_31_60, days_61_90, over_90 };
  }
}
