import {
  Entity,
  Column,
  OneToMany,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { DebtPaymentEntity } from './debt-payment.entity';

export enum DebtType {
  RECEIVABLE = 'receivable',
  PAYABLE = 'payable',
}

export enum DebtCounterpartyType {
  CUSTOMER = 'customer',
  SUPPLIER = 'supplier',
  EMPLOYEE = 'employee',
  OTHER = 'other',
}

export enum DebtStatus {
  ACTIVE = 'active',
  OVERDUE = 'overdue',
  PAID = 'paid',
  WRITTEN_OFF = 'written_off',
}

@Entity('debts')
@Index(['tenant_id', 'type', 'status'])
@Index(['tenant_id', 'counterparty_id'])
export class DebtEntity extends BaseEntity {
  @Column({ type: 'enum', enum: DebtType })
  type: DebtType;

  @Column({ type: 'enum', enum: DebtCounterpartyType })
  counterparty_type: DebtCounterpartyType;

  @Column({ type: 'uuid', nullable: true })
  counterparty_id: string | null;

  @Column({ type: 'varchar', length: 200 })
  counterparty_name: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  original_amount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  remaining_amount: number;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency: string;

  @Column({ type: 'date', nullable: true })
  due_date: Date | null;

  @Column({ type: 'enum', enum: DebtStatus, default: DebtStatus.ACTIVE })
  status: DebtStatus;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  reference_type: string | null;

  @Column({ type: 'uuid', nullable: true })
  reference_id: string | null;

  @OneToMany(() => DebtPaymentEntity, (payment) => payment.debt)
  payments: DebtPaymentEntity[];
}
