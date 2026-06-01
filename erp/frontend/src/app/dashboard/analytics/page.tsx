'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Chart } from '@/components/ui/Chart';
import { KPICard } from '@/components/ui/KPICard';

const revenueData = [
  { month: 'Jul', revenue: 32000 },
  { month: 'Aug', revenue: 38000 },
  { month: 'Sep', revenue: 35000 },
  { month: 'Oct', revenue: 42000 },
  { month: 'Nov', revenue: 48000 },
  { month: 'Dec', revenue: 55000 },
  { month: 'Jan', revenue: 58000 },
];

const topProducts = [
  { name: 'Widget A', sales: 450 },
  { name: 'Gadget B', sales: 380 },
  { name: 'Tool C', sales: 320 },
  { name: 'Part D', sales: 280 },
  { name: 'Supply E', sales: 250 },
];

const customerGrowth = [
  { month: 'Jul', customers: 650 },
  { month: 'Aug', customers: 680 },
  { month: 'Sep', customers: 720 },
  { month: 'Oct', customers: 760 },
  { month: 'Nov', customers: 810 },
  { month: 'Dec', customers: 850 },
  { month: 'Jan', customers: 892 },
];

const categoryDist = [
  { name: 'Electronics', value: 35 },
  { name: 'Hardware', value: 25 },
  { name: 'Supplies', value: 20 },
  { name: 'Food & Drink', value: 15 },
  { name: 'Other', value: 5 },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Analytics Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Revenue Growth" value="+18%" change={18} icon="📈" />
        <KPICard label="Customer Retention" value="94%" change={2.1} icon="🔄" />
        <KPICard label="Avg Order Value" value="$85" change={5.4} icon="🛒" />
        <KPICard label="Conversion Rate" value="3.2%" change={0.8} icon="🎯" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Revenue Trend">
          <Chart type="area" data={revenueData} dataKeys={[{ key: 'revenue', color: '#3b82f6', name: 'Revenue' }]} xAxisKey="month" height={280} />
        </Card>
        <Card title="Top Products">
          <Chart type="bar" data={topProducts} dataKeys={[{ key: 'sales', color: '#22c55e', name: 'Sales' }]} xAxisKey="name" height={280} />
        </Card>
        <Card title="Customer Growth">
          <Chart type="line" data={customerGrowth} dataKeys={[{ key: 'customers', color: '#8b5cf6', name: 'Customers' }]} xAxisKey="month" height={280} />
        </Card>
        <Card title="Category Distribution">
          <Chart type="pie" data={categoryDist} dataKeys={[{ key: 'value', color: '' }]} xAxisKey="name" height={280} />
        </Card>
      </div>
    </div>
  );
}
