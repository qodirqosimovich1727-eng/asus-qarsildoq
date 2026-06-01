'use client';

import React, { useState } from 'react';
import { clsx } from 'clsx';
import { SearchInput } from '@/components/ui/SearchInput';

interface PosProduct {
  id: string;
  name: string;
  sku: string;
  price: number;
  category: string;
  image?: string;
  stock: number;
}

interface ProductGridProps {
  products: PosProduct[];
  onProductClick: (product: PosProduct) => void;
}

const categories = ['All', 'Electronics', 'Hardware', 'Supplies', 'Food', 'Drinks'];

export function ProductGrid({ products, onProductClick }: ProductGridProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = products.filter((p) => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.sku.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (activeCategory !== 'All' && p.category !== activeCategory) return false;
    return true;
  });

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 space-y-3 border-b dark:border-secondary-700">
        <SearchInput value={search} onChange={setSearch} placeholder="Search or scan barcode..." />
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={clsx(
                'px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors',
                activeCategory === cat
                  ? 'bg-primary-600 text-white'
                  : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-300 hover:bg-secondary-200'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2">
          {filtered.map((product) => (
            <button
              key={product.id}
              onClick={() => onProductClick(product)}
              disabled={product.stock <= 0}
              className={clsx(
                'flex flex-col items-center p-3 rounded-lg border transition-all text-center',
                product.stock > 0
                  ? 'hover:border-primary-300 hover:shadow-md dark:border-secondary-600 dark:hover:border-primary-500 cursor-pointer'
                  : 'opacity-50 cursor-not-allowed',
                'bg-white dark:bg-secondary-800'
              )}
            >
              <div className="w-12 h-12 bg-secondary-100 dark:bg-secondary-700 rounded-lg flex items-center justify-center text-xl mb-2">
                📦
              </div>
              <span className="text-xs font-medium text-secondary-900 dark:text-secondary-100 line-clamp-2">
                {product.name}
              </span>
              <span className="text-xs text-secondary-500 mt-0.5">{product.sku}</span>
              <span className="text-sm font-bold text-primary-600 mt-1">${product.price.toFixed(2)}</span>
              {product.stock <= 5 && (
                <span className="text-2xs text-danger-500">{product.stock} left</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
