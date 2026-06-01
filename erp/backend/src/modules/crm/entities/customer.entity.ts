import {
  Entity,
  Column,
  OneToMany,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { CustomerInteractionEntity } from './customer-interaction.entity';

export enum CustomerSegment {
  REGULAR = 'regular',
  VIP = 'vip',
  WHOLESALE = 'wholesale',
  NEW = 'new',
}

export enum CustomerSource {
  WALK_IN = 'walk_in',
  ONLINE = 'online',
  REFERRAL = 'referral',
  ADVERTISING = 'advertising',
}

@Entity('customers')
@Index(['tenant_id', 'code'], { unique: true })
@Index(['tenant_id', 'email'])
@Index(['tenant_id', 'phone'])
export class CustomerEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 50 })
  code: string;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  secondary_phone: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  company_name: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  tax_id: string | null;

  @Column({ type: 'jsonb', nullable: true })
  address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
  } | null;

  @Column({ type: 'jsonb', nullable: true })
  shipping_address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
  } | null;

  @Column({ type: 'enum', enum: CustomerSegment, default: CustomerSegment.REGULAR })
  segment: CustomerSegment;

  @Column({ type: 'enum', enum: CustomerSource, default: CustomerSource.WALK_IN })
  source: CustomerSource;

  @Column({ type: 'int', default: 0 })
  loyalty_points: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  total_purchases: number;

  @Column({ type: 'int', default: 0 })
  total_orders: number;

  @Column({ type: 'timestamp with time zone', nullable: true })
  last_purchase_date: Date | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  average_order_value: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  credit_limit: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  outstanding_balance: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  discount_percentage: number;

  @Column({ type: 'text', array: true, default: () => "ARRAY[]::text[]" })
  tags: string[];

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @OneToMany(() => CustomerInteractionEntity, (interaction) => interaction.customer)
  interactions: CustomerInteractionEntity[];
}
