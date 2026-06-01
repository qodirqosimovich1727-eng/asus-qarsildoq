'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Chart } from '@/components/ui/Chart';

const cpuData = [
  { time: '10:00', usage: 35 },
  { time: '10:05', usage: 42 },
  { time: '10:10', usage: 38 },
  { time: '10:15', usage: 55 },
  { time: '10:20', usage: 48 },
  { time: '10:25', usage: 40 },
  { time: '10:30', usage: 45 },
];

const memoryData = [
  { time: '10:00', usage: 62 },
  { time: '10:05', usage: 64 },
  { time: '10:10', usage: 63 },
  { time: '10:15', usage: 68 },
  { time: '10:20', usage: 65 },
  { time: '10:25', usage: 66 },
  { time: '10:30', usage: 64 },
];

export default function MonitoringPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">System Monitoring</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><p className="text-sm text-secondary-500">CPU Usage</p><p className="text-2xl font-bold mt-1">45%</p><div className="mt-2 h-2 bg-secondary-200 rounded-full"><div className="h-full bg-primary-600 rounded-full" style={{ width: '45%' }} /></div></Card>
        <Card><p className="text-sm text-secondary-500">Memory</p><p className="text-2xl font-bold mt-1">64%</p><div className="mt-2 h-2 bg-secondary-200 rounded-full"><div className="h-full bg-warning-500 rounded-full" style={{ width: '64%' }} /></div></Card>
        <Card><p className="text-sm text-secondary-500">DB Connections</p><p className="text-2xl font-bold mt-1">42/100</p><div className="mt-2 h-2 bg-secondary-200 rounded-full"><div className="h-full bg-success-500 rounded-full" style={{ width: '42%' }} /></div></Card>
        <Card><p className="text-sm text-secondary-500">Queue Size</p><p className="text-2xl font-bold mt-1">128</p><div className="mt-2 h-2 bg-secondary-200 rounded-full"><div className="h-full bg-danger-500 rounded-full" style={{ width: '75%' }} /></div></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="CPU Usage (Last 30 min)">
          <Chart type="line" data={cpuData} dataKeys={[{ key: 'usage', color: '#3b82f6', name: 'CPU %' }]} xAxisKey="time" height={200} />
        </Card>
        <Card title="Memory Usage (Last 30 min)">
          <Chart type="line" data={memoryData} dataKeys={[{ key: 'usage', color: '#f59e0b', name: 'Memory %' }]} xAxisKey="time" height={200} />
        </Card>
      </div>

      <Card title="Recent Errors">
        <div className="space-y-2 text-sm">
          <div className="p-3 rounded-lg bg-danger-50 dark:bg-danger-900/10">
            <div className="flex justify-between"><span className="font-medium text-danger-700">TypeError: Cannot read property of undefined</span><span className="text-xs text-secondary-500">2 min ago</span></div>
            <p className="text-xs text-secondary-500 mt-1">at /api/v1/sales/create - Tenant: Acme Corp</p>
          </div>
          <div className="p-3 rounded-lg bg-warning-50 dark:bg-warning-900/10">
            <div className="flex justify-between"><span className="font-medium text-warning-700">Connection timeout to Redis</span><span className="text-xs text-secondary-500">15 min ago</span></div>
            <p className="text-xs text-secondary-500 mt-1">Redis connection pool exhausted - recovered after 2s</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
