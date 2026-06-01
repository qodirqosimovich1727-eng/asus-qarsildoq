export enum OrderStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  CONFIRMED = 'confirmed',
  PARTIALLY_RECEIVED = 'partially_received',
  RECEIVED = 'received',
  CANCELLED = 'cancelled',
}

export enum PaymentTerms {
  IMMEDIATE = 'immediate',
  NET_15 = 'net_15',
  NET_30 = 'net_30',
  NET_60 = 'net_60',
  NET_90 = 'net_90',
}

export interface Supplier {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  contact_person: string | null;
  email: string | null;
  phone: string | null;
  address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
  } | null;
  tax_id: string | null;
  payment_terms: PaymentTerms;
  lead_time_days: number;
  rating: number;
  total_orders: number;
  total_amount: number;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PurchaseOrder {
  id: string;
  tenant_id: string;
  order_number: string;
  supplier_id: string;
  warehouse_id: string;
  status: OrderStatus;
  payment_terms: PaymentTerms;
  subtotal: number;
  tax_amount: number;
  shipping_cost: number;
  total: number;
  notes: string | null;
  expected_delivery_date: string | null;
  actual_delivery_date: string | null;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PurchaseOrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity_ordered: number;
  quantity_received: number;
  unit_price: number;
  tax_rate: number;
  total: number;
  notes: string | null;
}

export interface SupplierPayment {
  id: string;
  tenant_id: string;
  supplier_id: string;
  order_id: string | null;
  amount: number;
  payment_method: string;
  reference_number: string | null;
  payment_date: string;
  notes: string | null;
  created_at: string;
}

export interface CreatePurchaseOrderDto {
  supplier_id: string;
  warehouse_id: string;
  payment_terms?: PaymentTerms;
  expected_delivery_date?: string;
  notes?: string;
  items: {
    product_id: string;
    quantity: number;
    unit_price: number;
    tax_rate?: number;
  }[];
}

export interface ReceiveItemsDto {
  order_id: string;
  items: {
    item_id: string;
    quantity_received: number;
    batch_number?: string;
    notes?: string;
  }[];
}
