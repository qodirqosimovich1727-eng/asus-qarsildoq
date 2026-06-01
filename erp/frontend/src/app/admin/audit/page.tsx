'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';

const mockAuditLogs = [
  { id: '1', user: 'admin@system.com', tenant: 'System', action: 'tenant.suspend', resource: 'Old Company', ip: '192.168.1.1', timestamp: '2024-01-15 14:30:00' },
  { id: '2', user: 'john@acme.com', tenant: 'Acme Corp', action: 'user.login', resource: 'John Doe', ip: '10.0.0.1', timestamp: '2024-01-15 14:25:00' },
  { id: '3', user: 'admin@system.com', tenant: 'System', action: 'plan.update', resource: 'Professional', ip: '192.168.1.1', timestamp: '2024-01-15 12:00:00' },
  { id: '4', user: 'jane@tech.com', tenant: 'Tech Solutions', action: 'sale.create', resource: 'RCP-999', ip: '172.16.0.5', timestamp: '2024-01-15 11:45:00' },
  { id: '5', user: 'bob@smallbiz.com', tenant: 'Small Biz Co', action: 'product.delete', resource: 'Widget Z', ip: '10.0.1.5', timestamp: '2024-01-15 10:30:00' },
];

export default function AuditPage() {
  const [search, setSearch] = useState('');

  const columns = [
    { key: 'timestamp', label: 'Time', sortable: true },
    { key: 'user', label: 'User' },
    { key: 'tenant', label: 'Tenant' },
    { key: 'action', label: 'Action', render: (v: unknown) => <Badge variant="info">{String(v)}</Badge> },
    { key: 'resource', label: 'Resource' },
    { key: 'ip', label: 'IP Address' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Audit Log</h1>
      <SearchInput value={search} onChange={setSearch} placeholder="Search audit logs..." className="max-w-sm" />
      <DataTable columns={columns} data={mockAuditLogs} />
    </div>
  );
}
