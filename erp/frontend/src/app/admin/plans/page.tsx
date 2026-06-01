'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const plans = [
  { id: '1', name: 'Starter', price: 29, users: 5, modules: 'Basic', subscribers: 45, isActive: true },
  { id: '2', name: 'Professional', price: 99, users: 25, modules: 'All', subscribers: 82, isActive: true },
  { id: '3', name: 'Enterprise', price: 299, users: 'Unlimited', modules: 'All + Custom', subscribers: 29, isActive: true },
];

export default function PlansPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Subscription Plans</h1>
        <button className="btn-primary">Add Plan</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card key={plan.id}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-secondary-900 dark:text-secondary-100">{plan.name}</h3>
              <Badge variant={plan.isActive ? 'success' : 'default'}>{plan.isActive ? 'Active' : 'Inactive'}</Badge>
            </div>
            <p className="text-3xl font-bold text-primary-600">${plan.price}<span className="text-sm text-secondary-500">/month</span></p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-secondary-500">Users</span><span className="font-medium">{plan.users}</span></div>
              <div className="flex justify-between"><span className="text-secondary-500">Modules</span><span className="font-medium">{plan.modules}</span></div>
              <div className="flex justify-between"><span className="text-secondary-500">Subscribers</span><span className="font-medium">{plan.subscribers}</span></div>
              <div className="flex justify-between"><span className="text-secondary-500">Monthly Revenue</span><span className="font-medium">${plan.price * plan.subscribers}</span></div>
            </div>
            <button className="btn-secondary w-full mt-4">Edit Plan</button>
          </Card>
        ))}
      </div>
    </div>
  );
}
