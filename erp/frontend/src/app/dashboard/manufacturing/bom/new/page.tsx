'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';

export default function NewBomPage() {
  const router = useRouter();
  const [components, setComponents] = useState([{ name: '', quantity: 1, unitCost: 0 }]);

  const addComponent = () => setComponents([...components, { name: '', quantity: 1, unitCost: 0 }]);
  const removeComponent = (idx: number) => setComponents(components.filter((_, i) => i !== idx));
  const totalCost = components.reduce((s, c) => s + c.quantity * c.unitCost, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Create BOM</h1>
        <button onClick={() => router.back()} className="btn-ghost">Cancel</button>
      </div>

      <Card title="Product">
        <FormField label="Select Product" name="product" required>
          <select className="input-field">
            <option value="">Choose product...</option>
            <option value="1">Assembly X</option>
            <option value="2">Assembly Y</option>
            <option value="3">Custom Part Z</option>
          </select>
        </FormField>
      </Card>

      <Card title="Components" actions={<button onClick={addComponent} className="btn-secondary text-sm">Add Component</button>}>
        <div className="space-y-3">
          {components.map((comp, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-end">
              <div className="col-span-5">
                <label className="text-xs text-secondary-500">Material</label>
                <input value={comp.name} onChange={(e) => { const n = [...components]; n[idx].name = e.target.value; setComponents(n); }} className="input-field" placeholder="Component name" />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-secondary-500">Qty</label>
                <input type="number" value={comp.quantity} onChange={(e) => { const n = [...components]; n[idx].quantity = Number(e.target.value); setComponents(n); }} className="input-field" min={1} />
              </div>
              <div className="col-span-3">
                <label className="text-xs text-secondary-500">Unit Cost</label>
                <input type="number" value={comp.unitCost} onChange={(e) => { const n = [...components]; n[idx].unitCost = Number(e.target.value); setComponents(n); }} className="input-field" step="0.01" />
              </div>
              <div className="col-span-1 text-sm font-medium py-2">${(comp.quantity * comp.unitCost).toFixed(2)}</div>
              <div className="col-span-1"><button onClick={() => removeComponent(idx)} className="text-danger-500 p-2">✕</button></div>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t dark:border-secondary-700 flex justify-between font-bold">
          <span>Total Cost</span>
          <span>${totalCost.toFixed(2)}</span>
        </div>
      </Card>

      <button className="btn-primary py-2.5">Create BOM</button>
    </div>
  );
}
