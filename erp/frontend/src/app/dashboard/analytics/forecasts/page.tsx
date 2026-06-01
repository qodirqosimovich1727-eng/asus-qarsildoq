'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Chart } from '@/components/ui/Chart';

const forecastData = [
  { month: 'Aug', actual: 38000, forecast: null },
  { month: 'Sep', actual: 35000, forecast: null },
  { month: 'Oct', actual: 42000, forecast: null },
  { month: 'Nov', actual: 48000, forecast: null },
  { month: 'Dec', actual: 55000, forecast: null },
  { month: 'Jan', actual: 58000, forecast: 58000 },
  { month: 'Feb', actual: null, forecast: 62000 },
  { month: 'Mar', actual: null, forecast: 65000 },
  { month: 'Apr', actual: null, forecast: 68000 },
  { month: 'May', actual: null, forecast: 72000 },
];

export default function ForecastsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Sales Forecasts</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><p className="text-sm text-secondary-500">Projected Revenue (Q1)</p><p className="text-2xl font-bold text-primary-600 mt-1">$185,000</p><p className="text-xs text-success-600 mt-1">+15% vs last quarter</p></Card>
        <Card><p className="text-sm text-secondary-500">Growth Rate</p><p className="text-2xl font-bold text-success-600 mt-1">+5.2%</p><p className="text-xs text-secondary-500 mt-1">monthly avg</p></Card>
        <Card><p className="text-sm text-secondary-500">Confidence</p><p className="text-2xl font-bold mt-1">87%</p><p className="text-xs text-secondary-500 mt-1">based on trend analysis</p></Card>
      </div>

      <Card title="Revenue Forecast">
        <Chart
          type="line"
          data={forecastData.filter((d) => d.actual || d.forecast)}
          dataKeys={[
            { key: 'actual', color: '#3b82f6', name: 'Actual' },
            { key: 'forecast', color: '#f59e0b', name: 'Forecast' },
          ]}
          xAxisKey="month"
          height={350}
        />
      </Card>

      <Card title="Forecast Notes">
        <p className="text-sm text-secondary-600 dark:text-secondary-400">
          Forecasts are generated based on historical sales data, seasonal trends, and current growth rate.
          The model uses a weighted moving average with seasonal adjustment factors.
        </p>
      </Card>
    </div>
  );
}
