import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { CustomerEntity } from './customer.entity';

export enum InteractionType {
  CALL = 'call',
  EMAIL = 'email',
  MEETING = 'meeting',
  NOTE = 'note',
  COMPLAINT = 'complaint',
  VISIT = 'visit',
}

@Entity('customer_interactions')
@Index(['tenant_id', 'customer_id'])
export class CustomerInteractionEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'customer_id' })
  customer_id: string;

  @ManyToOne(() => CustomerEntity, (customer) => customer.interactions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: CustomerEntity;

  @Column({ type: 'enum', enum: InteractionType })
  type: InteractionType;

  @Column({ type: 'varchar', length: 300 })
  subject: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  outcome: string | null;

  @Column({ type: 'uuid', name: 'performed_by' })
  performed_by: string;

  @Column({ type: 'timestamp with time zone', nullable: true })
  scheduled_at: Date | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  completed_at: Date | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  next_follow_up: Date | null;
}
