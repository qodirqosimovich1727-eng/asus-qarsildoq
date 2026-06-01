import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { ProductionOrderEntity } from './production-order.entity';

export enum StageStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  SKIPPED = 'skipped',
}

@Entity('production_stages')
@Index(['tenant_id', 'production_order_id'])
export class ProductionStageEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'production_order_id' })
  production_order_id: string;

  @ManyToOne(() => ProductionOrderEntity, (order) => order.stages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'production_order_id' })
  production_order: ProductionOrderEntity;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'int' })
  sequence_number: number;

  @Column({ type: 'enum', enum: StageStatus, default: StageStatus.PENDING })
  status: StageStatus;

  @Column({ type: 'int', nullable: true })
  planned_duration_minutes: number | null;

  @Column({ type: 'int', nullable: true })
  actual_duration_minutes: number | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  started_at: Date | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  completed_at: Date | null;

  @Column({ type: 'uuid', name: 'worker_id', nullable: true })
  worker_id: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'text', nullable: true })
  quality_notes: string | null;
}
