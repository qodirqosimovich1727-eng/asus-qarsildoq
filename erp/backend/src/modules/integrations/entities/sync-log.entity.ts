import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

@Entity('sync_logs')
@Index(['tenant_id', 'connection_id'])
export class SyncLogEntity extends BaseEntity {
  @Column({ type: 'uuid', name: 'connection_id' })
  connection_id: string;

  @Column({ type: 'varchar', length: 20 })
  direction: 'import' | 'export';

  @Column({ type: 'varchar', length: 100 })
  entity_type: string;

  @Column({ type: 'int', default: 0 })
  records_processed: number;

  @Column({ type: 'int', default: 0 })
  records_failed: number;

  @Column({ type: 'timestamp with time zone' })
  started_at: Date;

  @Column({ type: 'timestamp with time zone', nullable: true })
  completed_at: Date | null;

  @Column({ type: 'jsonb', nullable: true })
  errors: Array<{ record: string; error: string }> | null;
}
