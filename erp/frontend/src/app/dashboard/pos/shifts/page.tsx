'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

const mockShifts = [
  { id: '1', cashierName: 'John Doe', openedAt: '2024-01-15 08:00', closedAt: '2024-01-15 16:00', openingBalance: 500, closingBalance: 2350, totalSales: 1850, totalTransactions: 42, status: 'closed' },
  { id: '2', cashierName: 'Jane Smith', openedAt: '2024-01-15 16:00', closedAt: null, openingBalance: 500, closingBalance: null, totalSales: 920, totalTransactions: 18, status: 'open' },
  { id: '3', cashierName: 'Bob Wilson', openedAt: '2024-01-14 08:00', closedAt: '2024-01-14 16:00', openingBalance: 500, closingBalance: 3100, totalSales: 2600, totalTransactions: 55, status: 'closed' },
];

export default function ShiftsPage() {
  const [showOpenDialog, setShowOpenDialog] = useState(false);

  const columns = [
    { key: 'cashierName', label: 'Cashier' },
    { key: 'openedAt', label: 'Opened', sortable: true },
    { key: 'closedAt', label: 'Closed', render: (v: unknown) => String(v || 'Active') },
    { key: 'openingBalance', label: 'Opening $', render: (v: unknown) => `$${v}` },
    { key: 'totalSales', label: 'Sales', render: (v: unknown) => `$${v}` },
    { key: 'totalTransactions', label: 'Transactions' },
    {
      key: 'status',
      label: 'Status',
      render: (v: unknown) => <Badge variant={v === 'open' ? 'success' : 'default'}>{String(v)}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Shifts</h1>
        <button onClick={() => setShowOpenDialog(true)} className="btn-primary">Open New Shift</button>
      </div>

      <DataTable columns={columns} data={mockShifts} />

      <Modal isOpen={showOpenDialog} onClose={() => setShowOpenDialog(false)} title="Open New Shift" size="sm">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Opening Balance ($)</label>
            <input type="number" defaultValue={500} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Notes</label>
            <textarea className="input-field" rows={2} placeholder="Optional notes..." />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowOpenDialog(false)} className="btn-ghost">Cancel</button>
            <button className="btn-primary">Open Shift</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
