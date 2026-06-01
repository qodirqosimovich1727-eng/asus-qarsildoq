'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { SearchInput } from '@/components/ui/SearchInput';

const mockWarehouses = [
  { id: '1', name: 'Main Warehouse', address: '123 Main St', type: 'main', managerId: '1', managerName: 'John Manager', isActive: true, totalProducts: 450, totalStock: 12500 },
  { id: '2', name: 'Branch Office', address: '456 Branch Ave', type: 'branch', managerId: '2', managerName: 'Jane Lead', isActive: true, totalProducts: 120, totalStock: 3200 },
  { id: '3', name: 'Transit Depot', address: '789 Transit Rd', type: 'transit', managerId: '3', managerName: 'Bob Logistics', isActive: true, totalProducts: 80, totalStock: 890 },
];

export default function WarehousePage() {
  const [search, setSearch] = useState('');

  const filtered = mockWarehouses.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Warehouses</h1>
        <button className="btn-primary">Add Warehouse</button>
      </div>

      <SearchInput value={search} onChange={setSearch} placeholder="Search warehouses..." className="max-w-sm" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((warehouse) => (
          <Link key={warehouse.id} href={`/dashboard/warehouse/${warehouse.id}`} className="card hover:shadow-lg transition-shadow group">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-secondary-900 dark:text-secondary-100 group-hover:text-primary-600 transition-colors">
                  {warehouse.name}
                </h3>
                <p className="text-sm text-secondary-500 mt-0.5">{warehouse.address}</p>
              </div>
              <Badge variant={warehouse.isActive ? 'success' : 'default'}>{warehouse.type}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-3 border-t dark:border-secondary-700">
              <div>
                <p className="text-xs text-secondary-500">Products</p>
                <p className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                  {warehouse.totalProducts}
                </p>
              </div>
              <div>
                <p className="text-xs text-secondary-500">Total Stock</p>
                <p className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                  {warehouse.totalStock?.toLocaleString()}
                </p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t dark:border-secondary-700">
              <p className="text-xs text-secondary-500">Manager: {warehouse.managerName}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
