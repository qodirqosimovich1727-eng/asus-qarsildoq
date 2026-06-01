'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';

const mockCustomers = [
  { id: '1', firstName: 'John', lastName: 'Doe', email: 'john@example.com', phone: '+998901234567', segment: 'vip', loyaltyPoints: 2500, totalSpent: 15000, lastPurchaseDate: '2024-01-15' },
  { id: '2', firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com', phone: '+998901234568', segment: 'regular', loyaltyPoints: 800, totalSpent: 5200, lastPurchaseDate: '2024-01-10' },
  { id: '3', firstName: 'Bob', lastName: 'Wilson', email: 'bob@example.com', phone: '+998901234569', segment: 'new', loyaltyPoints: 100, totalSpent: 450, lastPurchaseDate: '2024-01-14' },
  { id: '4', firstName: 'Alice', lastName: 'Brown', email: 'alice@example.com', phone: '+998901234570', segment: 'inactive', loyaltyPoints: 1200, totalSpent: 8900, lastPurchaseDate: '2023-11-20' },
];

export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [segmentFilter, setSegmentFilter] = useState('all');

  const filtered = mockCustomers.filter((c) => {
    const name = `${c.firstName} ${c.lastName}`.toLowerCase();
    if (search && !name.includes(search.toLowerCase()) && !c.email.includes(search.toLowerCase())) return false;
    if (segmentFilter !== 'all' && c.segment !== segmentFilter) return false;
    return true;
  });

  const segmentVariant = (s: string) => {
    switch (s) { case 'vip': return 'warning'; case 'regular': return 'success'; case 'new': return 'info'; default: return 'default'; }
  };

  const columns = [
    { key: 'firstName', label: 'Name', render: (_: unknown, row: Record<string, unknown>) => `${row.firstName} ${row.lastName}` },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'segment', label: 'Segment', render: (v: unknown) => <Badge variant={segmentVariant(String(v))}>{String(v)}</Badge> },
    { key: 'loyaltyPoints', label: 'Points', sortable: true },
    { key: 'totalSpent', label: 'Total Spent', sortable: true, render: (v: unknown) => `$${Number(v).toLocaleString()}` },
    { key: 'lastPurchaseDate', label: 'Last Purchase' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Customers</h1>
        <button className="btn-primary">Add Customer</button>
      </div>

      <div className="flex flex-wrap gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search customers..." className="w-64" />
        <select value={segmentFilter} onChange={(e) => setSegmentFilter(e.target.value)} className="input-field !w-auto">
          <option value="all">All Segments</option>
          <option value="vip">VIP</option>
          <option value="regular">Regular</option>
          <option value="new">New</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} onRowClick={(row) => window.location.href = `/dashboard/crm/customers/${row.id}`} />
    </div>
  );
}
