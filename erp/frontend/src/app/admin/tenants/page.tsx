'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';

const mockTenants = [
  { id: '1', name: 'Acme Corp', plan: 'Professional', status: 'active', users: 15, createdAt: '2023-06-15', monthlyRevenue: 99 },
  { id: '2', name: 'Tech Solutions', plan: 'Enterprise', status: 'active', users: 45, createdAt: '2023-03-20', monthlyRevenue: 299 },
  { id: '3', name: 'Small Biz Co', plan: 'Starter', status: 'active', users: 3, createdAt: '2024-01-05', monthlyRevenue: 29 },
  { id: '4', name: 'Old Company', plan: 'Professional', status: 'suspended', users: 8, createdAt: '2022-11-10', monthlyRevenue: 0 },
  { id: '5', name: 'New Startup', plan: 'Starter', status: 'trial', users: 2, createdAt: '2024-01-12', monthlyRevenue: 0 },
];

export default function TenantsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = mockTenants.filter((t) => {
    if (search && !t.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    return true;
  });

  const statusVariant = (s: string) => { switch (s) { case 'active': return 'success'; case 'trial': return 'info'; case 'suspended': return 'danger'; default: return 'default'; } };

  const columns = [
    { key: 'name', label: 'Tenant', sortable: true },
    { key: 'plan', label: 'Plan' },
    { key: 'status', label: 'Status', render: (v: unknown) => <Badge variant={statusVariant(String(v))}>{String(v)}</Badge> },
    { key: 'users', label: 'Users', sortable: true },
    { key: 'monthlyRevenue', label: 'Revenue', render: (v: unknown) => Number(v) > 0 ? `$${v}/mo` : '-' },
    { key: 'createdAt', label: 'Created', sortable: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Tenants</h1>
        <button className="btn-primary">Add Tenant</button>
      </div>

      <div className="flex gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search tenants..." className="w-64" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field !w-auto">
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="trial">Trial</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
