'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';

const mockStock = [
  { id: '1', productName: 'Widget A', productSku: 'WDG-001', quantity: 150, reservedQuantity: 10, availableQuantity: 140, batchNumber: 'B001' },
  { id: '2', productName: 'Gadget B', productSku: 'GDG-002', quantity: 85, reservedQuantity: 5, availableQuantity: 80, batchNumber: 'B002' },
  { id: '3', productName: 'Tool C', productSku: 'TL-003', quantity: 200, reservedQuantity: 30, availableQuantity: 170, batchNumber: 'B003' },
  { id: '4', productName: 'Part D', productSku: 'PRT-004', quantity: 45, reservedQuantity: 0, availableQuantity: 45, batchNumber: 'B004' },
];

const mockMovements = [
  { id: '1', type: 'in', productName: 'Widget A', quantity: 50, reason: 'Purchase order received', createdAt: '2024-01-15' },
  { id: '2', type: 'out', productName: 'Gadget B', quantity: 10, reason: 'Sales order', createdAt: '2024-01-14' },
  { id: '3', type: 'transfer', productName: 'Tool C', quantity: 20, reason: 'Transfer to branch', createdAt: '2024-01-13' },
];

export default function WarehouseDetailPage() {
  const params = useParams();
  const [activeTab, setActiveTab] = useState<'stock' | 'movements'>('stock');
  const [search, setSearch] = useState('');

  const stockColumns = [
    { key: 'productName', label: 'Product', sortable: true },
    { key: 'productSku', label: 'SKU' },
    { key: 'quantity', label: 'Quantity', sortable: true },
    { key: 'reservedQuantity', label: 'Reserved' },
    { key: 'availableQuantity', label: 'Available', sortable: true },
    { key: 'batchNumber', label: 'Batch' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">
            Main Warehouse
          </h1>
          <p className="text-sm text-secondary-500 mt-1">ID: {params.id}</p>
        </div>
        <button className="btn-primary">Add Stock</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-sm text-secondary-500">Total Products</p>
          <p className="text-2xl font-bold mt-1">450</p>
        </Card>
        <Card>
          <p className="text-sm text-secondary-500">Total Stock</p>
          <p className="text-2xl font-bold mt-1">12,500</p>
        </Card>
        <Card>
          <p className="text-sm text-secondary-500">Low Stock Items</p>
          <p className="text-2xl font-bold text-danger-600 mt-1">3</p>
        </Card>
      </div>

      <div className="border-b dark:border-secondary-700">
        <nav className="flex gap-6">
          <button
            onClick={() => setActiveTab('stock')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'stock' ? 'border-primary-600 text-primary-600' : 'border-transparent text-secondary-500 hover:text-secondary-700'}`}
          >
            Stock
          </button>
          <button
            onClick={() => setActiveTab('movements')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'movements' ? 'border-primary-600 text-primary-600' : 'border-transparent text-secondary-500 hover:text-secondary-700'}`}
          >
            Movements
          </button>
        </nav>
      </div>

      {activeTab === 'stock' && (
        <div className="space-y-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Search products..." className="max-w-sm" />
          <DataTable columns={stockColumns} data={mockStock} />
        </div>
      )}

      {activeTab === 'movements' && (
        <div className="space-y-3">
          {mockMovements.map((m) => (
            <div key={m.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge variant={m.type === 'in' ? 'success' : m.type === 'out' ? 'danger' : 'info'}>
                  {m.type}
                </Badge>
                <div>
                  <p className="font-medium text-secondary-900 dark:text-secondary-100">{m.productName}</p>
                  <p className="text-sm text-secondary-500">{m.reason}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold">{m.type === 'out' ? '-' : '+'}{m.quantity}</p>
                <p className="text-xs text-secondary-500">{m.createdAt}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
