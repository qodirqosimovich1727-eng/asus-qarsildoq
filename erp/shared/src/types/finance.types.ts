export enum AccountType {
  CASH = 'cash',
  BANK = 'bank',
  CARD = 'card',
  MOBILE_MONEY = 'mobile_money',
  OTHER = 'other',
}

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
  TRANSFER = 'transfer',
}

export enum DebtType {
  RECEIVABLE = 'receivable',
  PAYABLE = 'payable',
}

export enum DebtStatus {
  PENDING = 'pending',
  PARTIALLY_PAID = 'partially_paid',
  PAID = 'paid',
  OVERDUE = 'overdue',
  WRITTEN_OFF = 'written_off',
}

export interface Account {
  id: string;
  tenant_id: string;
  name: string;
  type: AccountType;
  currency: string;
  balance: number;
  initial_balance: number;
  account_number: string | null;
  bank_name: string | null;
  is_active: boolean;
  is_default: boolean;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  tenant_id: string;
  account_id: string;
  category_id: string | null;
  type: TransactionType;
  amount: number;
  balance_after: number;
  description: string | null;
  reference_type: string | null;
  reference_id: string | null;
  counterparty_name: string | null;
  transaction_date: string;
  notes: string | null;
  tags: string[];
  created_at: string;
}

export interface TransactionCategory {
  id: string;
  tenant_id: string;
  name: string;
  type: TransactionType;
  parent_id: string | null;
  icon: string | null;
  color: string | null;
  is_system: boolean;
  is_active: boolean;
}

export interface Debt {
  id: string;
  tenant_id: string;
  type: DebtType;
  counterparty_id: string;
  counterparty_type: 'customer' | 'supplier';
  counterparty_name: string;
  amount: number;
  paid_amount: number;
  remaining_amount: number;
  currency: string;
  status: DebtStatus;
  due_date: string | null;
  description: string | null;
  reference_type: string | null;
  reference_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface DebtPayment {
  id: string;
  tenant_id: string;
  debt_id: string;
  amount: number;
  payment_method: string;
  account_id: string;
  payment_date: string;
  notes: string | null;
  created_at: string;
}

export interface CreateTransactionDto {
  account_id: string;
  category_id?: string;
  type: TransactionType;
  amount: number;
  description?: string;
  reference_type?: string;
  reference_id?: string;
  counterparty_name?: string;
  transaction_date?: string;
  notes?: string;
  tags?: string[];
}

export interface CreateDebtDto {
  type: DebtType;
  counterparty_id: string;
  counterparty_type: 'customer' | 'supplier';
  counterparty_name: string;
  amount: number;
  currency?: string;
  due_date?: string;
  description?: string;
  reference_type?: string;
  reference_id?: string;
}

export interface FinancialReportFilter {
  startDate: string;
  endDate: string;
  account_ids?: string[];
  category_ids?: string[];
  type?: TransactionType;
  groupBy?: 'day' | 'week' | 'month' | 'category';
}
