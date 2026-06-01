import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { ProductCategoryEntity } from './product-category.entity';
import { ProductVariantEntity } from './product-variant.entity';

export enum ProductUnit {
  PIECE = 'piece',
  KG = 'kg',
  LITER = 'liter',
  METER = 'meter',
  BOX = 'box',
  PACK = 'pack',
}

@Entity('products')
@Index(['tenant_id', 'sku'], { unique: true })
@Index(['tenant_id', 'barcode'], { unique: true, where: 'barcode IS NOT NULL' })
export class ProductEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  sku: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  barcode: string | null;

  @Column({ type: 'varchar', length: 300 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'uuid', name: 'category_id', nullable: true })
  category_id: string | null;

  @ManyToOne(() => ProductCategoryEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'category_id' })
  category: ProductCategoryEntity | null;

  @Column({ type: 'enum', enum: ProductUnit, default: ProductUnit.PIECE })
  unit: ProductUnit;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  cost_price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  selling_price: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  tax_rate: number;

  @Column({ type: 'int', default: 0 })
  min_stock_level: number;

  @Column({ type: 'int', default: 0 })
  max_stock_level: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, nullable: true })
  weight: number | null;

  @Column({ type: 'jsonb', nullable: true })
  dimensions: { length?: number; width?: number; height?: number } | null;

  @Column({ type: 'jsonb', nullable: true })
  attributes: Record<string, any> | null;

  @Column({ type: 'text', array: true, default: () => "ARRAY[]::text[]" })
  images: string[];

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'boolean', default: false })
  is_service: boolean;

  @Column({ type: 'uuid', name: 'supplier_id', nullable: true })
  supplier_id: string | null;

  @OneToMany(() => ProductVariantEntity, (variant) => variant.product)
  variants: ProductVariantEntity[];
}
