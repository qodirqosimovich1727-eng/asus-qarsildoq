import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { BomEntity } from './bom.entity';
import { ProductionStageEntity } from './production-stage.entity';

export enum ProductionOrderStatus {
  PLANNED = 'planned',
  MATERIALS_RESERVED = 'materials_reserved',
  IN_PROGRESS = 'in_progress',
  QUALITY_CHECK = 'quality_check',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum ProductionPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

@Entity('production_orders')
@Index(['tenant_id', 'order_number'], { unique: true })
@Index(['tenant_id', 'status'])
export class ProductionOrderEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 50 })
  order_number: string;

  @Column({ type: 'uuid', name: 'bom_id' })
  bom_id: string;

  @ManyToOne(() => BomEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bom_id' })
  bom: BomEntity;

  @Column({ type: 'uuid', name: 'product_id' })
  product_id: string;

  @Column({ type: 'decimal', precision: 10, scale: 3, default: 1 })
  quantity_planned: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, default: 0 })
  quantity_produced: number;

  @Column({ type: 'enum', enum: ProductionOrderStatus, default: ProductionOrderStatus.PLANNED })
  status: ProductionOrderStatus;

  @Column({ type: 'enum', enum: ProductionPriority, default: ProductionPriority.MEDIUM })
  priority: ProductionPriority;

  @Column({ type: 'date', nullable: true })
  planned_start_date: Date | null;

  @Column({ type: 'date', nullable: true })
  planned_end_date: Date | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  actual_start_date: Date | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  actual_end_date: Date | null;

  @Column({ type: 'uuid', name: 'warehouse_id', nullable: true })
  warehouse_id: string | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  estimated_cost: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  actual_cost: number;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'uuid', name: 'assigned_to', nullable: true })
  assigned_to: string | null;

  @OneToMany(() => ProductionStageEntity, (stage) => stage.production_order)
  stages: ProductionStageEntity[];
}
