import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { BomEntity } from './bom.entity';

@Entity('bom_components')
@Index(['tenant_id', 'bom_id'])
export class BomComponentEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'bom_id' })
  bom_id: string;

  @ManyToOne(() => BomEntity, (bom) => bom.components, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bom_id' })
  bom: BomEntity;

  @Column({ type: 'uuid', name: 'product_id' })
  product_id: string;

  @Column({ type: 'decimal', precision: 10, scale: 3 })
  quantity: number;

  @Column({ type: 'varchar', length: 20, default: 'piece' })
  unit: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  waste_percentage: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  cost_per_unit: number;

  @Column({ type: 'text', nullable: true })
  notes: string | null;
}
