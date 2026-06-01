import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
  OneToMany,
} from 'typeorm';

export enum TenantPlan {
  FREE = 'free',
  STARTER = 'starter',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise',
}

export enum TenantStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  TRIAL = 'trial',
}

export interface TenantSettings {
  currency: string;
  timezone: string;
  language: string;
  modules_enabled: string[];
}

export interface TenantLimits {
  max_users: number;
  max_products: number;
  max_warehouses: number;
  storage_limit_mb: number;
}

@Entity('tenants')
export class TenantEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  @Index()
  slug: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  domain: string | null;

  @Column({ type: 'enum', enum: TenantPlan, default: TenantPlan.FREE })
  plan: TenantPlan;

  @Column({ type: 'enum', enum: TenantStatus, default: TenantStatus.TRIAL })
  status: TenantStatus;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  settings: TenantSettings;

  @Column({ type: 'jsonb', default: () => "'{}'" })
  limits: TenantLimits;

  @Column({ type: 'timestamp with time zone', nullable: true })
  trial_ends_at: Date | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  subscription_started_at: Date | null;

  @Column({ type: 'timestamp with time zone', nullable: true })
  subscription_ends_at: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  billing_email: string | null;

  @Column({ type: 'uuid', nullable: true })
  owner_id: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  created_at: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
  updated_at: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp with time zone', nullable: true })
  deleted_at: Date | null;
}
