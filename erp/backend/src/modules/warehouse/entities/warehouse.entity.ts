import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

export enum WarehouseType {
  MAIN = 'main',
  RETAIL = 'retail',
  TRANSIT = 'transit',
  PRODUCTION = 'production',
}

@Entity('warehouses')
@Index(['tenant_id', 'code'], { unique: true })
export class WarehouseEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 50 })
  code: string;

  @Column({ type: 'jsonb', nullable: true })
  address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
  } | null;

  @Column({ type: 'enum', enum: WarehouseType, default: WarehouseType.MAIN })
  type: WarehouseType;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @Column({ type: 'uuid', name: 'manager_id', nullable: true })
  manager_id: string | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'boolean', default: false })
  is_default: boolean;

  @Column({ type: 'int', nullable: true })
  capacity: number | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;
}
