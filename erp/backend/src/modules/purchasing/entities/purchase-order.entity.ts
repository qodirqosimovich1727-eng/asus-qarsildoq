import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { SupplierEntity } from './supplier.entity';
import { PurchaseOrderItemEntity } from './purchase-order-item.entity';

export enum PurchaseOrderStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  CONFIRMED = 'confirmed',
  PARTIALLY_RECEIVED = 'partially_received',
  RECEIVED = 'received',
  CANCELLED = 'cancelled',
}

export enum PurchasePaymentStatus {
  UNPAID = 'unpaid',
  PARTIAL = 'partial',
  PAID = 'paid',
}

@Entity('purchase_orders')
@Index(['tenant_id', 'order_number'], { unique: true })
@Index(['tenant_id', 'supplier_id'])
@Index(['tenant_id', 'status'])
export class PurchaseOrderEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 50 })
  order_number: string;

  @Column({ type: 'uuid', name: 'supplier_id' })
  supplier_id: string;

  @ManyToOne(() => SupplierEntity, (supplier) => supplier.purchase_orders, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'supplier_id' })
  supplier: SupplierEntity;

  @Column({ type: 'uuid', name: 'warehouse_id' })
  warehouse_id: string;

  @Column({ type: 'enum', enum: PurchaseOrderStatus, default: PurchaseOrderStatus.DRAFT })
  status: PurchaseOrderStatus;

  @Column({ type: 'int', default: 0 })
  items_count: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  tax_amount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  shipping_cost: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  discount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  total: number;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency: string;

  @Column({ type: 'decimal', precision: 10, scale: 4, default: 1 })
  exchange_rate: number;

  @Column({ type: 'date', nullable: true })
  expected_delivery_date: Date | null;

  @Column({ type: 'date', nullable: true })
  actual_delivery_date: Date | null;

  @Column({ type: 'enum', enum: PurchasePaymentStatus, default: PurchasePaymentStatus.UNPAID })
  payment_status: PurchasePaymentStatus;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  paid_amount: number;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'uuid', name: 'approved_by', nullable: true })
  approved_by: string | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  approved_at: Date | null;

  @OneToMany(() => PurchaseOrderItemEntity, (item) => item.order)
  items: PurchaseOrderItemEntity[];
}
