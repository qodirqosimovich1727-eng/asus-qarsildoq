'use client';

import React from 'react';
import { KPICard } from '@/components/ui/KPICard';
import { Card } from '@/components/ui/Card';
import { Chart } from '@/components/ui/Chart';

const revenueData = [
  { month: 'Jul', mrr: 8500 },
  { month: 'Aug', mrr: 9200 },
  { month: 'Sep', mrr: 10100 },
  { month: 'Oct', mrr: 11500 },
  { month: 'Nov', mrr: 12800 },
  { month: 'Dec', mrr: 14200 },
  { month: 'Jan', mrr: 15500 },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">System Overview</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total Tenants" value="156" change={12} icon="🏢" />
        <KPICard label="Active Users" value="1,245" change={8.3} icon="👥" />
        <KPICard label="Monthly Revenue" value="$15,500" change={15.2} icon="💰" />
        <KPICard label="System Health" value="99.9%" change={0.1} icon="💚" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="MRR Growth">
          <Chart type="area" data={revenueData} dataKeys={[{ key: 'mrr', color: '#22c55e', name: 'MRR' }]} xAxisKey="month" height={250} />
        </Card>
        <Card title="System Status">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-success-50 dark:bg-success-900/10">
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-success-500 rounded-full" /><span className="font-medium">API Server</span></div>
              <span className="text-sm text-success-600">Healthy</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-success-50 dark:bg-success-900/10">
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-success-500 rounded-full" /><span className="font-medium">Database</span></div>
              <span className="text-sm text-success-600">Healthy</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-success-50 dark:bg-success-900/10">
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-success-500 rounded-full" /><span className="font-medium">Redis Cache</span></div>
              <span className="text-sm text-success-600">Healthy</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-warning-50 dark:bg-warning-900/10">
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-warning-500 rounded-full" /><span className="font-medium">Queue Worker</span></div>
              <span className="text-sm text-warning-600">High Load</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
