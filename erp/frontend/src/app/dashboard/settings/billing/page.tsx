'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function BillingSettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Billing</h1>

      <Card title="Current Plan">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-secondary-900 dark:text-secondary-100">Professional</h3>
            <p className="text-sm text-secondary-500 mt-1">$99/month - Up to 25 users, all modules</p>
            <Badge variant="success" className="mt-2">Active</Badge>
          </div>
          <button className="btn-primary">Upgrade Plan</button>
        </div>
      </Card>

      <Card title="Available Plans">
        <div className="grid grid-cols-3 gap-4">
          <div className="border rounded-lg p-4 dark:border-secondary-700">
            <h4 className="font-bold">Starter</h4>
            <p className="text-2xl font-bold mt-2">$29<span className="text-sm text-secondary-500">/mo</span></p>
            <ul className="mt-3 space-y-1 text-sm text-secondary-600 dark:text-secondary-400">
              <li>5 users</li><li>Basic modules</li><li>Email support</li>
            </ul>
          </div>
          <div className="border-2 border-primary-600 rounded-lg p-4">
            <h4 className="font-bold text-primary-600">Professional</h4>
            <p className="text-2xl font-bold mt-2">$99<span className="text-sm text-secondary-500">/mo</span></p>
            <ul className="mt-3 space-y-1 text-sm text-secondary-600 dark:text-secondary-400">
              <li>25 users</li><li>All modules</li><li>Priority support</li>
            </ul>
            <Badge variant="info" className="mt-2">Current</Badge>
          </div>
          <div className="border rounded-lg p-4 dark:border-secondary-700">
            <h4 className="font-bold">Enterprise</h4>
            <p className="text-2xl font-bold mt-2">$299<span className="text-sm text-secondary-500">/mo</span></p>
            <ul className="mt-3 space-y-1 text-sm text-secondary-600 dark:text-secondary-400">
              <li>Unlimited users</li><li>Custom modules</li><li>Dedicated support</li>
            </ul>
          </div>
        </div>
      </Card>

      <Card title="Payment History">
        <table className="w-full text-sm">
          <thead><tr className="border-b dark:border-secondary-700"><th className="text-left py-2">Date</th><th className="text-left py-2">Description</th><th className="text-right py-2">Amount</th><th className="text-left py-2">Status</th></tr></thead>
          <tbody>
            <tr className="border-b dark:border-secondary-700"><td className="py-2">2024-01-01</td><td className="py-2">Professional Plan</td><td className="py-2 text-right">$99.00</td><td className="py-2"><Badge variant="success">Paid</Badge></td></tr>
            <tr className="border-b dark:border-secondary-700"><td className="py-2">2023-12-01</td><td className="py-2">Professional Plan</td><td className="py-2 text-right">$99.00</td><td className="py-2"><Badge variant="success">Paid</Badge></td></tr>
            <tr><td className="py-2">2023-11-01</td><td className="py-2">Professional Plan</td><td className="py-2 text-right">$99.00</td><td className="py-2"><Badge variant="success">Paid</Badge></td></tr>
          </tbody>
        </table>
      </Card>
    </div>
  );
}
