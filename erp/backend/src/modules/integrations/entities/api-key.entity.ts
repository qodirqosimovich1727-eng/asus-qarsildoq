import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

@Entity('api_keys')
@Index(['tenant_id', 'key_hash'], { unique: true })
export class ApiKeyEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 255 })
  key_hash: string;

  @Column({ type: 'jsonb', nullable: true })
  permissions: Record<string, boolean> | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  last_used_at: Date | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  expires_at: Date | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;
}
