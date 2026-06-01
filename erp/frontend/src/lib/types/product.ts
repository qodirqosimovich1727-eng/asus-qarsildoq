export interface Product {
  id: string;
  tenantId: string;
  name: string;
  sku: string;
  barcode?: string;
  description?: string;
  categoryId?: string;
  category?: ProductCategory;
  unit: string;
  price: number;
  costPrice: number;
  taxRate: number;
  images: string[];
  attributes: Record<string, string>;
  isActive: boolean;
  minStock: number;
  maxStock: number;
  currentStock?: number;
  variants?: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductCategory {
  id: string;
  tenantId: string;
  name: string;
  parentId?: string;
  description?: string;
  image?: string;
  sortOrder: number;
  children?: ProductCategory[];
  productCount?: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  sku: string;
  barcode?: string;
  price: number;
  costPrice: number;
  attributes: Record<string, string>;
  isActive: boolean;
  stock?: number;
}

export interface CreateProductDto {
  name: string;
  sku: string;
  barcode?: string;
  description?: string;
  categoryId?: string;
  unit: string;
  price: number;
  costPrice: number;
  taxRate?: number;
  images?: string[];
  attributes?: Record<string, string>;
  minStock?: number;
  maxStock?: number;
  variants?: Omit<ProductVariant, 'id' | 'productId'>[];
}

export interface UpdateProductDto extends Partial<CreateProductDto> {}
