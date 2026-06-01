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
  CANCELLED = 'cancelled',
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

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  plan: TenantPlan;
  status: TenantStatus;
  settings: TenantSettings;
  limits: TenantLimits;
  trial_ends_at: string | null;
  subscription_started_at: string | null;
  subscription_ends_at: string | null;
  billing_email: string | null;
  owner_id: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateTenantDto {
  name: string;
  slug: string;
  domain?: string;
  plan?: TenantPlan;
  settings?: Partial<TenantSettings>;
  limits?: Partial<TenantLimits>;
  billing_email?: string;
  owner_id?: string;
}

export interface UpdateTenantDto {
  name?: string;
  slug?: string;
  domain?: string | null;
  plan?: TenantPlan;
  status?: TenantStatus;
  settings?: Partial<TenantSettings>;
  limits?: Partial<TenantLimits>;
  billing_email?: string | null;
}
