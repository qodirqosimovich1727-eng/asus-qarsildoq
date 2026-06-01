import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

export enum AccountType {
  CASH = 'cash',
  BANK = 'bank',
  CARD = 'card',
  MOBILE_MONEY = 'mobile_money',
  OTHER = 'other',
}

@Entity('finance_accounts')
@Index(['tenant_id', 'name'])
export class AccountEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'enum', enum: AccountType, default: AccountType.CASH })
  type: AccountType;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  balance: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  initial_balance: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  account_number: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  bank_name: string | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'boolean', default: false })
  is_default: boolean;

  @Column({ type: 'text', nullable: true })
  description: string | null;
}
