'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function CustomerDetailPage() {
  const params = useParams();
  const [activeTab, setActiveTab] = useState<'info' | 'purchases' | 'interactions' | 'loyalty'>('info');

  const customer = {
    id: params.id,
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '+998901234567',
    address: '123 Main St, Tashkent',
    segment: 'vip',
    loyaltyPoints: 2500,
    totalSpent: 15000,
    totalPurchases: 45,
    lastPurchaseDate: '2024-01-15',
    tags: ['wholesale', 'priority'],
    notes: 'Prefers email contact. VIP since 2022.',
    createdAt: '2022-03-15',
  };

  const tabs = ['info', 'purchases', 'interactions', 'loyalty'] as const;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary-600 flex items-center justify-center text-white text-xl font-bold">
            {customer.firstName[0]}{customer.lastName[0]}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">
              {customer.firstName} {customer.lastName}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="warning">{customer.segment}</Badge>
              {customer.tags.map((tag) => <Badge key={tag} variant="default">{tag}</Badge>)}
            </div>
          </div>
        </div>
        <button className="btn-secondary">Edit</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card><p className="text-sm text-secondary-500">Total Spent</p><p className="text-2xl font-bold">${customer.totalSpent.toLocaleString()}</p></Card>
        <Card><p className="text-sm text-secondary-500">Orders</p><p className="text-2xl font-bold">{customer.totalPurchases}</p></Card>
        <Card><p className="text-sm text-secondary-500">Loyalty Points</p><p className="text-2xl font-bold">{customer.loyaltyPoints}</p></Card>
        <Card><p className="text-sm text-secondary-500">Customer Since</p><p className="text-2xl font-bold">{customer.createdAt}</p></Card>
      </div>

      <div className="border-b dark:border-secondary-700">
        <nav className="flex gap-6">
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`pb-3 text-sm font-medium border-b-2 capitalize transition-colors ${activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-secondary-500'}`}>{tab}</button>
          ))}
        </nav>
      </div>

      {activeTab === 'info' && (
        <Card>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-secondary-500">Email:</span> <span className="ml-2 font-medium">{customer.email}</span></div>
            <div><span className="text-secondary-500">Phone:</span> <span className="ml-2 font-medium">{customer.phone}</span></div>
            <div><span className="text-secondary-500">Address:</span> <span className="ml-2 font-medium">{customer.address}</span></div>
            <div><span className="text-secondary-500">Last Purchase:</span> <span className="ml-2 font-medium">{customer.lastPurchaseDate}</span></div>
            <div className="col-span-2"><span className="text-secondary-500">Notes:</span> <span className="ml-2">{customer.notes}</span></div>
          </div>
        </Card>
      )}

      {activeTab === 'purchases' && (
        <Card title="Purchase History">
          <table className="w-full text-sm">
            <thead><tr className="border-b dark:border-secondary-700"><th className="text-left py-2">Date</th><th className="text-left py-2">Receipt</th><th className="text-left py-2">Total</th><th className="text-left py-2">Status</th></tr></thead>
            <tbody>
              <tr className="border-b dark:border-secondary-700"><td className="py-2">2024-01-15</td><td className="py-2">RCP-045</td><td className="py-2">$250.00</td><td className="py-2"><Badge variant="success">completed</Badge></td></tr>
              <tr className="border-b dark:border-secondary-700"><td className="py-2">2024-01-10</td><td className="py-2">RCP-038</td><td className="py-2">$180.50</td><td className="py-2"><Badge variant="success">completed</Badge></td></tr>
              <tr><td className="py-2">2024-01-03</td><td className="py-2">RCP-025</td><td className="py-2">$95.00</td><td className="py-2"><Badge variant="success">completed</Badge></td></tr>
            </tbody>
          </table>
        </Card>
      )}

      {activeTab === 'interactions' && (
        <Card title="Interactions">
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-secondary-50 dark:bg-secondary-700/50">
              <div className="flex justify-between"><span className="font-medium">Follow-up call</span><span className="text-xs text-secondary-500">Jan 12, 2024</span></div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">Discussed upcoming promotion. Customer interested in bulk order.</p>
            </div>
            <div className="p-3 rounded-lg bg-secondary-50 dark:bg-secondary-700/50">
              <div className="flex justify-between"><span className="font-medium">Email - Invoice sent</span><span className="text-xs text-secondary-500">Jan 10, 2024</span></div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 mt-1">Monthly invoice #INV-2024-001 sent via email.</p>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'loyalty' && (
        <Card title="Loyalty Points History">
          <table className="w-full text-sm">
            <thead><tr className="border-b dark:border-secondary-700"><th className="text-left py-2">Date</th><th className="text-left py-2">Type</th><th className="text-left py-2">Points</th><th className="text-left py-2">Balance</th></tr></thead>
            <tbody>
              <tr className="border-b dark:border-secondary-700"><td className="py-2">2024-01-15</td><td className="py-2"><Badge variant="success">Earned</Badge></td><td className="py-2 text-success-600">+250</td><td className="py-2">2500</td></tr>
              <tr className="border-b dark:border-secondary-700"><td className="py-2">2024-01-10</td><td className="py-2"><Badge variant="success">Earned</Badge></td><td className="py-2 text-success-600">+180</td><td className="py-2">2250</td></tr>
              <tr><td className="py-2">2024-01-05</td><td className="py-2"><Badge variant="danger">Redeemed</Badge></td><td className="py-2 text-danger-600">-500</td><td className="py-2">2070</td></tr>
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
