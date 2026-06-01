import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { ProductEntity } from './product.entity';

@Entity('product_variants')
@Index(['tenant_id', 'sku'], { unique: true })
export class ProductVariantEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'product_id' })
  product_id: string;

  @ManyToOne(() => ProductEntity, (product) => product.variants, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;

  @Column({ type: 'varchar', length: 100 })
  sku: string;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'jsonb', nullable: true })
  options: Record<string, string> | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price_adjustment: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, default: 0 })
  stock_quantity: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  barcode: string | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;
}
