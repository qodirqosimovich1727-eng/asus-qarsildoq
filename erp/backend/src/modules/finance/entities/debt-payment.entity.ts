import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { DebtEntity } from './debt.entity';

@Entity('debt_payments')
@Index(['tenant_id', 'debt_id'])
export class DebtPaymentEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'debt_id' })
  debt_id: string;

  @ManyToOne(() => DebtEntity, (debt) => debt.payments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'debt_id' })
  debt: DebtEntity;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ type: 'varchar', length: 50 })
  payment_method: string;

  @Column({ type: 'uuid', name: 'account_id', nullable: true })
  account_id: string | null;

  @Column({ type: 'date' })
  payment_date: Date;

  @Column({ type: 'text', nullable: true })
  notes: string | null;
}
