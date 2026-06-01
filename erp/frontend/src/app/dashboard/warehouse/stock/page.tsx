'use client';

import React, { useState } from 'react';
import { DataTable } from '@/components/ui/DataTable';
import { SearchInput } from '@/components/ui/SearchInput';
import { Badge } from '@/components/ui/Badge';

const mockStockLevels = [
  { id: '1', productName: 'Widget A', productSku: 'WDG-001', warehouseName: 'Main', quantity: 150, reservedQuantity: 10, availableQuantity: 140, status: 'normal' },
  { id: '2', productName: 'Gadget B', productSku: 'GDG-002', warehouseName: 'Main', quantity: 5, reservedQuantity: 2, availableQuantity: 3, status: 'low' },
  { id: '3', productName: 'Tool C', productSku: 'TL-003', warehouseName: 'Branch', quantity: 200, reservedQuantity: 30, availableQuantity: 170, status: 'normal' },
  { id: '4', productName: 'Part D', productSku: 'PRT-004', warehouseName: 'Main', quantity: 3, reservedQuantity: 0, availableQuantity: 3, status: 'critical' },
  { id: '5', productName: 'Supply E', productSku: 'SPL-005', warehouseName: 'Transit', quantity: 500, reservedQuantity: 100, availableQuantity: 400, status: 'normal' },
];

export default function StockPage() {
  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  const filtered = mockStockLevels.filter((s) => {
    if (search && !s.productName.toLowerCase().includes(search.toLowerCase())) return false;
    if (warehouseFilter !== 'all' && s.warehouseName !== warehouseFilter) return false;
    if (stockFilter === 'low' && s.status === 'normal') return false;
    return true;
  });

  const columns = [
    { key: 'productName', label: 'Product', sortable: true },
    { key: 'productSku', label: 'SKU' },
    { key: 'warehouseName', label: 'Warehouse' },
    { key: 'quantity', label: 'Quantity', sortable: true },
    { key: 'reservedQuantity', label: 'Reserved' },
    { key: 'availableQuantity', label: 'Available', sortable: true },
    {
      key: 'status',
      label: 'Status',
      render: (value: unknown) => (
        <Badge variant={value === 'normal' ? 'success' : value === 'low' ? 'warning' : 'danger'}>
          {String(value)}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Stock Levels</h1>

      <div className="flex flex-wrap gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search products..." className="w-64" />
        <select
          value={warehouseFilter}
          onChange={(e) => setWarehouseFilter(e.target.value)}
          className="input-field !w-auto"
        >
          <option value="all">All Warehouses</option>
          <option value="Main">Main</option>
          <option value="Branch">Branch</option>
          <option value="Transit">Transit</option>
        </select>
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="input-field !w-auto"
        >
          <option value="all">All Stock</option>
          <option value="low">Low Stock Only</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} />
    </div>
  );
}
