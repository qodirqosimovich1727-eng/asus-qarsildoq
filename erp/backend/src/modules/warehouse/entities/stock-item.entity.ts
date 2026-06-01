import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { ProductEntity } from '../../products/entities/product.entity';
import { WarehouseEntity } from './warehouse.entity';

@Entity('stock_items')
@Unique(['tenant_id', 'product_id', 'warehouse_id', 'batch_number', 'serial_number'])
@Index(['tenant_id', 'product_id'])
@Index(['tenant_id', 'warehouse_id'])
export class StockItemEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'product_id' })
  product_id: string;

  @ManyToOne(() => ProductEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;

  @Column({ type: 'uuid', name: 'warehouse_id' })
  warehouse_id: string;

  @ManyToOne(() => WarehouseEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'warehouse_id' })
  warehouse: WarehouseEntity;

  @Column({ type: 'decimal', precision: 10, scale: 3, default: 0 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, default: 0 })
  reserved_quantity: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  batch_number: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  @Index({ unique: true, where: 'serial_number IS NOT NULL' })
  serial_number: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  cost_price: number;

  @Column({ type: 'date', nullable: true })
  expiry_date: Date | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  location: string | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  last_counted_at: Date | null;

  get available_quantity(): number {
    return Number(this.quantity) - Number(this.reserved_quantity);
  }
}
