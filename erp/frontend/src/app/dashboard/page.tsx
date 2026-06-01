'use client';

import React from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store/auth-store';
import { KPICard } from '@/components/ui/KPICard';
import { Card } from '@/components/ui/Card';
import { Chart } from '@/components/ui/Chart';
import { Badge } from '@/components/ui/Badge';

const salesData = [
  { day: 'Mon', sales: 4200 },
  { day: 'Tue', sales: 3800 },
  { day: 'Wed', sales: 5100 },
  { day: 'Thu', sales: 4600 },
  { day: 'Fri', sales: 6200 },
  { day: 'Sat', sales: 7800 },
  { day: 'Sun', sales: 5400 },
];

const recentOrders = [
  { id: '1', receipt: 'ORD-001', customer: 'John Doe', total: 1250, status: 'completed', date: '2024-01-15' },
  { id: '2', receipt: 'ORD-002', customer: 'Jane Smith', total: 890, status: 'pending', date: '2024-01-15' },
  { id: '3', receipt: 'ORD-003', customer: 'Bob Wilson', total: 2100, status: 'completed', date: '2024-01-14' },
  { id: '4', receipt: 'ORD-004', customer: 'Alice Brown', total: 450, status: 'returned', date: '2024-01-14' },
  { id: '5', receipt: 'ORD-005', customer: 'Charlie Davis', total: 3200, status: 'completed', date: '2024-01-13' },
];

const lowStockItems = [
  { name: 'Widget A', current: 5, minimum: 20 },
  { name: 'Gadget B', current: 3, minimum: 15 },
  { name: 'Tool C', current: 8, minimum: 25 },
];

export default function DashboardPage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">
            Welcome back, {user?.firstName || 'User'}
          </h1>
          <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
            Here is what is happening with your business today.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/pos" className="btn-primary">New Sale</Link>
          <Link href="/dashboard/products/new" className="btn-secondary hidden sm:inline-flex">New Product</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total Revenue" value="$24,500" change={12.5} icon="💰" />
        <KPICard label="Orders Today" value="48" change={8.2} icon="📋" />
        <KPICard label="Products" value="1,245" change={3.1} icon="📦" />
        <KPICard label="Customers" value="892" change={5.7} icon="👥" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Sales (Last 7 Days)" className="lg:col-span-2">
          <Chart
            type="area"
            data={salesData}
            dataKeys={[{ key: 'sales', color: '#3b82f6', name: 'Sales' }]}
            xAxisKey="day"
            height={250}
          />
        </Card>

        <Card title="Low Stock Alerts">
          <div className="space-y-3">
            {lowStockItems.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-3 rounded-lg bg-danger-50 dark:bg-danger-900/10">
                <div>
                  <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">{item.name}</p>
                  <p className="text-xs text-secondary-500">Min: {item.minimum}</p>
                </div>
                <Badge variant="danger">{item.current} left</Badge>
              </div>
            ))}
            <Link href="/dashboard/warehouse/stock" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
              View all stock alerts &rarr;
            </Link>
          </div>
        </Card>
      </div>

      <Card title="Recent Orders" actions={
        <Link href="/dashboard/pos/sales" className="text-sm text-primary-600 hover:text-primary-700 font-medium">
          View all
        </Link>
      }>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-secondary-700">
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Receipt</th>
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Customer</th>
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Total</th>
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Status</th>
                <th className="text-left py-3 px-2 font-medium text-secondary-500">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b dark:border-secondary-700 last:border-0">
                  <td className="py-3 px-2 font-medium">{order.receipt}</td>
                  <td className="py-3 px-2">{order.customer}</td>
                  <td className="py-3 px-2">${order.total.toLocaleString()}</td>
                  <td className="py-3 px-2">
                    <Badge variant={order.status === 'completed' ? 'success' : order.status === 'pending' ? 'warning' : 'danger'}>
                      {order.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-2 text-secondary-500">{order.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
