export enum WarehouseType {
  MAIN = 'main',
  RETAIL = 'retail',
  TRANSIT = 'transit',
  PRODUCTION = 'production',
}

export enum MovementType {
  RECEIPT = 'receipt',
  SHIPMENT = 'shipment',
  TRANSFER = 'transfer',
  ADJUSTMENT = 'adjustment',
  WRITE_OFF = 'write_off',
  RETURN = 'return',
}

export enum MovementStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
}

export enum MovementReferenceType {
  PURCHASE_ORDER = 'purchase_order',
  SALE = 'sale',
  TRANSFER = 'transfer',
  MANUAL = 'manual',
  PRODUCTION = 'production',
}

export interface Warehouse {
  id: string;
  tenant_id: string;
  name: string;
  code: string;
  address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
  } | null;
  type: WarehouseType;
  phone: string | null;
  manager_id: string | null;
  is_active: boolean;
  is_default: boolean;
  capacity: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface StockItem {
  id: string;
  tenant_id: string;
  product_id: string;
  warehouse_id: string;
  quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  batch_number: string | null;
  expiry_date: string | null;
  unit_cost: number;
  last_counted_at: string | null;
}

export interface InventoryMovement {
  id: string;
  tenant_id: string;
  type: MovementType;
  product_id: string;
  from_warehouse_id: string | null;
  to_warehouse_id: string | null;
  quantity: number;
  unit_cost: number;
  total_cost: number;
  reference_type: MovementReferenceType;
  reference_id: string | null;
  batch_number: string | null;
  serial_number: string | null;
  reason: string | null;
  notes: string | null;
  performed_by: string;
  confirmed_by: string | null;
  status: MovementStatus;
  created_at: string;
}

export interface StockReservation {
  id: string;
  tenant_id: string;
  product_id: string;
  warehouse_id: string;
  quantity: number;
  reference_type: string;
  reference_id: string;
  reserved_by: string;
  expires_at: string | null;
  released_at: string | null;
  status: 'active' | 'released' | 'expired';
}

export interface CreateMovementDto {
  type: MovementType;
  product_id: string;
  from_warehouse_id?: string;
  to_warehouse_id?: string;
  quantity: number;
  unit_cost?: number;
  reference_type?: MovementReferenceType;
  reference_id?: string;
  batch_number?: string;
  serial_number?: string;
  reason?: string;
  notes?: string;
}

export interface TransferStockDto {
  product_id: string;
  from_warehouse_id: string;
  to_warehouse_id: string;
  quantity: number;
  batch_number?: string;
  notes?: string;
}
