'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

const mockReturns = [
  { id: '1', saleId: '3', receiptNumber: 'RCP-003', total: 15.98, reason: 'Defective product', status: 'completed', createdAt: '2024-01-15 11:30' },
  { id: '2', saleId: '8', receiptNumber: 'RCP-008', total: 49.99, reason: 'Wrong item', status: 'pending', createdAt: '2024-01-14 15:00' },
  { id: '3', saleId: '12', receiptNumber: 'RCP-012', total: 9.99, reason: 'Customer changed mind', status: 'approved', createdAt: '2024-01-13 09:30' },
];

export default function ReturnsPage() {
  const [showNewReturn, setShowNewReturn] = useState(false);

  const columns = [
    { key: 'receiptNumber', label: 'Original Receipt' },
    { key: 'total', label: 'Refund Amount', render: (v: unknown) => `$${Number(v).toFixed(2)}` },
    { key: 'reason', label: 'Reason' },
    {
      key: 'status',
      label: 'Status',
      render: (v: unknown) => (
        <Badge variant={v === 'completed' ? 'success' : v === 'approved' ? 'info' : 'warning'}>
          {String(v)}
        </Badge>
      ),
    },
    { key: 'createdAt', label: 'Date', sortable: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Returns</h1>
        <button onClick={() => setShowNewReturn(true)} className="btn-primary">Process Return</button>
      </div>

      <DataTable columns={columns} data={mockReturns} />

      <Modal isOpen={showNewReturn} onClose={() => setShowNewReturn(false)} title="Process Return" size="md">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Receipt Number</label>
            <input className="input-field" placeholder="Enter receipt number..." />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Reason</label>
            <select className="input-field">
              <option value="">Select reason...</option>
              <option value="defective">Defective product</option>
              <option value="wrong">Wrong item</option>
              <option value="changed_mind">Customer changed mind</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Notes</label>
            <textarea className="input-field" rows={3} placeholder="Additional details..." />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowNewReturn(false)} className="btn-ghost">Cancel</button>
            <button className="btn-primary">Find Receipt</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
