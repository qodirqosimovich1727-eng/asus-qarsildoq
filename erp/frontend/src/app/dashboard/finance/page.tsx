'use client';

import React from 'react';
import { KPICard } from '@/components/ui/KPICard';
import { Card } from '@/components/ui/Card';
import { Chart } from '@/components/ui/Chart';
import { Badge } from '@/components/ui/Badge';

const cashFlowData = [
  { month: 'Jan', income: 45000, expense: 32000 },
  { month: 'Feb', income: 52000, expense: 35000 },
  { month: 'Mar', income: 48000, expense: 38000 },
  { month: 'Apr', income: 55000, expense: 33000 },
  { month: 'May', income: 62000, expense: 40000 },
  { month: 'Jun', income: 58000, expense: 36000 },
];

const categoryData = [
  { name: 'Sales', value: 65 },
  { name: 'Services', value: 20 },
  { name: 'Other', value: 15 },
];

export default function FinanceDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Finance Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total Balance" value="$125,400" change={8.5} icon="💰" />
        <KPICard label="Income (Month)" value="$58,000" change={12.3} icon="📈" />
        <KPICard label="Expenses (Month)" value="$36,000" change={-3.2} icon="📉" />
        <KPICard label="Overdue Debts" value="$8,200" change={-15.0} icon="⚠️" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Cash Flow" className="lg:col-span-2">
          <Chart
            type="bar"
            data={cashFlowData}
            dataKeys={[
              { key: 'income', color: '#22c55e', name: 'Income' },
              { key: 'expense', color: '#ef4444', name: 'Expenses' },
            ]}
            xAxisKey="month"
            height={280}
          />
        </Card>

        <Card title="Income Sources">
          <Chart type="pie" data={categoryData} dataKeys={[{ key: 'value', color: '' }]} xAxisKey="name" height={280} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Account Balances">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary-50 dark:bg-secondary-700/50">
              <div className="flex items-center gap-3">
                <span className="text-xl">🏦</span>
                <div><p className="font-medium">Main Account</p><p className="text-xs text-secondary-500">Bank Transfer</p></div>
              </div>
              <span className="font-bold text-lg">$85,400</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary-50 dark:bg-secondary-700/50">
              <div className="flex items-center gap-3">
                <span className="text-xl">💵</span>
                <div><p className="font-medium">Cash Register</p><p className="text-xs text-secondary-500">Cash</p></div>
              </div>
              <span className="font-bold text-lg">$12,500</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-secondary-50 dark:bg-secondary-700/50">
              <div className="flex items-center gap-3">
                <span className="text-xl">💳</span>
                <div><p className="font-medium">Payment Terminal</p><p className="text-xs text-secondary-500">Card</p></div>
              </div>
              <span className="font-bold text-lg">$27,500</span>
            </div>
          </div>
        </Card>

        <Card title="Overdue Debts">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-danger-50 dark:bg-danger-900/10">
              <div><p className="font-medium">Tech Corp</p><p className="text-xs text-secondary-500">Due: Jan 5, 2024</p></div>
              <div className="text-right"><p className="font-bold text-danger-600">$3,200</p><Badge variant="danger">10 days</Badge></div>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-warning-50 dark:bg-warning-900/10">
              <div><p className="font-medium">Global Parts Inc</p><p className="text-xs text-secondary-500">Due: Jan 10, 2024</p></div>
              <div className="text-right"><p className="font-bold text-warning-600">$5,000</p><Badge variant="warning">5 days</Badge></div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
