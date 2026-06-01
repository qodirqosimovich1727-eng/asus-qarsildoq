'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

const mockPayroll = [
  { id: '1', employeeName: 'John Doe', period: 'Jan 2024', baseSalary: 5000, bonus: 500, deductions: 650, netPay: 4850, status: 'paid' },
  { id: '2', employeeName: 'Jane Smith', period: 'Jan 2024', baseSalary: 6000, bonus: 800, deductions: 780, netPay: 6020, status: 'approved' },
  { id: '3', employeeName: 'Bob Wilson', period: 'Jan 2024', baseSalary: 4500, bonus: 0, deductions: 540, netPay: 3960, status: 'calculated' },
  { id: '4', employeeName: 'Alice Brown', period: 'Jan 2024', baseSalary: 5500, bonus: 300, deductions: 696, netPay: 5104, status: 'draft' },
];

export default function PayrollPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const filtered = mockPayroll.filter((p) => statusFilter === 'all' || p.status === statusFilter);

  const statusVariant = (s: string) => { switch (s) { case 'paid': return 'success'; case 'approved': return 'info'; case 'calculated': return 'warning'; default: return 'default'; } };

  const columns = [
    { key: 'employeeName', label: 'Employee', sortable: true },
    { key: 'period', label: 'Period' },
    { key: 'baseSalary', label: 'Base', render: (v: unknown) => `$${Number(v).toLocaleString()}` },
    { key: 'bonus', label: 'Bonus', render: (v: unknown) => `$${v}` },
    { key: 'deductions', label: 'Deductions', render: (v: unknown) => `$${v}` },
    { key: 'netPay', label: 'Net Pay', sortable: true, render: (v: unknown) => <span className="font-semibold">${Number(v).toLocaleString()}</span> },
    { key: 'status', label: 'Status', render: (v: unknown) => <Badge variant={statusVariant(String(v))}>{String(v)}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Payroll</h1>
        <div className="flex gap-2">
          <button className="btn-secondary">Calculate All</button>
          <button className="btn-primary">Process Payment</button>
        </div>
      </div>

      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field !w-auto">
        <option value="all">All Status</option>
        <option value="draft">Draft</option>
        <option value="calculated">Calculated</option>
        <option value="approved">Approved</option>
        <option value="paid">Paid</option>
      </select>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
