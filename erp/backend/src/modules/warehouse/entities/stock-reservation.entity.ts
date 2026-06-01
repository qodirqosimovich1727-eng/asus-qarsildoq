import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

export enum ReservationReferenceType {
  SALE = 'sale',
  TRANSFER = 'transfer',
}

export enum ReservationStatus {
  ACTIVE = 'active',
  RELEASED = 'released',
  EXPIRED = 'expired',
}

@Entity('stock_reservations')
@Index(['tenant_id', 'product_id', 'warehouse_id'])
export class StockReservationEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'product_id' })
  product_id: string;

  @Column({ type: 'uuid', name: 'warehouse_id' })
  warehouse_id: string;

  @Column({ type: 'decimal', precision: 10, scale: 3 })
  quantity: number;

  @Column({ type: 'enum', enum: ReservationReferenceType })
  reference_type: ReservationReferenceType;

  @Column({ type: 'uuid' })
  reference_id: string;

  @Column({ type: 'timestamp with time zone', nullable: true })
  expires_at: Date | null;

  @Column({ type: 'enum', enum: ReservationStatus, default: ReservationStatus.ACTIVE })
  status: ReservationStatus;
}
