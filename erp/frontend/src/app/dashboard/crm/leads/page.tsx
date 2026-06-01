'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';

const mockLeads = [
  { id: '1', name: 'Tech Corp', email: 'contact@techcorp.com', phone: '+998900001111', source: 'website', stage: 'new', assignedToName: 'John Doe', value: 5000, createdAt: '2024-01-15' },
  { id: '2', name: 'Digital Solutions', email: 'info@digital.com', phone: '+998900002222', source: 'referral', stage: 'contacted', assignedToName: 'Jane Smith', value: 12000, createdAt: '2024-01-14' },
  { id: '3', name: 'Global Trade', email: 'sales@global.com', phone: '+998900003333', source: 'cold_call', stage: 'qualified', assignedToName: 'Bob Wilson', value: 25000, createdAt: '2024-01-12' },
  { id: '4', name: 'Innovation Hub', email: 'hi@innovation.com', phone: '+998900004444', source: 'social', stage: 'proposal', assignedToName: 'John Doe', value: 8000, createdAt: '2024-01-10' },
];

export default function LeadsPage() {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('all');

  const filtered = mockLeads.filter((l) => {
    if (search && !l.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (stageFilter !== 'all' && l.stage !== stageFilter) return false;
    return true;
  });

  const stageVariant = (s: string) => {
    switch (s) { case 'new': return 'info'; case 'contacted': return 'warning'; case 'qualified': return 'success'; case 'proposal': return 'warning'; case 'won': return 'success'; case 'lost': return 'danger'; default: return 'default'; }
  };

  const columns = [
    { key: 'name', label: 'Company', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'source', label: 'Source', render: (v: unknown) => <Badge>{String(v)}</Badge> },
    { key: 'stage', label: 'Stage', render: (v: unknown) => <Badge variant={stageVariant(String(v))}>{String(v)}</Badge> },
    { key: 'assignedToName', label: 'Assigned To' },
    { key: 'value', label: 'Value', sortable: true, render: (v: unknown) => `$${Number(v).toLocaleString()}` },
    { key: 'createdAt', label: 'Created', sortable: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Leads</h1>
        <button className="btn-primary">Add Lead</button>
      </div>

      <div className="flex flex-wrap gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search leads..." className="w-64" />
        <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="input-field !w-auto">
          <option value="all">All Stages</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="qualified">Qualified</option>
          <option value="proposal">Proposal</option>
          <option value="won">Won</option>
          <option value="lost">Lost</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
