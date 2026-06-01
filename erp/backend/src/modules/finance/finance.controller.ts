import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AccountService } from './account.service';
import { TransactionService } from './transaction.service';
import { DebtService } from './debt.service';
import { ReportsService } from './reports.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { CreateDebtDto } from './dto/create-debt.dto';
import { RecordDebtPaymentDto } from './dto/record-debt-payment.dto';
import { FinancialReportFilterDto } from './dto/financial-report-filter.dto';
import { CurrentTenant } from '../../common/decorators/tenant.decorator';

@ApiTags('Finance')
@ApiBearerAuth()
@Controller('finance')
export class FinanceController {
  constructor(
    private readonly accountService: AccountService,
    private readonly transactionService: TransactionService,
    private readonly debtService: DebtService,
    private readonly reportsService: ReportsService,
  ) {}

  // Account endpoints
  @Post('accounts')
  @ApiOperation({ summary: 'Create a financial account' })
  async createAccount(
    @Body() dto: CreateAccountDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.accountService.create(dto);
  }

  @Get('accounts')
  @ApiOperation({ summary: 'Get all accounts' })
  async findAllAccounts(@CurrentTenant() tenantId: string) {
    return this.accountService.findAll(tenantId);
  }

  @Get('accounts/:id')
  @ApiOperation({ summary: 'Get account by ID' })
  async findAccountById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.accountService.findById(id, tenantId);
  }

  @Put('accounts/:id')
  @ApiOperation({ summary: 'Update account' })
  async updateAccount(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<CreateAccountDto>,
    @CurrentTenant() tenantId: string,
  ) {
    return this.accountService.update(id, tenantId, dto);
  }

  @Delete('accounts/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete account' })
  async deleteAccount(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.accountService.delete(id, tenantId);
  }

  // Transaction endpoints
  @Post('transactions')
  @ApiOperation({ summary: 'Create a transaction' })
  async createTransaction(
    @Body() dto: CreateTransactionDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.transactionService.create(dto);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get all transactions' })
  async findAllTransactions(
    @Query() filter: FinancialReportFilterDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.transactionService.findAll(tenantId, filter);
  }

  // Debt endpoints
  @Post('debts')
  @ApiOperation({ summary: 'Create a debt record' })
  async createDebt(
    @Body() dto: CreateDebtDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.debtService.create(dto);
  }

  @Get('debts')
  @ApiOperation({ summary: 'Get all debts' })
  async findAllDebts(@CurrentTenant() tenantId: string) {
    return this.debtService.findAll(tenantId);
  }

  @Post('debts/payment')
  @ApiOperation({ summary: 'Record a debt payment' })
  async recordDebtPayment(
    @Body() dto: RecordDebtPaymentDto,
    @CurrentTenant() tenantId: string,
  ) {
    dto.tenant_id = tenantId;
    return this.debtService.recordPayment(dto);
  }

  @Get('debts/overdue')
  @ApiOperation({ summary: 'Get overdue debts' })
  async getOverdueDebts(@CurrentTenant() tenantId: string) {
    return this.debtService.getOverdue(tenantId);
  }

  // Transfer
  @Post('transfer')
  @ApiOperation({ summary: 'Transfer between accounts' })
  async transferBetweenAccounts(
    @Body() body: { from_account_id: string; to_account_id: string; amount: number },
    @CurrentTenant() tenantId: string,
  ) {
    return this.accountService.transfer(
      tenantId,
      body.from_account_id,
      body.to_account_id,
      body.amount,
    );
  }

  // Reports
  @Get('dashboard')
  @ApiOperation({ summary: 'Get financial dashboard' })
  async getDashboard(@CurrentTenant() tenantId: string) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const cashFlow = await this.reportsService.cashFlow(tenantId, startOfMonth, now);
    const accounts = await this.accountService.findAll(tenantId);
    return { cashFlow, accounts };
  }

  @Get('cashflow')
  @ApiOperation({ summary: 'Get cash flow report' })
  async getCashFlow(
    @Query() filter: FinancialReportFilterDto,
    @CurrentTenant() tenantId: string,
  ) {
    const startDate = filter.start_date ? new Date(filter.start_date) : new Date(new Date().getFullYear(), 0, 1);
    const endDate = filter.end_date ? new Date(filter.end_date) : new Date();
    return this.reportsService.cashFlow(tenantId, startDate, endDate);
  }

  @Get('profit-loss')
  @ApiOperation({ summary: 'Get profit & loss report' })
  async getProfitLoss(
    @Query() filter: FinancialReportFilterDto,
    @CurrentTenant() tenantId: string,
  ) {
    const startDate = filter.start_date ? new Date(filter.start_date) : new Date(new Date().getFullYear(), 0, 1);
    const endDate = filter.end_date ? new Date(filter.end_date) : new Date();
    return this.reportsService.profitLoss(tenantId, startDate, endDate);
  }

  @Get('reports/:type')
  @ApiOperation({ summary: 'Get financial report by type' })
  async getReport(
    @Param('type') type: string,
    @Query() filter: FinancialReportFilterDto,
    @CurrentTenant() tenantId: string,
  ) {
    const startDate = filter.start_date ? new Date(filter.start_date) : new Date(new Date().getFullYear(), 0, 1);
    const endDate = filter.end_date ? new Date(filter.end_date) : new Date();

    switch (type) {
      case 'profit-loss':
        return this.reportsService.profitLoss(tenantId, startDate, endDate);
      case 'cash-flow':
        return this.reportsService.cashFlow(tenantId, startDate, endDate);
      case 'balance-sheet':
        return this.reportsService.balanceSheet(tenantId);
      case 'tax-summary':
        return this.reportsService.taxSummary(tenantId, startDate, endDate);
      default:
        return { error: 'Unknown report type' };
    }
  }
}
