import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { TransactionEntity, TransactionType } from './entities/transaction.entity';
import { AccountEntity } from './entities/account.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { FinancialReportFilterDto } from './dto/financial-report-filter.dto';

@Injectable()
export class TransactionService {
  constructor(
    @InjectRepository(TransactionEntity)
    private readonly transactionRepository: Repository<TransactionEntity>,
    @InjectRepository(AccountEntity)
    private readonly accountRepository: Repository<AccountEntity>,
  ) {}

  async create(dto: CreateTransactionDto): Promise<TransactionEntity> {
    const account = await this.accountRepository.findOne({
      where: { id: dto.account_id },
    });

    if (!account) {
      throw new NotFoundException('Account not found');
    }

    // Update account balance
    if (dto.type === TransactionType.INCOME) {
      account.balance = Number(account.balance) + dto.amount;
    } else if (dto.type === TransactionType.EXPENSE) {
      account.balance = Number(account.balance) - dto.amount;
    }
    await this.accountRepository.save(account);

    const transaction = this.transactionRepository.create({
      ...dto,
      date: new Date(dto.date),
    });
    return this.transactionRepository.save(transaction);
  }

  async findAll(
    tenantId: string,
    filter: FinancialReportFilterDto,
  ): Promise<TransactionEntity[]> {
    const qb = this.transactionRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.account', 'account')
      .leftJoinAndSelect('transaction.category', 'category')
      .where('transaction.tenant_id = :tenantId', { tenantId });

    if (filter.start_date) {
      qb.andWhere('transaction.date >= :startDate', { startDate: filter.start_date });
    }
    if (filter.end_date) {
      qb.andWhere('transaction.date <= :endDate', { endDate: filter.end_date });
    }
    if (filter.account_ids && filter.account_ids.length > 0) {
      qb.andWhere('transaction.account_id IN (:...accountIds)', { accountIds: filter.account_ids });
    }
    if (filter.category_ids && filter.category_ids.length > 0) {
      qb.andWhere('transaction.category_id IN (:...categoryIds)', { categoryIds: filter.category_ids });
    }

    return qb.orderBy('transaction.date', 'DESC').getMany();
  }

  async getCashFlow(
    tenantId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<{ income: number; expense: number; net: number }> {
    const results = await this.transactionRepository
      .createQueryBuilder('t')
      .select('t.type', 'type')
      .addSelect('SUM(t.amount)', 'total')
      .where('t.tenant_id = :tenantId', { tenantId })
      .andWhere('t.date BETWEEN :startDate AND :endDate', { startDate, endDate })
      .groupBy('t.type')
      .getRawMany();

    let income = 0;
    let expense = 0;
    for (const r of results) {
      if (r.type === TransactionType.INCOME) income = Number(r.total);
      if (r.type === TransactionType.EXPENSE) expense = Number(r.total);
    }

    return { income, expense, net: income - expense };
  }

  async getByPeriod(
    tenantId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<TransactionEntity[]> {
    return this.transactionRepository.find({
      where: {
        tenant_id: tenantId,
        date: Between(startDate, endDate),
      },
      relations: ['account', 'category'],
      order: { date: 'DESC' },
    });
  }

  async profitAndLoss(
    tenantId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<{
    total_income: number;
    total_expense: number;
    net_profit: number;
    income_by_category: Record<string, number>;
    expense_by_category: Record<string, number>;
  }> {
    const transactions = await this.getByPeriod(tenantId, startDate, endDate);

    let totalIncome = 0;
    let totalExpense = 0;
    const incomeByCategory: Record<string, number> = {};
    const expenseByCategory: Record<string, number> = {};

    for (const t of transactions) {
      const categoryName = t.category?.name || 'Uncategorized';
      if (t.type === TransactionType.INCOME) {
        totalIncome += Number(t.amount);
        incomeByCategory[categoryName] = (incomeByCategory[categoryName] || 0) + Number(t.amount);
      } else if (t.type === TransactionType.EXPENSE) {
        totalExpense += Number(t.amount);
        expenseByCategory[categoryName] = (expenseByCategory[categoryName] || 0) + Number(t.amount);
      }
    }

    return {
      total_income: totalIncome,
      total_expense: totalExpense,
      net_profit: totalIncome - totalExpense,
      income_by_category: incomeByCategory,
      expense_by_category: expenseByCategory,
    };
  }
}
