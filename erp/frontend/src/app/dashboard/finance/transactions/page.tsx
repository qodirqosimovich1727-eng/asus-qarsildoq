'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

const mockTransactions = [
  { id: '1', type: 'income', category: 'Sales', amount: 1250, accountName: 'Cash Register', description: 'POS Sales', date: '2024-01-15', createdBy: 'System' },
  { id: '2', type: 'expense', category: 'Rent', amount: 5000, accountName: 'Main Bank', description: 'Monthly office rent', date: '2024-01-15', createdBy: 'Admin' },
  { id: '3', type: 'income', category: 'Sales', amount: 890, accountName: 'Payment Terminal', description: 'Card payments', date: '2024-01-14', createdBy: 'System' },
  { id: '4', type: 'expense', category: 'Supplies', amount: 320, accountName: 'Cash Register', description: 'Office supplies', date: '2024-01-14', createdBy: 'Admin' },
  { id: '5', type: 'transfer', category: 'Internal', amount: 10000, accountName: 'Main Bank', description: 'Cash deposit', date: '2024-01-13', createdBy: 'Manager' },
];

export default function TransactionsPage() {
  const [typeFilter, setTypeFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);

  const filtered = mockTransactions.filter((t) => typeFilter === 'all' || t.type === typeFilter);

  const columns = [
    {
      key: 'type',
      label: 'Type',
      render: (v: unknown) => <Badge variant={v === 'income' ? 'success' : v === 'expense' ? 'danger' : 'info'}>{String(v)}</Badge>,
    },
    { key: 'category', label: 'Category' },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (v: unknown, row: Record<string, unknown>) => (
        <span className={row.type === 'income' ? 'text-success-600 font-medium' : row.type === 'expense' ? 'text-danger-600 font-medium' : 'font-medium'}>
          {row.type === 'income' ? '+' : row.type === 'expense' ? '-' : ''}${Number(v).toLocaleString()}
        </span>
      ),
    },
    { key: 'accountName', label: 'Account' },
    { key: 'description', label: 'Description' },
    { key: 'date', label: 'Date', sortable: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Transactions</h1>
        <button onClick={() => setShowCreate(true)} className="btn-primary">Add Transaction</button>
      </div>

      <div className="flex gap-3">
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field !w-auto">
          <option value="all">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
          <option value="transfer">Transfer</option>
        </select>
        <input type="date" className="input-field !w-auto" />
        <input type="date" className="input-field !w-auto" />
      </div>

      <DataTable columns={columns} data={filtered} />

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Add Transaction" size="md">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1.5">Type</label><select className="input-field"><option value="income">Income</option><option value="expense">Expense</option></select></div>
            <div><label className="block text-sm font-medium mb-1.5">Account</label><select className="input-field"><option>Main Bank</option><option>Cash Register</option><option>Payment Terminal</option></select></div>
            <div><label className="block text-sm font-medium mb-1.5">Category</label><input className="input-field" placeholder="e.g., Sales, Rent" /></div>
            <div><label className="block text-sm font-medium mb-1.5">Amount</label><input type="number" className="input-field" step="0.01" /></div>
            <div><label className="block text-sm font-medium mb-1.5">Date</label><input type="date" className="input-field" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1.5">Description</label><textarea className="input-field" rows={2} /></div>
          <div className="flex justify-end gap-2"><button onClick={() => setShowCreate(false)} className="btn-ghost">Cancel</button><button className="btn-primary">Create</button></div>
        </div>
      </Modal>
    </div>
  );
}
