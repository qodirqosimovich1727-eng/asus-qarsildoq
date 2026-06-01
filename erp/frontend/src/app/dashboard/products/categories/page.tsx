'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';

const mockCategories = [
  { id: '1', name: 'Electronics', productCount: 120, children: [
    { id: '1a', name: 'Smartphones', productCount: 45, children: [] },
    { id: '1b', name: 'Accessories', productCount: 75, children: [] },
  ]},
  { id: '2', name: 'Hardware', productCount: 85, children: [
    { id: '2a', name: 'Tools', productCount: 50, children: [] },
    { id: '2b', name: 'Fasteners', productCount: 35, children: [] },
  ]},
  { id: '3', name: 'Supplies', productCount: 200, children: [] },
];

interface CategoryNode {
  id: string;
  name: string;
  productCount: number;
  children: CategoryNode[];
}

function CategoryItem({ category, level = 0 }: { category: CategoryNode; level?: number }) {
  const [expanded, setExpanded] = useState(true);
  return (
    <div>
      <div className={`flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700/50 cursor-pointer`} style={{ paddingLeft: `${level * 20 + 12}px` }}>
        {category.children.length > 0 && (
          <button onClick={() => setExpanded(!expanded)} className="text-xs text-secondary-400">
            {expanded ? '▼' : '▶'}
          </button>
        )}
        {category.children.length === 0 && <span className="w-3" />}
        <span className="font-medium text-secondary-900 dark:text-secondary-100">{category.name}</span>
        <span className="text-xs text-secondary-500 ml-auto">{category.productCount} products</span>
      </div>
      {expanded && category.children.map((child) => (
        <CategoryItem key={child.id} category={child} level={level + 1} />
      ))}
    </div>
  );
}

export default function CategoriesPage() {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Categories</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">Add Category</button>
      </div>

      <Card>
        <div className="divide-y dark:divide-secondary-700">
          {mockCategories.map((cat) => (
            <CategoryItem key={cat.id} category={cat} />
          ))}
        </div>
      </Card>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Category" size="sm">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Category Name</label>
            <input className="input-field" placeholder="Enter category name" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Parent Category</label>
            <select className="input-field">
              <option value="">None (root level)</option>
              <option value="1">Electronics</option>
              <option value="2">Hardware</option>
              <option value="3">Supplies</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowModal(false)} className="btn-ghost">Cancel</button>
            <button className="btn-primary">Create</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
