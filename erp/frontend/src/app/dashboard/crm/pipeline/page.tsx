'use client';

import React from 'react';
import { Badge } from '@/components/ui/Badge';

const stages = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'];

const mockDeals = [
  { id: '1', name: 'Tech Corp Deal', value: 5000, stage: 'New', assignee: 'John' },
  { id: '2', name: 'Digital Solutions', value: 12000, stage: 'Contacted', assignee: 'Jane' },
  { id: '3', name: 'Global Trade', value: 25000, stage: 'Qualified', assignee: 'Bob' },
  { id: '4', name: 'Innovation Hub', value: 8000, stage: 'Proposal', assignee: 'John' },
  { id: '5', name: 'StartUp Inc', value: 3500, stage: 'New', assignee: 'Jane' },
  { id: '6', name: 'MegaCorp', value: 50000, stage: 'Won', assignee: 'Bob' },
  { id: '7', name: 'Small Biz', value: 2000, stage: 'Lost', assignee: 'John' },
  { id: '8', name: 'Enterprise Co', value: 35000, stage: 'Qualified', assignee: 'Jane' },
];

const stageColor = (stage: string) => {
  switch (stage) { case 'New': return 'border-t-primary-400'; case 'Contacted': return 'border-t-warning-400'; case 'Qualified': return 'border-t-success-400'; case 'Proposal': return 'border-t-purple-400'; case 'Won': return 'border-t-success-600'; case 'Lost': return 'border-t-danger-400'; default: return ''; }
};

export default function PipelinePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Sales Pipeline</h1>
        <button className="btn-primary">Add Deal</button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {stages.map((stage) => {
          const deals = mockDeals.filter((d) => d.stage === stage);
          const total = deals.reduce((s, d) => s + d.value, 0);
          return (
            <div key={stage} className="flex-shrink-0 w-72">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">{stage}</h3>
                <Badge variant="default">{deals.length}</Badge>
              </div>
              <p className="text-sm text-secondary-500 mb-3">${total.toLocaleString()}</p>
              <div className="space-y-2">
                {deals.map((deal) => (
                  <div key={deal.id} className={`card !p-3 border-t-4 ${stageColor(stage)} cursor-grab hover:shadow-md transition-shadow`}>
                    <p className="font-medium text-sm text-secondary-900 dark:text-secondary-100">{deal.name}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-semibold text-primary-600">${deal.value.toLocaleString()}</span>
                      <span className="text-xs text-secondary-500">{deal.assignee}</span>
                    </div>
                  </div>
                ))}
                {deals.length === 0 && (
                  <div className="text-center py-6 text-sm text-secondary-400 border-2 border-dashed rounded-lg dark:border-secondary-600">
                    No deals
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
