import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountEntity } from './entities/account.entity';
import { CreateAccountDto } from './dto/create-account.dto';

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(AccountEntity)
    private readonly accountRepository: Repository<AccountEntity>,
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

  async findById(id: string): Promise<AccountEntity> {
    const account = await this.accountRepository.findOne({ where: { id } });
    if (!account) {
      throw new NotFoundException(`Account with ID "${id}" not found`);
    }
    return account;
  }

  async update(id: string, dto: Partial<CreateAccountDto>): Promise<AccountEntity> {
    const account = await this.findById(id);
    Object.assign(account, dto);
    return this.accountRepository.save(account);
  }

  async delete(id: string): Promise<void> {
    const account = await this.findById(id);
    await this.accountRepository.softRemove(account);
  }

  async getBalance(id: string): Promise<number> {
    const account = await this.findById(id);
    return Number(account.balance);
  }

  async updateBalance(id: string, amount: number): Promise<void> {
    const account = await this.findById(id);
    account.balance = Number(account.balance) + amount;
    await this.accountRepository.save(account);
  }

  async transfer(
    tenantId: string,
    fromAccountId: string,
    toAccountId: string,
    amount: number,
  ): Promise<void> {
    const fromAccount = await this.findById(fromAccountId);
    const toAccount = await this.findById(toAccountId);

    if (fromAccount.tenant_id !== tenantId || toAccount.tenant_id !== tenantId) {
      throw new BadRequestException('Both accounts must belong to the same tenant');
    }

    if (Number(fromAccount.balance) < amount) {
      throw new BadRequestException('Insufficient funds in source account');
    }

    fromAccount.balance = Number(fromAccount.balance) - amount;
    toAccount.balance = Number(toAccount.balance) + amount;

    await this.accountRepository.save(fromAccount);
    await this.accountRepository.save(toAccount);
  }
}
