export interface PosSession {
  id: string;
  tenantId: string;
  terminalId: string;
  cashierId: string;
  cashierName: string;
  openedAt: string;
  closedAt?: string;
  openingBalance: number;
  closingBalance?: number;
  expectedBalance?: number;
  totalSales: number;
  totalReturns: number;
  totalTransactions: number;
  status: 'open' | 'closed';
  notes?: string;
}

export interface Sale {
  id: string;
  tenantId: string;
  receiptNumber: string;
  sessionId: string;
  cashierId: string;
  cashierName: string;
  customerId?: string;
  customerName?: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  discountType: 'percentage' | 'fixed';
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'qr' | 'mixed';
  amountReceived: number;
  change: number;
  status: 'completed' | 'returned' | 'partially_returned';
  createdAt: string;
}

export interface SaleItem {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  variantId?: string;
  variantName?: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  tax: number;
  total: number;
}

export interface CreateSaleDto {
  sessionId: string;
  customerId?: string;
  items: {
    productId: string;
    variantId?: string;
    quantity: number;
    unitPrice: number;
    discount?: number;
  }[];
  discount?: number;
  discountType?: 'percentage' | 'fixed';
  paymentMethod: 'cash' | 'card' | 'qr' | 'mixed';
  amountReceived: number;
  notes?: string;
}

export interface SaleReturn {
  id: string;
  saleId: string;
  receiptNumber: string;
  items: SaleItem[];
  total: number;
  reason: string;
  status: 'pending' | 'approved' | 'completed';
  createdAt: string;
}

export interface CartItem {
  productId: string;
  variantId?: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  discount: number;
  tax: number;
}
