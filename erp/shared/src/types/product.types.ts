import { PaginationParams } from './common.types';

export enum ProductUnit {
  PIECE = 'piece',
  KG = 'kg',
  LITER = 'liter',
  METER = 'meter',
  BOX = 'box',
  PACK = 'pack',
}

export interface Product {
  id: string;
  tenant_id: string;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  category_id: string | null;
  unit: ProductUnit;
  cost_price: number;
  selling_price: number;
  tax_rate: number;
  min_stock_level: number;
  max_stock_level: number;
  weight: number | null;
  dimensions: { length?: number; width?: number; height?: number } | null;
  attributes: Record<string, any> | null;
  images: string[];
  is_active: boolean;
  is_service: boolean;
  supplier_id: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  created_by: string | null;
  updated_by: string | null;
}

export interface ProductCategory {
  id: string;
  tenant_id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  tenant_id: string;
  product_id: string;
  sku: string;
  name: string;
  options: Record<string, string> | null;
  price_adjustment: number;
  stock_quantity: number;
  barcode: string | null;
  is_active: boolean;
}

export interface CreateProductDto {
  sku: string;
  barcode?: string;
  name: string;
  description?: string;
  category_id?: string;
  unit?: ProductUnit;
  cost_price: number;
  selling_price: number;
  tax_rate?: number;
  min_stock_level?: number;
  max_stock_level?: number;
  weight?: number;
  dimensions?: { length?: number; width?: number; height?: number };
  attributes?: Record<string, any>;
  images?: string[];
  is_active?: boolean;
  is_service?: boolean;
  supplier_id?: string;
}

export interface UpdateProductDto {
  sku?: string;
  barcode?: string | null;
  name?: string;
  description?: string | null;
  category_id?: string | null;
  unit?: ProductUnit;
  cost_price?: number;
  selling_price?: number;
  tax_rate?: number;
  min_stock_level?: number;
  max_stock_level?: number;
  weight?: number | null;
  dimensions?: { length?: number; width?: number; height?: number } | null;
  attributes?: Record<string, any> | null;
  images?: string[];
  is_active?: boolean;
  is_service?: boolean;
  supplier_id?: string | null;
}

export interface ProductFilter extends PaginationParams {
  search?: string;
  category_id?: string;
  is_active?: boolean;
  min_price?: number;
  max_price?: number;
  unit?: ProductUnit;
  supplier_id?: string;
}
