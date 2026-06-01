import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

@Entity('supplier_payments')
@Index(['tenant_id', 'supplier_id'])
@Index(['tenant_id', 'order_id'])
export class SupplierPaymentEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'supplier_id' })
  supplier_id: string;

  @Column({ type: 'uuid', name: 'order_id', nullable: true })
  order_id: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ type: 'varchar', length: 50 })
  payment_method: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  reference_number: string | null;

  @Column({ type: 'date' })
  payment_date: Date;

  @Column({ type: 'text', nullable: true })
  notes: string | null;
}
