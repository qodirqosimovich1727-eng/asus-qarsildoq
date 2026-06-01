export interface Account {
  id: string;
  tenantId: string;
  name: string;
  type: 'cash' | 'bank' | 'card' | 'digital_wallet';
  currency: string;
  balance: number;
  isActive: boolean;
  description?: string;
  accountNumber?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  tenantId: string;
  accountId: string;
  accountName: string;
  type: 'income' | 'expense' | 'transfer';
  category: string;
  amount: number;
  description?: string;
  referenceId?: string;
  referenceType?: string;
  date: string;
  createdBy: string;
  createdAt: string;
}

export interface Debt {
  id: string;
  tenantId: string;
  type: 'receivable' | 'payable';
  entityId: string;
  entityName: string;
  entityType: 'customer' | 'supplier';
  amount: number;
  paidAmount: number;
  remainingAmount: number;
  dueDate: string;
  status: 'pending' | 'partial' | 'paid' | 'overdue';
  description?: string;
  createdAt: string;
}

export interface FinancialReport {
  id: string;
  type: 'profit_loss' | 'cash_flow' | 'balance_sheet';
  startDate: string;
  endDate: string;
  data: Record<string, number>;
  generatedAt: string;
}

export interface CashFlowData {
  date: string;
  income: number;
  expense: number;
  net: number;
}

export interface CreateTransactionDto {
  accountId: string;
  type: 'income' | 'expense' | 'transfer';
  category: string;
  amount: number;
  description?: string;
  date: string;
  toAccountId?: string;
}
