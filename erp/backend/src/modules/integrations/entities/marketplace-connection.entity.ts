import {
  Entity,
  Column,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../database/base.entity';

export enum MarketplacePlatform {
  UZUM = 'uzum',
  WILDBERRIES = 'wildberries',
  OZON = 'ozon',
  SHOPIFY = 'shopify',
}

export enum ConnectionStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ERROR = 'error',
}

@Entity('marketplace_connections')
@Index(['tenant_id', 'platform'])
export class MarketplaceConnectionEntity extends BaseEntity {
  @Column({ type: 'enum', enum: MarketplacePlatform })
  platform: MarketplacePlatform;

  @Column({ type: 'jsonb' })
  credentials: Record<string, any>;

  @Column({ type: 'enum', enum: ConnectionStatus, default: ConnectionStatus.INACTIVE })
  status: ConnectionStatus;

  @Column({ type: 'timestamp with time zone', nullable: true })
  last_sync_at: Date | null;

  @Column({ type: 'jsonb', nullable: true })
  settings: Record<string, any> | null;
}
