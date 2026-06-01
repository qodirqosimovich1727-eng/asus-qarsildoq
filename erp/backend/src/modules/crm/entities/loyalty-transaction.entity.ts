import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

export enum LoyaltyTransactionType {
  EARN = 'earn',
  REDEEM = 'redeem',
  ADJUST = 'adjust',
  EXPIRE = 'expire',
}

@Entity('loyalty_transactions')
@Index(['tenant_id', 'customer_id'])
export class LoyaltyTransactionEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'customer_id' })
  customer_id: string;

  @Column({ type: 'enum', enum: LoyaltyTransactionType })
  type: LoyaltyTransactionType;

  @Column({ type: 'int' })
  points: number;

  @Column({ type: 'int' })
  balance_after: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  reference_type: string | null;

  @Column({ type: 'uuid', nullable: true })
  reference_id: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  description: string | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  expires_at: Date | null;
}
