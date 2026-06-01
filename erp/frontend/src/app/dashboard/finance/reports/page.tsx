'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Chart } from '@/components/ui/Chart';

export default function FinanceReportsPage() {
  const [reportType, setReportType] = useState('profit_loss');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-01-31');

  const plData = [
    { category: 'Revenue', amount: 58000 },
    { category: 'COGS', amount: 25000 },
    { category: 'Gross Profit', amount: 33000 },
    { category: 'Operating Exp.', amount: 15000 },
    { category: 'Net Profit', amount: 18000 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Financial Reports</h1>

      <Card>
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium mb-1.5">Report Type</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="input-field">
              <option value="profit_loss">Profit & Loss</option>
              <option value="cash_flow">Cash Flow Statement</option>
              <option value="balance_sheet">Balance Sheet</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Start Date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">End Date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="input-field" />
          </div>
          <button className="btn-primary">Generate</button>
          <button className="btn-secondary">Export PDF</button>
          <button className="btn-secondary">Export Excel</button>
        </div>
      </Card>

      {reportType === 'profit_loss' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Profit & Loss Statement">
            <table className="w-full text-sm">
              <tbody>
                {plData.map((row, idx) => (
                  <tr key={idx} className={`border-b dark:border-secondary-700 ${row.category === 'Net Profit' || row.category === 'Gross Profit' ? 'font-bold' : ''}`}>
                    <td className="py-2">{row.category}</td>
                    <td className="py-2 text-right">${row.amount.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <Card title="Visual Breakdown">
            <Chart type="bar" data={plData} dataKeys={[{ key: 'amount', color: '#3b82f6' }]} xAxisKey="category" height={250} />
          </Card>
        </div>
      )}
    </div>
  );
}
