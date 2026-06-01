'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Chart } from '@/components/ui/Chart';

export default function AnalyticsReportsPage() {
  const [reportType, setReportType] = useState('sales');
  const [dateRange, setDateRange] = useState('last_30_days');

  const salesData = [
    { date: 'Week 1', value: 12000 },
    { date: 'Week 2', value: 15000 },
    { date: 'Week 3', value: 13500 },
    { date: 'Week 4', value: 17500 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Custom Reports</h1>

      <Card>
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium mb-1.5">Report Type</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="input-field">
              <option value="sales">Sales Report</option>
              <option value="inventory">Inventory Report</option>
              <option value="customers">Customer Report</option>
              <option value="products">Product Performance</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Date Range</label>
            <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="input-field">
              <option value="last_7_days">Last 7 Days</option>
              <option value="last_30_days">Last 30 Days</option>
              <option value="last_90_days">Last 90 Days</option>
              <option value="this_year">This Year</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
          {dateRange === 'custom' && (
            <>
              <div><label className="block text-sm font-medium mb-1.5">From</label><input type="date" className="input-field" /></div>
              <div><label className="block text-sm font-medium mb-1.5">To</label><input type="date" className="input-field" /></div>
            </>
          )}
          <button className="btn-primary">Generate</button>
          <button className="btn-secondary">Export</button>
        </div>
      </Card>

      <Card title={`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`}>
        <Chart type="bar" data={salesData} dataKeys={[{ key: 'value', color: '#3b82f6', name: 'Value' }]} xAxisKey="date" height={350} />
      </Card>
    </div>
  );
}
