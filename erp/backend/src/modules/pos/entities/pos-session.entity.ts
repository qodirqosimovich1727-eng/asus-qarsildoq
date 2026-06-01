import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';
import { PosTerminalEntity } from './pos-terminal.entity';

export enum SessionStatus {
  OPEN = 'open',
  CLOSED = 'closed',
  RECONCILED = 'reconciled',
}

@Entity('pos_sessions')
@Index(['tenant_id', 'terminal_id', 'status'])
export class PosSessionEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'terminal_id' })
  terminal_id: string;

  @ManyToOne(() => PosTerminalEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'terminal_id' })
  terminal: PosTerminalEntity;

  @Column({ type: 'uuid', name: 'cashier_id' })
  cashier_id: string;

  @Column({ type: 'timestamp with time zone' })
  opened_at: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  closed_at: Date | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  opening_cash: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  closing_cash: number | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  expected_cash: number | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  cash_difference: number | null;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  total_sales: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  total_returns: number;

  @Column({ type: 'int', default: 0 })
  total_transactions: number;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ type: 'enum', enum: SessionStatus, default: SessionStatus.OPEN })
  status: SessionStatus;
}
