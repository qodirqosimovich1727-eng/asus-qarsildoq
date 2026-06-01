import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

export enum LeadStage {
  NEW = 'new',
  CONTACTED = 'contacted',
  QUALIFIED = 'qualified',
  PROPOSAL = 'proposal',
  NEGOTIATION = 'negotiation',
  WON = 'won',
  LOST = 'lost',
}

@Entity('leads')
@Index(['tenant_id', 'stage'])
@Index(['tenant_id', 'assigned_to'])
export class LeadEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  company: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  source: string | null;

  @Column({ type: 'enum', enum: LeadStage, default: LeadStage.NEW })
  stage: LeadStage;

  @Column({ type: 'uuid', name: 'assigned_to', nullable: true })
  assigned_to: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  expected_value: number;

  @Column({ type: 'int', default: 50 })
  probability: number;

  @Column({ type: 'date', nullable: true })
  expected_close_date: Date | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  lost_reason: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'text', array: true, default: () => "ARRAY[]::text[]" })
  tags: string[];
}
