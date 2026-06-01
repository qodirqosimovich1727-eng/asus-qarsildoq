'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';

const mockSales = [
  { id: '1', receiptNumber: 'RCP-001', cashierName: 'John Doe', customerName: 'Walk-in', total: 89.97, paymentMethod: 'cash', status: 'completed', createdAt: '2024-01-15 14:30' },
  { id: '2', receiptNumber: 'RCP-002', cashierName: 'John Doe', customerName: 'Alice Brown', total: 249.90, paymentMethod: 'card', status: 'completed', createdAt: '2024-01-15 13:15' },
  { id: '3', receiptNumber: 'RCP-003', cashierName: 'Jane Smith', customerName: 'Walk-in', total: 15.98, paymentMethod: 'cash', status: 'returned', createdAt: '2024-01-15 11:00' },
  { id: '4', receiptNumber: 'RCP-004', cashierName: 'Bob Wilson', customerName: 'Charlie Davis', total: 124.50, paymentMethod: 'qr', status: 'completed', createdAt: '2024-01-14 16:45' },
  { id: '5', receiptNumber: 'RCP-005', cashierName: 'Jane Smith', customerName: 'Walk-in', total: 34.97, paymentMethod: 'cash', status: 'completed', createdAt: '2024-01-14 10:20' },
];

export default function SalesHistoryPage() {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const columns = [
    { key: 'receiptNumber', label: 'Receipt #', sortable: true },
    { key: 'cashierName', label: 'Cashier' },
    { key: 'customerName', label: 'Customer' },
    { key: 'total', label: 'Total', sortable: true, render: (v: unknown) => `$${Number(v).toFixed(2)}` },
    { key: 'paymentMethod', label: 'Payment', render: (v: unknown) => <Badge variant="info">{String(v)}</Badge> },
    {
      key: 'status',
      label: 'Status',
      render: (v: unknown) => <Badge variant={v === 'completed' ? 'success' : 'danger'}>{String(v)}</Badge>,
    },
    { key: 'createdAt', label: 'Date', sortable: true },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Sales History</h1>

      <div className="flex flex-wrap gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search receipts..." className="w-64" />
        <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="input-field !w-auto" />
      </div>

      <DataTable columns={columns} data={mockSales} />
    </div>
  );
}
