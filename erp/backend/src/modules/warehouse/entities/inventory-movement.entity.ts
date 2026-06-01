import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

export enum MovementType {
  RECEIPT = 'receipt',
  SHIPMENT = 'shipment',
  TRANSFER = 'transfer',
  ADJUSTMENT = 'adjustment',
  WRITE_OFF = 'write_off',
  RETURN = 'return',
}

export enum MovementReferenceType {
  PURCHASE_ORDER = 'purchase_order',
  SALE = 'sale',
  TRANSFER = 'transfer',
  MANUAL = 'manual',
  PRODUCTION = 'production',
}

export enum MovementStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
}

@Entity('inventory_movements')
@Index(['tenant_id', 'product_id'])
@Index(['tenant_id', 'reference_type', 'reference_id'])
export class InventoryMovementEntity extends BaseEntity {
  @Column({ type: 'enum', enum: MovementType })
  type: MovementType;

  @Column({ type: 'uuid', name: 'product_id' })
  product_id: string;

  @Column({ type: 'uuid', name: 'from_warehouse_id', nullable: true })
  from_warehouse_id: string | null;

  @Column({ type: 'uuid', name: 'to_warehouse_id', nullable: true })
  to_warehouse_id: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 3 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  unit_cost: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  total_cost: number;

  @Column({ type: 'enum', enum: MovementReferenceType, default: MovementReferenceType.MANUAL })
  reference_type: MovementReferenceType;

  @Column({ type: 'uuid', nullable: true })
  reference_id: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  batch_number: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  serial_number: string | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  reason: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'uuid', name: 'performed_by' })
  performed_by: string;

  @Column({ type: 'uuid', name: 'confirmed_by', nullable: true })
  confirmed_by: string | null;

  @Column({ type: 'enum', enum: MovementStatus, default: MovementStatus.PENDING })
  status: MovementStatus;
}
