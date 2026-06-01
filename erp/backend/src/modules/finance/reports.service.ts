import { Injectable } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { AccountService } from './account.service';
import { DebtService } from './debt.service';

@Injectable()
export class ReportsService {
  constructor(
    private readonly transactionService: TransactionService,
    private readonly accountService: AccountService,
    private readonly debtService: DebtService,
  ) {}

  async profitLoss(tenantId: string, startDate: Date, endDate: Date) {
    return this.transactionService.profitAndLoss(tenantId, startDate, endDate);
  }

  async cashFlow(tenantId: string, startDate: Date, endDate: Date) {
    return this.transactionService.getCashFlow(tenantId, startDate, endDate);
  }

  async balanceSheet(tenantId: string): Promise<{
    total_assets: number;
    total_liabilities: number;
    net_worth: number;
    accounts: Array<{ name: string; type: string; balance: number }>;
  }> {
    const accounts = await this.accountService.findAll(tenantId);

    const totalAssets = accounts.reduce((sum, a) => sum + Number(a.balance), 0);

    const debts = await this.debtService.findAll(tenantId, undefined);
    const totalLiabilities = debts
      .filter((d) => d.type === 'payable')
      .reduce((sum, d) => sum + Number(d.remaining_amount), 0);

    return {
      total_assets: totalAssets,
      total_liabilities: totalLiabilities,
      net_worth: totalAssets - totalLiabilities,
      accounts: accounts.map((a) => ({
        name: a.name,
        type: a.type,
        balance: Number(a.balance),
      })),
    };
  }

  async taxSummary(
    tenantId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<{
    total_income: number;
    total_deductible_expenses: number;
    taxable_income: number;
  }> {
    const pnl = await this.transactionService.profitAndLoss(tenantId, startDate, endDate);
    return {
      total_income: pnl.total_income,
      total_deductible_expenses: pnl.total_expense,
      taxable_income: pnl.net_profit,
    };
  }
}
