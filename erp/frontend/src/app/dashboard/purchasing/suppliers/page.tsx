'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';

const mockSuppliers = [
  { id: '1', name: 'Global Parts Inc', contact: 'Mike Johnson', email: 'mike@globalparts.com', phone: '+998901111111', paymentTerms: 'Net 30', debtAmount: 5200 },
  { id: '2', name: 'Tech Components', contact: 'Sarah Lee', email: 'sarah@techcomp.com', phone: '+998902222222', paymentTerms: 'Net 15', debtAmount: 0 },
  { id: '3', name: 'Industrial Supply Co', contact: 'James Brown', email: 'james@industrial.com', phone: '+998903333333', paymentTerms: 'Net 45', debtAmount: 12800 },
  { id: '4', name: 'Quality Metals', contact: 'Anna White', email: 'anna@metals.com', phone: '+998904444444', paymentTerms: 'COD', debtAmount: 0 },
];

export default function SuppliersPage() {
  const [search, setSearch] = useState('');

  const filtered = mockSuppliers.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalDebt = mockSuppliers.reduce((s, sup) => s + sup.debtAmount, 0);

  const columns = [
    { key: 'name', label: 'Supplier', sortable: true },
    { key: 'contact', label: 'Contact' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    { key: 'paymentTerms', label: 'Terms' },
    {
      key: 'debtAmount',
      label: 'Outstanding',
      sortable: true,
      render: (v: unknown) => {
        const val = Number(v);
        return val > 0 ? <span className="font-medium text-danger-600">${val.toLocaleString()}</span> : <span className="text-success-600">Paid</span>;
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Suppliers</h1>
        <button className="btn-primary">Add Supplier</button>
      </div>

      <div className="card inline-flex items-center gap-3">
        <span className="text-sm text-secondary-500">Total Outstanding Debt:</span>
        <span className="text-lg font-bold text-danger-600">${totalDebt.toLocaleString()}</span>
      </div>

      <SearchInput value={search} onChange={setSearch} placeholder="Search suppliers..." className="max-w-sm" />

      <DataTable columns={columns} data={filtered} onRowClick={(row) => window.location.href = `/dashboard/purchasing/suppliers/${row.id}`} />
    </div>
  );
}
