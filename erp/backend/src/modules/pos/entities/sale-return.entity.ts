import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

export enum ReturnStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}

@Entity('sale_returns')
@Index(['tenant_id', 'return_number'], { unique: true })
@Index(['tenant_id', 'sale_id'])
export class SaleReturnEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'sale_id' })
  sale_id: string;

  @Column({ type: 'varchar', length: 50 })
  return_number: string;

  @Column({ type: 'uuid', name: 'cashier_id' })
  cashier_id: string;

  @Column({ type: 'uuid', name: 'customer_id', nullable: true })
  customer_id: string | null;

  @Column({ type: 'jsonb' })
  items: Array<{
    product_id: string;
    product_name: string;
    quantity: number;
    unit_price: number;
    total: number;
    reason?: string;
  }>;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  total: number;

  @Column({ type: 'varchar', length: 500 })
  reason: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  refund_method: string | null;

  @Column({ type: 'enum', enum: ReturnStatus, default: ReturnStatus.PENDING })
  status: ReturnStatus;

  @Column({ type: 'uuid', name: 'approved_by', nullable: true })
  approved_by: string | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  returned_at: Date | null;
}
