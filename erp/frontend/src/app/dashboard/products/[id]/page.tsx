'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { FormField } from '@/components/ui/FormField';

export default function ProductDetailPage() {
  const params = useParams();
  const [activeTab, setActiveTab] = useState<'general' | 'variants' | 'stock' | 'history'>('general');
  const [isEditing, setIsEditing] = useState(false);

  const product = {
    id: params.id,
    name: 'Widget A',
    sku: 'WDG-001',
    barcode: '1234567890123',
    description: 'High-quality widget for industrial use',
    category: 'Electronics',
    unit: 'pcs',
    price: 29.99,
    costPrice: 15.00,
    taxRate: 12,
    isActive: true,
    minStock: 20,
    maxStock: 500,
    currentStock: 150,
  };

  const tabs = ['general', 'variants', 'stock', 'history'] as const;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">{product.name}</h1>
          <p className="text-sm text-secondary-500 mt-1">SKU: {product.sku}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setIsEditing(!isEditing)} className="btn-secondary">
            {isEditing ? 'Cancel' : 'Edit'}
          </button>
          {isEditing && <button className="btn-primary">Save Changes</button>}
        </div>
      </div>

      <div className="border-b dark:border-secondary-700">
        <nav className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors capitalize ${activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-secondary-500 hover:text-secondary-700'}`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === 'general' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Name" name="name">
                <input defaultValue={product.name} className="input-field" disabled={!isEditing} />
              </FormField>
              <FormField label="SKU" name="sku">
                <input defaultValue={product.sku} className="input-field" disabled={!isEditing} />
              </FormField>
              <FormField label="Barcode" name="barcode">
                <input defaultValue={product.barcode} className="input-field" disabled={!isEditing} />
              </FormField>
              <FormField label="Category" name="category">
                <input defaultValue={product.category} className="input-field" disabled={!isEditing} />
              </FormField>
              <FormField label="Unit" name="unit">
                <input defaultValue={product.unit} className="input-field" disabled={!isEditing} />
              </FormField>
              <FormField label="Tax Rate (%)" name="taxRate">
                <input type="number" defaultValue={product.taxRate} className="input-field" disabled={!isEditing} />
              </FormField>
              <div className="col-span-2">
                <FormField label="Description" name="description">
                  <textarea defaultValue={product.description} className="input-field" rows={3} disabled={!isEditing} />
                </FormField>
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            <Card>
              <h4 className="font-medium mb-3">Pricing</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-500">Selling Price</span>
                  <span className="font-semibold">${product.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-500">Cost Price</span>
                  <span className="font-semibold">${product.costPrice}</span>
                </div>
                <div className="flex justify-between border-t pt-2 dark:border-secondary-700">
                  <span className="text-sm text-secondary-500">Margin</span>
                  <span className="font-semibold text-success-600">
                    {((1 - product.costPrice / product.price) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </Card>
            <Card>
              <h4 className="font-medium mb-3">Stock</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-500">Current</span>
                  <span className="font-semibold">{product.currentStock}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-500">Minimum</span>
                  <span className="font-semibold">{product.minStock}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-secondary-500">Maximum</span>
                  <span className="font-semibold">{product.maxStock}</span>
                </div>
              </div>
            </Card>
            <Card>
              <h4 className="font-medium mb-3">Status</h4>
              <Badge variant={product.isActive ? 'success' : 'default'}>
                {product.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'variants' && (
        <Card title="Product Variants" actions={<button className="btn-primary text-sm">Add Variant</button>}>
          <p className="text-secondary-500">No variants configured for this product.</p>
        </Card>
      )}

      {activeTab === 'stock' && (
        <Card title="Stock by Warehouse">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-secondary-700">
                <th className="text-left py-2 font-medium text-secondary-500">Warehouse</th>
                <th className="text-left py-2 font-medium text-secondary-500">Available</th>
                <th className="text-left py-2 font-medium text-secondary-500">Reserved</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-secondary-700">
                <td className="py-2">Main Warehouse</td>
                <td className="py-2">120</td>
                <td className="py-2">10</td>
              </tr>
              <tr>
                <td className="py-2">Branch Office</td>
                <td className="py-2">30</td>
                <td className="py-2">0</td>
              </tr>
            </tbody>
          </table>
        </Card>
      )}

      {activeTab === 'history' && (
        <Card title="Recent Activity">
          <div className="space-y-3">
            <div className="flex items-center gap-3 py-2 border-b dark:border-secondary-700">
              <div className="w-2 h-2 rounded-full bg-success-500" />
              <span className="text-sm">Price updated from $24.99 to $29.99</span>
              <span className="text-xs text-secondary-500 ml-auto">2 days ago</span>
            </div>
            <div className="flex items-center gap-3 py-2 border-b dark:border-secondary-700">
              <div className="w-2 h-2 rounded-full bg-primary-500" />
              <span className="text-sm">Stock received: +50 units</span>
              <span className="text-xs text-secondary-500 ml-auto">5 days ago</span>
            </div>
            <div className="flex items-center gap-3 py-2">
              <div className="w-2 h-2 rounded-full bg-secondary-400" />
              <span className="text-sm">Product created</span>
              <span className="text-xs text-secondary-500 ml-auto">30 days ago</span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
