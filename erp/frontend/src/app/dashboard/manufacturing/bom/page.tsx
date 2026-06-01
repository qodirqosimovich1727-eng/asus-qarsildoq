'use client';

import React from 'react';
import Link from 'next/link';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

const mockBoms = [
  { id: '1', productName: 'Assembly X', components: 5, totalCost: 125.50, unitCost: 125.50, status: 'active' },
  { id: '2', productName: 'Assembly Y', components: 8, totalCost: 290.00, unitCost: 290.00, status: 'active' },
  { id: '3', productName: 'Custom Part Z', components: 3, totalCost: 45.00, unitCost: 45.00, status: 'draft' },
];

export default function BomPage() {
  const columns = [
    { key: 'productName', label: 'Product', sortable: true },
    { key: 'components', label: 'Components' },
    { key: 'totalCost', label: 'Total Cost', sortable: true, render: (v: unknown) => `$${Number(v).toFixed(2)}` },
    { key: 'status', label: 'Status', render: (v: unknown) => <Badge variant={v === 'active' ? 'success' : 'default'}>{String(v)}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Bill of Materials</h1>
        <Link href="/dashboard/manufacturing/bom/new" className="btn-primary">Create BOM</Link>
      </div>
      <DataTable columns={columns} data={mockBoms} />
    </div>
  );
}
