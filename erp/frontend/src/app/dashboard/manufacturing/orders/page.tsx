'use client';

import React from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

const mockOrders = [
  { id: '1', orderNumber: 'MO-001', productName: 'Assembly X', quantity: 50, status: 'in_progress', startDate: '2024-01-10', expectedDate: '2024-01-20', progress: 60 },
  { id: '2', orderNumber: 'MO-002', productName: 'Assembly Y', quantity: 30, status: 'planned', startDate: '2024-01-18', expectedDate: '2024-01-28', progress: 0 },
  { id: '3', orderNumber: 'MO-003', productName: 'Custom Part Z', quantity: 100, status: 'completed', startDate: '2024-01-05', expectedDate: '2024-01-12', progress: 100 },
];

export default function ManufacturingOrdersPage() {
  const statusVariant = (s: string) => { switch (s) { case 'completed': return 'success'; case 'in_progress': return 'info'; case 'planned': return 'default'; default: return 'default'; } };

  const columns = [
    { key: 'orderNumber', label: 'Order #', sortable: true },
    { key: 'productName', label: 'Product' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'status', label: 'Status', render: (v: unknown) => <Badge variant={statusVariant(String(v))}>{String(v).replace('_', ' ')}</Badge> },
    {
      key: 'progress',
      label: 'Progress',
      render: (v: unknown) => (
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 bg-secondary-200 dark:bg-secondary-700 rounded-full overflow-hidden">
            <div className="h-full bg-primary-600 rounded-full" style={{ width: `${v}%` }} />
          </div>
          <span className="text-xs font-medium">{String(v)}%</span>
        </div>
      ),
    },
    { key: 'expectedDate', label: 'Expected', sortable: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Production Orders</h1>
        <button className="btn-primary">New Order</button>
      </div>
      <DataTable columns={columns} data={mockOrders} onRowClick={(row) => window.location.href = `/dashboard/manufacturing/orders/${row.id}`} />
    </div>
  );
}
