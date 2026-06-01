'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

const mockOrders = [
  { id: '1', orderNumber: 'PO-001', supplierName: 'Global Parts Inc', total: 3200, status: 'sent', expectedDate: '2024-01-20', createdAt: '2024-01-15' },
  { id: '2', orderNumber: 'PO-002', supplierName: 'Tech Components', total: 8500, status: 'received', expectedDate: '2024-01-18', createdAt: '2024-01-12' },
  { id: '3', orderNumber: 'PO-003', supplierName: 'Industrial Supply Co', total: 12000, status: 'draft', expectedDate: '2024-01-25', createdAt: '2024-01-16' },
  { id: '4', orderNumber: 'PO-004', supplierName: 'Quality Metals', total: 4300, status: 'cancelled', expectedDate: '2024-01-10', createdAt: '2024-01-05' },
];

export default function PurchaseOrdersPage() {
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = mockOrders.filter((o) => statusFilter === 'all' || o.status === statusFilter);

  const statusVariant = (s: string) => {
    switch (s) { case 'received': return 'success'; case 'sent': return 'info'; case 'draft': return 'default'; case 'cancelled': return 'danger'; default: return 'default'; }
  };

  const columns = [
    { key: 'orderNumber', label: 'Order #', sortable: true },
    { key: 'supplierName', label: 'Supplier' },
    { key: 'total', label: 'Total', sortable: true, render: (v: unknown) => `$${Number(v).toLocaleString()}` },
    { key: 'status', label: 'Status', render: (v: unknown) => <Badge variant={statusVariant(String(v))}>{String(v)}</Badge> },
    { key: 'expectedDate', label: 'Expected', sortable: true },
    { key: 'createdAt', label: 'Created' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Purchase Orders</h1>
        <Link href="/dashboard/purchasing/orders/new" className="btn-primary">New Order</Link>
      </div>

      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field !w-auto">
        <option value="all">All Status</option>
        <option value="draft">Draft</option>
        <option value="sent">Sent</option>
        <option value="received">Received</option>
        <option value="cancelled">Cancelled</option>
      </select>

      <DataTable columns={columns} data={filtered} onRowClick={(row) => window.location.href = `/dashboard/purchasing/orders/${row.id}`} />
    </div>
  );
}
