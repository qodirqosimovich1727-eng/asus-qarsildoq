import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { AccountEntity } from './entities/account.entity';
import { CreateAccountDto } from './dto/create-account.dto';

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(AccountEntity)
    private readonly accountRepository: Repository<AccountEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateAccountDto): Promise<AccountEntity> {
    const account = this.accountRepository.create({
      ...dto,
      balance: dto.initial_balance || 0,
    });
    return this.accountRepository.save(account);
  }

  async findAll(tenantId: string): Promise<AccountEntity[]> {
    return this.accountRepository.find({
      where: { tenant_id: tenantId },
      order: { name: 'ASC' },
    });
  }

  async findById(id: string, tenantId: string): Promise<AccountEntity> {
    const account = await this.accountRepository.findOne({
      where: { id, tenant_id: tenantId },
    });
    if (!account) {
      throw new NotFoundException(`Account with ID "${id}" not found`);
    }
    return account;
  }

  async update(id: string, tenantId: string, dto: Partial<CreateAccountDto>): Promise<AccountEntity> {
    const account = await this.findById(id, tenantId);
    Object.assign(account, dto);
    return this.accountRepository.save(account);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const account = await this.findById(id, tenantId);
    await this.accountRepository.softRemove(account);
  }

  async getBalance(id: string, tenantId: string): Promise<number> {
    const account = await this.findById(id, tenantId);
    return Number(account.balance);
  }

  async updateBalance(id: string, tenantId: string, amount: number): Promise<void> {
    const account = await this.findById(id, tenantId);
    account.balance = Number(account.balance) + amount;
    await this.accountRepository.save(account);
  }

  async transfer(
    tenantId: string,
    fromAccountId: string,
    toAccountId: string,
    amount: number,
  ): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const fromAccount = await queryRunner.manager.findOne(AccountEntity, {
        where: { id: fromAccountId, tenant_id: tenantId },
        lock: { mode: 'pessimistic_write' },
      });

      const toAccount = await queryRunner.manager.findOne(AccountEntity, {
        where: { id: toAccountId, tenant_id: tenantId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!fromAccount || !toAccount) {
        throw new BadRequestException('Both accounts must belong to the same tenant');
      }

      if (Number(fromAccount.balance) < amount) {
        throw new BadRequestException('Insufficient funds in source account');
      }

      fromAccount.balance = Number(fromAccount.balance) - amount;
      toAccount.balance = Number(toAccount.balance) + amount;

      await queryRunner.manager.save(fromAccount);
      await queryRunner.manager.save(toAccount);

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
