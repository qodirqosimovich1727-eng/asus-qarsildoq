import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { AccountEntity } from './account.entity';
import { TransactionCategoryEntity } from './transaction-category.entity';

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
  TRANSFER = 'transfer',
}

export enum TransactionReferenceType {
  SALE = 'sale',
  PURCHASE = 'purchase',
  SALARY = 'salary',
  DEBT_PAYMENT = 'debt_payment',
  MANUAL = 'manual',
}

@Entity('finance_transactions')
@Index(['tenant_id', 'account_id'])
@Index(['tenant_id', 'date'])
@Index(['tenant_id', 'reference_type', 'reference_id'])
export class TransactionEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'account_id' })
  account_id: string;

  @ManyToOne(() => AccountEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'account_id' })
  account: AccountEntity;

  @Column({ type: 'enum', enum: TransactionType })
  type: TransactionType;

  @Column({ type: 'uuid', name: 'category_id', nullable: true })
  category_id: string | null;

  @ManyToOne(() => TransactionCategoryEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'category_id' })
  category: TransactionCategoryEntity | null;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: number;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency: string;

  @Column({ type: 'decimal', precision: 10, scale: 4, default: 1 })
  exchange_rate: number;

  @Column({ type: 'varchar', length: 200, nullable: true })
  counterparty_name: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'enum', enum: TransactionReferenceType, default: TransactionReferenceType.MANUAL })
  reference_type: TransactionReferenceType;

  @Column({ type: 'uuid', nullable: true })
  reference_id: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  payment_method: string | null;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'boolean', default: false })
  is_reconciled: boolean;

  @Column({ type: 'text', array: true, default: () => "ARRAY[]::text[]" })
  tags: string[];

  @Column({ type: 'text', array: true, default: () => "ARRAY[]::text[]" })
  attachments: string[];
}
