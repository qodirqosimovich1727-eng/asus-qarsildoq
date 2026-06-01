'use client';

import React from 'react';
import { KPICard } from '@/components/ui/KPICard';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

const mockInvoices = [
  { id: '1', tenant: 'Tech Solutions', plan: 'Enterprise', amount: 299, status: 'paid', date: '2024-01-01' },
  { id: '2', tenant: 'Acme Corp', plan: 'Professional', amount: 99, status: 'paid', date: '2024-01-01' },
  { id: '3', tenant: 'Small Biz Co', plan: 'Starter', amount: 29, status: 'pending', date: '2024-01-01' },
  { id: '4', tenant: 'New Startup', plan: 'Starter', amount: 29, status: 'overdue', date: '2024-01-01' },
];

export default function AdminBillingPage() {
  const columns = [
    { key: 'tenant', label: 'Tenant' },
    { key: 'plan', label: 'Plan' },
    { key: 'amount', label: 'Amount', render: (v: unknown) => `$${v}` },
    { key: 'status', label: 'Status', render: (v: unknown) => <Badge variant={v === 'paid' ? 'success' : v === 'overdue' ? 'danger' : 'warning'}>{String(v)}</Badge> },
    { key: 'date', label: 'Date' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Billing & Revenue</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KPICard label="MRR" value="$15,500" change={15.2} icon="💰" />
        <KPICard label="ARR" value="$186,000" change={15.2} icon="📈" />
        <KPICard label="Overdue" value="$58" change={-30} icon="⚠️" />
      </div>

      <Card title="Recent Invoices">
        <DataTable columns={columns} data={mockInvoices} />
      </Card>
    </div>
  );
}
