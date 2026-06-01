import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { PosSessionEntity } from './pos-session.entity';
import { SaleItemEntity } from './sale-item.entity';

export enum PaymentMethod {
  CASH = 'cash',
  CARD = 'card',
  TRANSFER = 'transfer',
  QR = 'qr',
  MIXED = 'mixed',
}

export enum DiscountType {
  PERCENTAGE = 'percentage',
  FIXED = 'fixed',
}

export enum SaleStatus {
  COMPLETED = 'completed',
  RETURNED = 'returned',
  PARTIALLY_RETURNED = 'partially_returned',
  VOIDED = 'voided',
}

@Entity('sales')
@Index(['tenant_id', 'receipt_number'], { unique: true })
@Index(['tenant_id', 'completed_at'])
@Index(['tenant_id', 'customer_id'])
export class SaleEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 50 })
  receipt_number: string;

  @Column({ type: 'uuid', name: 'session_id', nullable: true })
  session_id: string | null;

  @ManyToOne(() => PosSessionEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'session_id' })
  session: PosSessionEntity | null;

  @Column({ type: 'uuid', name: 'terminal_id', nullable: true })
  terminal_id: string | null;

  @Column({ type: 'uuid', name: 'cashier_id' })
  cashier_id: string;

  @Column({ type: 'uuid', name: 'customer_id', nullable: true })
  customer_id: string | null;

  @Column({ type: 'int', default: 0 })
  items_count: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  discount_amount: number;

  @Column({ type: 'enum', enum: DiscountType, nullable: true })
  discount_type: DiscountType | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  tax_amount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  total: number;

  @Column({ type: 'enum', enum: PaymentMethod, default: PaymentMethod.CASH })
  payment_method: PaymentMethod;

  @Column({ type: 'jsonb', nullable: true })
  payment_details: Record<string, any> | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  cash_received: number | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  change_given: number | null;

  @Column({ type: 'enum', enum: SaleStatus, default: SaleStatus.COMPLETED })
  status: SaleStatus;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'timestamp with time zone' })
  completed_at: Date;

  @OneToMany(() => SaleItemEntity, (item) => item.sale)
  items: SaleItemEntity[];
}
