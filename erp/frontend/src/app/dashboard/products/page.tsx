'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SearchInput } from '@/components/ui/SearchInput';
import { Badge } from '@/components/ui/Badge';
import { DataTable } from '@/components/ui/DataTable';

const mockProducts = [
  { id: '1', name: 'Widget A', sku: 'WDG-001', category: 'Electronics', price: 29.99, costPrice: 15.00, currentStock: 150, isActive: true },
  { id: '2', name: 'Gadget B', sku: 'GDG-002', category: 'Electronics', price: 49.99, costPrice: 25.00, currentStock: 5, isActive: true },
  { id: '3', name: 'Tool C', sku: 'TL-003', category: 'Hardware', price: 19.99, costPrice: 8.00, currentStock: 200, isActive: true },
  { id: '4', name: 'Part D', sku: 'PRT-004', category: 'Supplies', price: 9.99, costPrice: 4.00, currentStock: 3, isActive: false },
  { id: '5', name: 'Supply E', sku: 'SPL-005', category: 'Supplies', price: 14.99, costPrice: 7.00, currentStock: 500, isActive: true },
];

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const filtered = mockProducts.filter((p) => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.sku.toLowerCase().includes(search.toLowerCase())) return false;
    if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
    return true;
  });

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'sku', label: 'SKU' },
    { key: 'category', label: 'Category' },
    { key: 'price', label: 'Price', sortable: true, render: (v: unknown) => `$${Number(v).toFixed(2)}` },
    { key: 'currentStock', label: 'Stock', sortable: true },
    {
      key: 'isActive',
      label: 'Status',
      render: (v: unknown) => <Badge variant={v ? 'success' : 'default'}>{v ? 'Active' : 'Inactive'}</Badge>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Products</h1>
        <Link href="/dashboard/products/new" className="btn-primary">Add Product</Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchInput value={search} onChange={setSearch} placeholder="Search products..." className="w-64" />
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input-field !w-auto">
          <option value="all">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Hardware">Hardware</option>
          <option value="Supplies">Supplies</option>
        </select>
        <div className="flex rounded-lg border dark:border-secondary-700 overflow-hidden ml-auto">
          <button onClick={() => setViewMode('list')} className={`px-3 py-1.5 text-sm ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-secondary-800'}`}>
            List
          </button>
          <button onClick={() => setViewMode('grid')} className={`px-3 py-1.5 text-sm ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-secondary-800'}`}>
            Grid
          </button>
        </div>
      </div>

      {viewMode === 'list' ? (
        <DataTable
          columns={columns}
          data={filtered}
          onRowClick={(row) => window.location.href = `/dashboard/products/${row.id}`}
          selectedRows={selectedRows}
          onSelectionChange={setSelectedRows}
          bulkActions={
            <button className="btn-danger text-xs py-1 px-3">Delete Selected</button>
          }
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((product) => (
            <Link key={product.id} href={`/dashboard/products/${product.id}`} className="card hover:shadow-lg transition-shadow !p-4">
              <div className="aspect-square bg-secondary-100 dark:bg-secondary-700 rounded-lg mb-3 flex items-center justify-center text-3xl">
                📦
              </div>
              <h3 className="font-medium text-sm text-secondary-900 dark:text-secondary-100 truncate">{product.name}</h3>
              <p className="text-xs text-secondary-500 mt-0.5">{product.sku}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="font-bold text-primary-600">${product.price}</span>
                <span className="text-xs text-secondary-500">Stock: {product.currentStock}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
