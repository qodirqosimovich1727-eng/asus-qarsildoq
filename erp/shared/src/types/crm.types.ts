export enum CustomerSegment {
  REGULAR = 'regular',
  VIP = 'vip',
  WHOLESALE = 'wholesale',
  NEW = 'new',
}

export enum CustomerSource {
  WALK_IN = 'walk_in',
  ONLINE = 'online',
  REFERRAL = 'referral',
  ADVERTISING = 'advertising',
}

export enum LeadStage {
  NEW = 'new',
  CONTACTED = 'contacted',
  QUALIFIED = 'qualified',
  PROPOSAL = 'proposal',
  NEGOTIATION = 'negotiation',
  WON = 'won',
  LOST = 'lost',
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface Customer {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  email: string | null;
  phone: string | null;
  secondary_phone: string | null;
  company_name: string | null;
  tax_id: string | null;
  address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
  } | null;
  shipping_address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
  } | null;
  segment: CustomerSegment;
  source: CustomerSource;
  loyalty_points: number;
  total_purchases: number;
  total_orders: number;
  last_purchase_date: string | null;
  average_order_value: number;
  credit_limit: number;
  outstanding_balance: number;
  discount_percentage: number;
  tags: string[];
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  tenant_id: string;
  title: string;
  contact_name: string;
  contact_email: string | null;
  contact_phone: string | null;
  company_name: string | null;
  stage: LeadStage;
  source: CustomerSource;
  estimated_value: number;
  assigned_to: string | null;
  expected_close_date: string | null;
  notes: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  tenant_id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  assigned_to: string | null;
  related_entity_type: string | null;
  related_entity_id: string | null;
  due_date: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LoyaltyTransaction {
  id: string;
  tenant_id: string;
  customer_id: string;
  points: number;
  type: 'earn' | 'redeem' | 'adjust' | 'expire';
  reference_type: string | null;
  reference_id: string | null;
  description: string | null;
  balance_after: number;
  created_at: string;
}

export interface CreateCustomerDto {
  code?: string;
  name: string;
  email?: string;
  phone?: string;
  secondary_phone?: string;
  company_name?: string;
  tax_id?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
  };
  segment?: CustomerSegment;
  source?: CustomerSource;
  credit_limit?: number;
  discount_percentage?: number;
  tags?: string[];
  notes?: string;
}

export interface CreateLeadDto {
  title: string;
  contact_name: string;
  contact_email?: string;
  contact_phone?: string;
  company_name?: string;
  stage?: LeadStage;
  source?: CustomerSource;
  estimated_value?: number;
  assigned_to?: string;
  expected_close_date?: string;
  notes?: string;
  tags?: string[];
}
