'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const stages = ['Material Prep', 'Assembly', 'Quality Check', 'Packaging', 'Complete'];

export default function ManufacturingOrderDetailPage() {
  const params = useParams();
  const currentStage = 2;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">MO-001</h1>
          <p className="text-sm text-secondary-500">Assembly X - 50 units</p>
        </div>
        <Badge variant="info" size="md">In Progress</Badge>
      </div>

      <Card title="Production Progress">
        <div className="flex items-center gap-2 overflow-x-auto py-4">
          {stages.map((stage, idx) => (
            <div key={stage} className="flex items-center">
              <div className={`flex flex-col items-center ${idx <= currentStage ? '' : 'opacity-50'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${idx < currentStage ? 'bg-success-500 text-white' : idx === currentStage ? 'bg-primary-600 text-white' : 'bg-secondary-200 dark:bg-secondary-700'}`}>
                  {idx < currentStage ? '✓' : idx + 1}
                </div>
                <span className="text-xs mt-2 whitespace-nowrap">{stage}</span>
              </div>
              {idx < stages.length - 1 && (
                <div className={`w-12 h-0.5 mx-1 ${idx < currentStage ? 'bg-success-500' : 'bg-secondary-200 dark:bg-secondary-700'}`} />
              )}
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card><p className="text-sm text-secondary-500">Quantity</p><p className="text-2xl font-bold">50</p></Card>
        <Card><p className="text-sm text-secondary-500">Completed</p><p className="text-2xl font-bold text-success-600">30</p></Card>
        <Card><p className="text-sm text-secondary-500">Start Date</p><p className="text-2xl font-bold">Jan 10</p></Card>
        <Card><p className="text-sm text-secondary-500">Expected</p><p className="text-2xl font-bold">Jan 20</p></Card>
      </div>

      <Card title="Components Used">
        <table className="w-full text-sm">
          <thead><tr className="border-b dark:border-secondary-700"><th className="text-left py-2">Component</th><th className="text-right py-2">Required</th><th className="text-right py-2">Used</th><th className="text-right py-2">Remaining</th></tr></thead>
          <tbody>
            <tr className="border-b dark:border-secondary-700"><td className="py-2">Steel Plate</td><td className="py-2 text-right">100</td><td className="py-2 text-right">60</td><td className="py-2 text-right">40</td></tr>
            <tr className="border-b dark:border-secondary-700"><td className="py-2">Bolt Set</td><td className="py-2 text-right">200</td><td className="py-2 text-right">120</td><td className="py-2 text-right">80</td></tr>
            <tr><td className="py-2">Wiring Kit</td><td className="py-2 text-right">50</td><td className="py-2 text-right">30</td><td className="py-2 text-right">20</td></tr>
          </tbody>
        </table>
      </Card>
    </div>
  );
}
