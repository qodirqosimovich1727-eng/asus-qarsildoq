'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

const mockMovements = [
  { id: '1', type: 'in', productName: 'Widget A', productSku: 'WDG-001', fromWarehouseName: null, toWarehouseName: 'Main', quantity: 100, reason: 'Purchase order PO-101', createdBy: 'Admin', createdAt: '2024-01-15 10:30' },
  { id: '2', type: 'out', productName: 'Gadget B', productSku: 'GDG-002', fromWarehouseName: 'Main', toWarehouseName: null, quantity: 25, reason: 'Sales order SO-055', createdBy: 'Cashier', createdAt: '2024-01-15 09:15' },
  { id: '3', type: 'transfer', productName: 'Tool C', productSku: 'TL-003', fromWarehouseName: 'Main', toWarehouseName: 'Branch', quantity: 50, reason: 'Branch restock', createdBy: 'Manager', createdAt: '2024-01-14 16:00' },
  { id: '4', type: 'adjustment', productName: 'Part D', productSku: 'PRT-004', fromWarehouseName: null, toWarehouseName: 'Main', quantity: -5, reason: 'Inventory count correction', createdBy: 'Admin', createdAt: '2024-01-14 14:20' },
];

export default function MovementsPage() {
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = mockMovements.filter((m) => {
    if (typeFilter !== 'all' && m.type !== typeFilter) return false;
    return true;
  });

  const columns = [
    {
      key: 'type',
      label: 'Type',
      render: (value: unknown) => (
        <Badge variant={value === 'in' ? 'success' : value === 'out' ? 'danger' : value === 'transfer' ? 'info' : 'warning'}>
          {String(value)}
        </Badge>
      ),
    },
    { key: 'productName', label: 'Product', sortable: true },
    { key: 'productSku', label: 'SKU' },
    { key: 'quantity', label: 'Qty', sortable: true },
    { key: 'reason', label: 'Reason' },
    { key: 'createdBy', label: 'By' },
    { key: 'createdAt', label: 'Date', sortable: true },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Inventory Movements</h1>

      <div className="flex gap-3">
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field !w-auto">
          <option value="all">All Types</option>
          <option value="in">Stock In</option>
          <option value="out">Stock Out</option>
          <option value="transfer">Transfer</option>
          <option value="adjustment">Adjustment</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
