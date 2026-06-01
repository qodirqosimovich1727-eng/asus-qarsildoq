export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  TRANSFER = 'transfer',
  QR = 'qr',
  MIXED = 'mixed',
}

export enum SaleStatus {
  COMPLETED = 'completed',
  RETURNED = 'returned',
  PARTIALLY_RETURNED = 'partially_returned',
  VOIDED = 'voided',
}

export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}

export enum SessionStatus {
  OPEN = 'open',
  CLOSED = 'closed',
  SUSPENDED = 'suspended',
}

export interface PosTerminal {
  id: string;
  tenant_id: string;
  name: string;
  code: string;
  warehouse_id: string;
  is_active: boolean;
  last_activity_at: string | null;
  settings: Record<string, any>;
}

export interface PosSession {
  id: string;
  tenant_id: string;
  terminal_id: string;
  cashier_id: string;
  status: SessionStatus;
  opening_balance: number;
  closing_balance: number | null;
  cash_sales: number;
  card_sales: number;
  total_sales: number;
  total_returns: number;
  transactions_count: number;
  opened_at: string;
  closed_at: string | null;
  notes: string | null;
}

export interface Sale {
  id: string;
  tenant_id: string;
  receipt_number: string;
  session_id: string | null;
  terminal_id: string | null;
  cashier_id: string;
  customer_id: string | null;
  items_count: number;
  subtotal: number;
  discount_amount: number;
  discount_type: DiscountType | null;
  tax_amount: number;
  total: number;
  payment_method: PaymentMethod;
  payment_details: Record<string, any> | null;
  cash_received: number | null;
  change_given: number | null;
  status: SaleStatus;
  notes: string | null;
  completed_at: string;
  created_at: string;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  product_name: string;
  sku: string;
  quantity: number;
  unit_price: number;
  discount_amount: number;
  tax_amount: number;
  total: number;
}

export interface SaleReturn {
  id: string;
  tenant_id: string;
  sale_id: string;
  return_number: string;
  reason: string;
  total_amount: number;
  refund_method: PaymentMethod;
  status: 'pending' | 'approved' | 'completed' | 'rejected';
  processed_by: string;
  created_at: string;
}

export interface CreateSaleDto {
  session_id?: string;
  terminal_id?: string;
  customer_id?: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
  }[];
  payment_method: PaymentMethod;
  discount_type?: DiscountType;
  discount_amount?: number;
  cash_received?: number;
  notes?: string;
}

export interface OpenSessionDto {
  terminal_id: string;
  opening_balance: number;
  notes?: string;
}

export interface CloseSessionDto {
  closing_balance: number;
  notes?: string;
}
