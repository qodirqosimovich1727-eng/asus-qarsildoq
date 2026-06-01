export interface Warehouse {
  id: string;
  tenantId: string;
  name: string;
  address?: string;
  type: 'main' | 'branch' | 'transit';
  isDefault: boolean;
  managerId?: string;
  managerName?: string;
  isActive: boolean;
  totalProducts?: number;
  totalStock?: number;
  createdAt: string;
}

export interface StockItem {
  id: string;
  tenantId: string;
  productId: string;
  productName: string;
  productSku: string;
  warehouseId: string;
  warehouseName: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  batchNumber?: string;
  serialNumber?: string;
  expiryDate?: string;
  lastMovementAt?: string;
}

export interface InventoryMovement {
  id: string;
  tenantId: string;
  type: 'in' | 'out' | 'transfer' | 'adjustment';
  productId: string;
  productName: string;
  productSku: string;
  fromWarehouseId?: string;
  fromWarehouseName?: string;
  toWarehouseId?: string;
  toWarehouseName?: string;
  quantity: number;
  reason?: string;
  referenceId?: string;
  referenceType?: string;
  createdBy: string;
  createdAt: string;
}

export interface StockFilter {
  warehouseId?: string;
  categoryId?: string;
  lowStock?: boolean;
  search?: string;
}

export interface CreateWarehouseDto {
  name: string;
  address?: string;
  type: 'main' | 'branch' | 'transit';
  isDefault?: boolean;
  managerId?: string;
}
