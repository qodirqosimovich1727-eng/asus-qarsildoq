/**
 * All status enums used across the ERP system.
 * Re-exported from types for convenience.
 */

// Tenant statuses
export const TENANT_STATUSES = ['active', 'suspended', 'trial', 'cancelled'] as const;
export type TenantStatusValue = (typeof TENANT_STATUSES)[number];

// User statuses
export const USER_STATUSES = ['active', 'inactive', 'blocked'] as const;
export type UserStatusValue = (typeof USER_STATUSES)[number];

// Order statuses (purchasing)
export const PURCHASE_ORDER_STATUSES = [
  'draft',
  'sent',
  'confirmed',
  'partially_received',
  'received',
  'cancelled',
] as const;
export type PurchaseOrderStatusValue = (typeof PURCHASE_ORDER_STATUSES)[number];

// Sale statuses
export const SALE_STATUSES = ['completed', 'returned', 'partially_returned', 'voided'] as const;
export type SaleStatusValue = (typeof SALE_STATUSES)[number];

// Payment statuses
export const PAYMENT_STATUSES = ['pending', 'completed', 'failed', 'refunded'] as const;
export type PaymentStatusValue = (typeof PAYMENT_STATUSES)[number];

// Production statuses
export const PRODUCTION_STATUSES = [
  'planned',
  'materials_reserved',
  'in_progress',
  'quality_check',
  'completed',
  'cancelled',
] as const;
export type ProductionStatusValue = (typeof PRODUCTION_STATUSES)[number];

// Debt statuses
export const DEBT_STATUSES = [
  'pending',
  'partially_paid',
  'paid',
  'overdue',
  'written_off',
] as const;
export type DebtStatusValue = (typeof DEBT_STATUSES)[number];

// Movement statuses
export const MOVEMENT_STATUSES = ['pending', 'confirmed', 'cancelled'] as const;
export type MovementStatusValue = (typeof MOVEMENT_STATUSES)[number];

// Session statuses
export const SESSION_STATUSES = ['open', 'closed', 'suspended'] as const;
export type SessionStatusValue = (typeof SESSION_STATUSES)[number];

// Leave request statuses
export const LEAVE_REQUEST_STATUSES = ['pending', 'approved', 'rejected', 'cancelled'] as const;
export type LeaveRequestStatusValue = (typeof LEAVE_REQUEST_STATUSES)[number];

// Payroll statuses
export const PAYROLL_STATUSES = ['draft', 'calculated', 'approved', 'paid', 'cancelled'] as const;
export type PayrollStatusValue = (typeof PAYROLL_STATUSES)[number];

// Lead stages
export const LEAD_STAGES = [
  'new',
  'contacted',
  'qualified',
  'proposal',
  'negotiation',
  'won',
  'lost',
] as const;
export type LeadStageValue = (typeof LEAD_STAGES)[number];

// Task statuses
export const TASK_STATUSES = ['todo', 'in_progress', 'completed', 'cancelled'] as const;
export type TaskStatusValue = (typeof TASK_STATUSES)[number];
