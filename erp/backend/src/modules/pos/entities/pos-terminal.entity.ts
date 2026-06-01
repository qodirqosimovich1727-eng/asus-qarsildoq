import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

@Entity('pos_terminals')
@Index(['tenant_id', 'code'], { unique: true })
export class PosTerminalEntity extends BaseEntity {
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 50 })
  code: string;

  @Column({ type: 'uuid', name: 'warehouse_id' })
  warehouse_id: string;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  settings: {
    receipt_header?: string;
    receipt_footer?: string;
    default_payment_method?: string;
    auto_print?: boolean;
  };
}
