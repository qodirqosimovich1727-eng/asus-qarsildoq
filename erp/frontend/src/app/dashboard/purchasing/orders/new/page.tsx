'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';

interface OrderItem {
  productName: string;
  quantity: number;
  unitPrice: number;
}

export default function NewPurchaseOrderPage() {
  const router = useRouter();
  const [items, setItems] = useState<OrderItem[]>([{ productName: '', quantity: 1, unitPrice: 0 }]);

  const addItem = () => setItems([...items, { productName: '', quantity: 1, unitPrice: 0 }]);
  const removeItem = (idx: number) => setItems(items.filter((_, i) => i !== idx));

  const total = items.reduce((s, item) => s + item.quantity * item.unitPrice, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">New Purchase Order</h1>
        <button onClick={() => router.back()} className="btn-ghost">Cancel</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Order Details">
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Supplier" name="supplier" required>
                <select className="input-field">
                  <option value="">Select supplier...</option>
                  <option value="1">Global Parts Inc</option>
                  <option value="2">Tech Components</option>
                  <option value="3">Industrial Supply Co</option>
                </select>
              </FormField>
              <FormField label="Expected Delivery" name="expectedDate" required>
                <input type="date" className="input-field" />
              </FormField>
            </div>
          </Card>

          <Card title="Items" actions={<button onClick={addItem} className="btn-secondary text-sm">Add Item</button>}>
            <div className="space-y-3">
              {items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-5">
                    <label className="text-xs text-secondary-500">Product</label>
                    <input value={item.productName} onChange={(e) => { const newItems = [...items]; newItems[idx].productName = e.target.value; setItems(newItems); }} className="input-field" placeholder="Product name" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs text-secondary-500">Qty</label>
                    <input type="number" value={item.quantity} onChange={(e) => { const newItems = [...items]; newItems[idx].quantity = Number(e.target.value); setItems(newItems); }} className="input-field" min={1} />
                  </div>
                  <div className="col-span-3">
                    <label className="text-xs text-secondary-500">Unit Price</label>
                    <input type="number" value={item.unitPrice} onChange={(e) => { const newItems = [...items]; newItems[idx].unitPrice = Number(e.target.value); setItems(newItems); }} className="input-field" step="0.01" />
                  </div>
                  <div className="col-span-1 text-right font-medium text-sm py-2">
                    ${(item.quantity * item.unitPrice).toFixed(2)}
                  </div>
                  <div className="col-span-1">
                    <button onClick={() => removeItem(idx)} className="text-danger-500 hover:text-danger-700 text-sm p-2">✕</button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Summary">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-secondary-500">Items</span>
                <span>{items.length}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t dark:border-secondary-700 pt-3">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </Card>

          <Card title="Notes">
            <textarea className="input-field" rows={3} placeholder="Order notes..." />
          </Card>

          <div className="space-y-2">
            <button className="btn-primary w-full py-2.5">Create Order</button>
            <button className="btn-secondary w-full py-2.5">Save as Draft</button>
          </div>
        </div>
      </div>
    </div>
  );
}
