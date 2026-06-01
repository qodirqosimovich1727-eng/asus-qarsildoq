export interface Employee {
  id: string;
  tenantId: string;
  userId?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position: string;
  departmentId: string;
  departmentName: string;
  hireDate: string;
  salary: number;
  status: 'active' | 'on_leave' | 'terminated';
  avatar?: string;
  address?: string;
  emergencyContact?: string;
  createdAt: string;
}

export interface Department {
  id: string;
  tenantId: string;
  name: string;
  managerId?: string;
  managerName?: string;
  parentId?: string;
  employeeCount: number;
  children?: Department[];
}

export interface Attendance {
  id: string;
  tenantId: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'present' | 'absent' | 'late' | 'half_day' | 'on_leave';
  workHours?: number;
  overtime?: number;
  notes?: string;
}

export interface Payroll {
  id: string;
  tenantId: string;
  employeeId: string;
  employeeName: string;
  period: string;
  baseSalary: number;
  overtime: number;
  bonus: number;
  deductions: number;
  tax: number;
  netPay: number;
  status: 'draft' | 'calculated' | 'approved' | 'paid';
  paidAt?: string;
}

export interface LeaveRequest {
  id: string;
  tenantId: string;
  employeeId: string;
  employeeName: string;
  type: 'annual' | 'sick' | 'personal' | 'unpaid';
  startDate: string;
  endDate: string;
  days: number;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  createdAt: string;
}
