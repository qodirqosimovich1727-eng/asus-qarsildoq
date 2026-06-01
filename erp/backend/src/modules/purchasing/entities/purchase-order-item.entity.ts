import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { PurchaseOrderEntity } from './purchase-order.entity';

@Entity('purchase_order_items')
@Index(['tenant_id', 'order_id'])
export class PurchaseOrderItemEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'order_id' })
  order_id: string;

  @ManyToOne(() => PurchaseOrderEntity, (order) => order.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'order_id' })
  order: PurchaseOrderEntity;

  @Column({ type: 'uuid', name: 'product_id' })
  product_id: string;

  @Column({ type: 'decimal', precision: 10, scale: 3, default: 0 })
  quantity_ordered: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, default: 0 })
  quantity_received: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  unit_price: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  discount: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  tax_rate: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  total: number;

  @Column({ type: 'text', nullable: true })
  notes: string | null;
}
