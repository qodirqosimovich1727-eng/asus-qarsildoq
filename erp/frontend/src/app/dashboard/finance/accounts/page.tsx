'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';

const mockAccounts = [
  { id: '1', name: 'Main Bank Account', type: 'bank', currency: 'USD', balance: 85400, isActive: true },
  { id: '2', name: 'Cash Register', type: 'cash', currency: 'USD', balance: 12500, isActive: true },
  { id: '3', name: 'Payment Terminal', type: 'card', currency: 'USD', balance: 27500, isActive: true },
  { id: '4', name: 'Digital Wallet', type: 'digital_wallet', currency: 'USD', balance: 5200, isActive: true },
];

export default function AccountsPage() {
  const [showTransfer, setShowTransfer] = useState(false);

  const totalBalance = mockAccounts.reduce((s, a) => s + a.balance, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Accounts</h1>
        <div className="flex gap-2">
          <button onClick={() => setShowTransfer(true)} className="btn-secondary">Transfer</button>
          <button className="btn-primary">Add Account</button>
        </div>
      </div>

      <Card>
        <p className="text-sm text-secondary-500">Total Balance</p>
        <p className="text-3xl font-bold text-secondary-900 dark:text-secondary-100">${totalBalance.toLocaleString()}</p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {mockAccounts.map((account) => (
          <Card key={account.id}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">{account.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge>{account.type}</Badge>
                  <span className="text-xs text-secondary-500">{account.currency}</span>
                </div>
              </div>
              <Badge variant={account.isActive ? 'success' : 'default'}>{account.isActive ? 'Active' : 'Inactive'}</Badge>
            </div>
            <p className="text-2xl font-bold mt-4">${account.balance.toLocaleString()}</p>
          </Card>
        ))}
      </div>

      <Modal isOpen={showTransfer} onClose={() => setShowTransfer(false)} title="Transfer Between Accounts" size="sm">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">From Account</label>
            <select className="input-field">
              {mockAccounts.map((a) => <option key={a.id} value={a.id}>{a.name} (${a.balance.toLocaleString()})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">To Account</label>
            <select className="input-field">
              {mockAccounts.map((a) => <option key={a.id} value={a.id}>{a.name} (${a.balance.toLocaleString()})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Amount</label>
            <input type="number" className="input-field" placeholder="0.00" step="0.01" />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowTransfer(false)} className="btn-ghost">Cancel</button>
            <button className="btn-primary">Transfer</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
