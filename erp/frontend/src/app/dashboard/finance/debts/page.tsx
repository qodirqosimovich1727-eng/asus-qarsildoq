'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';

const mockDebts = [
  { id: '1', type: 'receivable', entityName: 'Tech Corp', amount: 5000, paidAmount: 2000, remainingAmount: 3000, dueDate: '2024-01-05', status: 'overdue' },
  { id: '2', type: 'payable', entityName: 'Global Parts Inc', amount: 8000, paidAmount: 3000, remainingAmount: 5000, dueDate: '2024-01-10', status: 'overdue' },
  { id: '3', type: 'receivable', entityName: 'Innovation Hub', amount: 3500, paidAmount: 0, remainingAmount: 3500, dueDate: '2024-01-25', status: 'pending' },
  { id: '4', type: 'payable', entityName: 'Industrial Supply', amount: 2200, paidAmount: 1000, remainingAmount: 1200, dueDate: '2024-02-01', status: 'partial' },
];

export default function DebtsPage() {
  const [typeFilter, setTypeFilter] = useState('all');
  const [showPayment, setShowPayment] = useState(false);

  const filtered = mockDebts.filter((d) => typeFilter === 'all' || d.type === typeFilter);
  const totalReceivable = mockDebts.filter((d) => d.type === 'receivable').reduce((s, d) => s + d.remainingAmount, 0);
  const totalPayable = mockDebts.filter((d) => d.type === 'payable').reduce((s, d) => s + d.remainingAmount, 0);

  const columns = [
    { key: 'type', label: 'Type', render: (v: unknown) => <Badge variant={v === 'receivable' ? 'success' : 'danger'}>{String(v)}</Badge> },
    { key: 'entityName', label: 'Entity', sortable: true },
    { key: 'amount', label: 'Total', render: (v: unknown) => `$${Number(v).toLocaleString()}` },
    { key: 'paidAmount', label: 'Paid', render: (v: unknown) => `$${Number(v).toLocaleString()}` },
    { key: 'remainingAmount', label: 'Remaining', sortable: true, render: (v: unknown) => <span className="font-semibold">${Number(v).toLocaleString()}</span> },
    { key: 'dueDate', label: 'Due Date', sortable: true },
    { key: 'status', label: 'Status', render: (v: unknown) => <Badge variant={v === 'overdue' ? 'danger' : v === 'partial' ? 'warning' : 'default'}>{String(v)}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Debts</h1>
        <button onClick={() => setShowPayment(true)} className="btn-primary">Record Payment</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card><p className="text-sm text-secondary-500">Accounts Receivable</p><p className="text-2xl font-bold text-success-600">${totalReceivable.toLocaleString()}</p></Card>
        <Card><p className="text-sm text-secondary-500">Accounts Payable</p><p className="text-2xl font-bold text-danger-600">${totalPayable.toLocaleString()}</p></Card>
      </div>

      <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="input-field !w-auto">
        <option value="all">All Types</option>
        <option value="receivable">Receivable</option>
        <option value="payable">Payable</option>
      </select>

      <DataTable columns={columns} data={filtered} />

      <Modal isOpen={showPayment} onClose={() => setShowPayment(false)} title="Record Payment" size="sm">
        <div className="space-y-4">
          <div><label className="block text-sm font-medium mb-1.5">Debt</label><select className="input-field"><option>Tech Corp - $3,000 remaining</option><option>Global Parts - $5,000 remaining</option></select></div>
          <div><label className="block text-sm font-medium mb-1.5">Amount</label><input type="number" className="input-field" step="0.01" /></div>
          <div><label className="block text-sm font-medium mb-1.5">Date</label><input type="date" className="input-field" /></div>
          <div className="flex justify-end gap-2"><button onClick={() => setShowPayment(false)} className="btn-ghost">Cancel</button><button className="btn-primary">Record</button></div>
        </div>
      </Modal>
    </div>
  );
}
