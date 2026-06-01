export enum EmploymentType {
  FULL_TIME = 'full_time',
  PART_TIME = 'part_time',
  CONTRACT = 'contract',
  INTERN = 'intern',
  TEMPORARY = 'temporary',
}

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  LATE = 'late',
  HALF_DAY = 'half_day',
  ON_LEAVE = 'on_leave',
  HOLIDAY = 'holiday',
}

export enum PayrollStatus {
  DRAFT = 'draft',
  CALCULATED = 'calculated',
  APPROVED = 'approved',
  PAID = 'paid',
  CANCELLED = 'cancelled',
}

export enum LeaveType {
  ANNUAL = 'annual',
  SICK = 'sick',
  PERSONAL = 'personal',
  MATERNITY = 'maternity',
  PATERNITY = 'paternity',
  UNPAID = 'unpaid',
}

export interface Employee {
  id: string;
  tenant_id: string;
  employee_number: string;
  user_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  date_of_birth: string | null;
  gender: 'male' | 'female' | 'other' | null;
  address: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
  } | null;
  department_id: string | null;
  position: string;
  employment_type: EmploymentType;
  hire_date: string;
  termination_date: string | null;
  base_salary: number;
  currency: string;
  bank_account: string | null;
  tax_id: string | null;
  emergency_contact: {
    name: string;
    phone: string;
    relationship: string;
  } | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  tenant_id: string;
  name: string;
  code: string;
  description: string | null;
  manager_id: string | null;
  parent_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Attendance {
  id: string;
  tenant_id: string;
  employee_id: string;
  date: string;
  status: AttendanceStatus;
  check_in: string | null;
  check_out: string | null;
  work_hours: number | null;
  overtime_hours: number | null;
  notes: string | null;
}

export interface Payroll {
  id: string;
  tenant_id: string;
  employee_id: string;
  period_start: string;
  period_end: string;
  base_salary: number;
  overtime_pay: number;
  bonuses: number;
  deductions: number;
  tax_amount: number;
  net_salary: number;
  status: PayrollStatus;
  paid_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface LeaveRequest {
  id: string;
  tenant_id: string;
  employee_id: string;
  type: LeaveType;
  start_date: string;
  end_date: string;
  days_count: number;
  reason: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
}

export interface CreateEmployeeDto {
  employee_number?: string;
  user_id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
  };
  department_id?: string;
  position: string;
  employment_type?: EmploymentType;
  hire_date: string;
  base_salary: number;
  currency?: string;
  bank_account?: string;
  tax_id?: string;
  emergency_contact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export interface CalculatePayrollDto {
  employee_id: string;
  period_start: string;
  period_end: string;
  overtime_hours?: number;
  bonuses?: number;
  deductions?: number;
  notes?: string;
}
