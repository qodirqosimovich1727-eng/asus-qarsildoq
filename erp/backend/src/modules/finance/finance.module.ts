import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountEntity } from './entities/account.entity';
import { TransactionEntity } from './entities/transaction.entity';
import { TransactionCategoryEntity } from './entities/transaction-category.entity';
import { DebtEntity } from './entities/debt.entity';
import { DebtPaymentEntity } from './entities/debt-payment.entity';
import { AccountService } from './account.service';
import { TransactionService } from './transaction.service';
import { DebtService } from './debt.service';
import { ReportsService } from './reports.service';
import { FinanceController } from './finance.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AccountEntity,
      TransactionEntity,
      TransactionCategoryEntity,
      DebtEntity,
      DebtPaymentEntity,
    ]),
  ],
  controllers: [FinanceController],
  providers: [AccountService, TransactionService, DebtService, ReportsService],
  exports: [AccountService, TransactionService, DebtService, ReportsService],
})
export class FinanceModule {}
