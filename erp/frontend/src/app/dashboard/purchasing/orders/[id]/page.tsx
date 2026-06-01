'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function PurchaseOrderDetailPage() {
  const params = useParams();

  const order = {
    id: params.id,
    orderNumber: 'PO-001',
    supplierName: 'Global Parts Inc',
    status: 'sent',
    total: 3200,
    expectedDate: '2024-01-20',
    createdAt: '2024-01-15',
    items: [
      { name: 'Widget A', quantity: 100, unitPrice: 15.00, total: 1500 },
      { name: 'Gadget B', quantity: 50, unitPrice: 25.00, total: 1250 },
      { name: 'Part D', quantity: 100, unitPrice: 4.50, total: 450 },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">{order.orderNumber}</h1>
          <p className="text-sm text-secondary-500 mt-1">{order.supplierName}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="info" size="md">{order.status}</Badge>
          <button className="btn-primary">Receive Items</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card><p className="text-sm text-secondary-500">Total</p><p className="text-2xl font-bold mt-1">${order.total.toLocaleString()}</p></Card>
        <Card><p className="text-sm text-secondary-500">Items</p><p className="text-2xl font-bold mt-1">{order.items.length}</p></Card>
        <Card><p className="text-sm text-secondary-500">Expected</p><p className="text-2xl font-bold mt-1">{order.expectedDate}</p></Card>
        <Card><p className="text-sm text-secondary-500">Created</p><p className="text-2xl font-bold mt-1">{order.createdAt}</p></Card>
      </div>

      <Card title="Order Items">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b dark:border-secondary-700">
              <th className="text-left py-2 font-medium text-secondary-500">Product</th>
              <th className="text-right py-2 font-medium text-secondary-500">Qty</th>
              <th className="text-right py-2 font-medium text-secondary-500">Unit Price</th>
              <th className="text-right py-2 font-medium text-secondary-500">Total</th>
              <th className="text-right py-2 font-medium text-secondary-500">Received</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, idx) => (
              <tr key={idx} className="border-b dark:border-secondary-700">
                <td className="py-2">{item.name}</td>
                <td className="py-2 text-right">{item.quantity}</td>
                <td className="py-2 text-right">${item.unitPrice.toFixed(2)}</td>
                <td className="py-2 text-right font-medium">${item.total.toFixed(2)}</td>
                <td className="py-2 text-right">
                  <input type="number" className="input-field !w-20 !py-1 text-right text-sm" defaultValue={0} max={item.quantity} min={0} />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 dark:border-secondary-600">
              <td colSpan={3} className="py-3 text-right font-bold">Grand Total:</td>
              <td className="py-3 text-right font-bold">${order.total.toFixed(2)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </Card>
    </div>
  );
}
