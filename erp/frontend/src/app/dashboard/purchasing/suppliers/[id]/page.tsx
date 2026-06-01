'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function SupplierDetailPage() {
  const params = useParams();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Global Parts Inc</h1>
        <button className="btn-secondary">Edit</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><p className="text-sm text-secondary-500">Total Orders</p><p className="text-2xl font-bold mt-1">28</p></Card>
        <Card><p className="text-sm text-secondary-500">Total Spent</p><p className="text-2xl font-bold mt-1">$45,200</p></Card>
        <Card><p className="text-sm text-secondary-500">Outstanding</p><p className="text-2xl font-bold text-danger-600 mt-1">$5,200</p></Card>
      </div>

      <Card title="Contact Information">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-secondary-500">Contact:</span> <span className="ml-2 font-medium">Mike Johnson</span></div>
          <div><span className="text-secondary-500">Email:</span> <span className="ml-2 font-medium">mike@globalparts.com</span></div>
          <div><span className="text-secondary-500">Phone:</span> <span className="ml-2 font-medium">+998901111111</span></div>
          <div><span className="text-secondary-500">Payment Terms:</span> <span className="ml-2 font-medium">Net 30</span></div>
        </div>
      </Card>

      <Card title="Order History">
        <table className="w-full text-sm">
          <thead><tr className="border-b dark:border-secondary-700"><th className="text-left py-2">Order #</th><th className="text-left py-2">Date</th><th className="text-left py-2">Total</th><th className="text-left py-2">Status</th></tr></thead>
          <tbody>
            <tr className="border-b dark:border-secondary-700"><td className="py-2">PO-028</td><td className="py-2">2024-01-15</td><td className="py-2">$3,200</td><td className="py-2"><Badge variant="warning">sent</Badge></td></tr>
            <tr className="border-b dark:border-secondary-700"><td className="py-2">PO-022</td><td className="py-2">2024-01-08</td><td className="py-2">$2,000</td><td className="py-2"><Badge variant="success">received</Badge></td></tr>
            <tr><td className="py-2">PO-015</td><td className="py-2">2023-12-20</td><td className="py-2">$4,500</td><td className="py-2"><Badge variant="success">received</Badge></td></tr>
          </tbody>
        </table>
      </Card>
    </div>
  );
}
