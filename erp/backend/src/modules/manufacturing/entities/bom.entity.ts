import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { BomComponentEntity } from './bom-component.entity';

@Entity('boms')
@Index(['tenant_id', 'product_id'])
export class BomEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'product_id' })
  product_id: string;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 50, default: '1.0' })
  version: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  labor_cost: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  overhead_cost: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  total_cost: number;

  @Column({ type: 'text', nullable: true })
  instructions: string | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @OneToMany(() => BomComponentEntity, (component) => component.bom)
  components: BomComponentEntity[];
}
