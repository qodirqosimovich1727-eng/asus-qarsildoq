import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { FinanceService } from '../../src/modules/finance/finance.service';
import { AccountEntity } from '../../src/modules/finance/entities/account.entity';
import { TransactionEntity } from '../../src/modules/finance/entities/transaction.entity';
import { TransactionCategoryEntity } from '../../src/modules/finance/entities/transaction-category.entity';
import { BadRequestException } from '@nestjs/common';

describe('FinanceService', () => {
  let service: FinanceService;
  let accountRepository: any;
  let transactionRepository: any;
  let categoryRepository: any;

  const tenantId = 'tenant-uuid-1';

  const mockAccount = {
    id: 'account-uuid-1',
    tenant_id: tenantId,
    name: 'Cash Register',
    type: 'cash',
    currency: 'UZS',
    balance: 5000000,
    is_active: true,
  };

  const mockBankAccount = {
    id: 'account-uuid-2',
    tenant_id: tenantId,
    name: 'Bank Account',
    type: 'bank',
    currency: 'UZS',
    balance: 50000000,
    is_active: true,
  };

  beforeEach(async () => {
    accountRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
    };
    transactionRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      createQueryBuilder: jest.fn(() => ({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue([]),
        getRawOne: jest.fn().mockResolvedValue({ income: '10000000', expense: '3000000' }),
      })),
    };
    categoryRepository = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FinanceService,
        { provide: getRepositoryToken(AccountEntity), useValue: accountRepository },
        { provide: getRepositoryToken(TransactionEntity), useValue: transactionRepository },
        { provide: getRepositoryToken(TransactionCategoryEntity), useValue: categoryRepository },
      ],
    }).compile();

    service = module.get<FinanceService>(FinanceService);
  });

  describe('createTransaction (income)', () => {
    it('should increase account balance for income', async () => {
      accountRepository.findOne.mockResolvedValue({ ...mockAccount });
      transactionRepository.create.mockReturnValue({
        type: 'income',
        amount: 1000000,
        account_id: mockAccount.id,
      });
      transactionRepository.save.mockResolvedValue({
        id: 'txn-1',
        type: 'income',
        amount: 1000000,
        balance_after: 6000000,
      });
      accountRepository.save.mockResolvedValue({});

      const result = await service.createTransaction(tenantId, {
        account_id: mockAccount.id,
        type: 'income',
        amount: 1000000,
        description: 'Sales income',
        transaction_date: '2024-01-15',
      });

      expect(result.balance_after).toBe(6000000);
      expect(accountRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ balance: 6000000 }),
      );
    });
  });

  describe('createTransaction (expense)', () => {
    it('should decrease account balance for expense', async () => {
      accountRepository.findOne.mockResolvedValue({ ...mockAccount });
      transactionRepository.create.mockReturnValue({
        type: 'expense',
        amount: 500000,
        account_id: mockAccount.id,
      });
      transactionRepository.save.mockResolvedValue({
        id: 'txn-2',
        type: 'expense',
        amount: 500000,
        balance_after: 4500000,
      });
      accountRepository.save.mockResolvedValue({});

      const result = await service.createTransaction(tenantId, {
        account_id: mockAccount.id,
        type: 'expense',
        amount: 500000,
        description: 'Office supplies',
        transaction_date: '2024-01-15',
      });

      expect(result.balance_after).toBe(4500000);
      expect(accountRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ balance: 4500000 }),
      );
    });
  });

  describe('transfer', () => {
    it('should decrease source and increase destination account', async () => {
      accountRepository.findOne
        .mockResolvedValueOnce({ ...mockAccount }) // source
        .mockResolvedValueOnce({ ...mockBankAccount }); // destination

      transactionRepository.create.mockReturnValue({});
      transactionRepository.save.mockResolvedValue({});
      accountRepository.save.mockResolvedValue({});

      await service.transfer(tenantId, {
        from_account_id: mockAccount.id,
        to_account_id: mockBankAccount.id,
        amount: 2000000,
        description: 'Transfer to bank',
      });

      // Source decreased
      expect(accountRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ id: mockAccount.id, balance: 3000000 }),
      );
      // Destination increased
      expect(accountRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ id: mockBankAccount.id, balance: 52000000 }),
      );
    });

    it('should throw error if insufficient balance', async () => {
      accountRepository.findOne.mockResolvedValue({ ...mockAccount, balance: 100 });

      await expect(
        service.transfer(tenantId, {
          from_account_id: mockAccount.id,
          to_account_id: mockBankAccount.id,
          amount: 2000000,
          description: 'Transfer',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('profitAndLoss', () => {
    it('should calculate correct profit and loss for period', async () => {
      const result = await service.profitAndLoss(tenantId, {
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      });

      expect(result.income).toBe(10000000);
      expect(result.expense).toBe(3000000);
      expect(result.profit).toBe(7000000);
    });
  });
});
