'use client';

import React from 'react';
import { useCartStore } from '@/lib/store/cart-store';

interface CartProps {
  onCheckout: () => void;
}

export function Cart({ onCheckout }: CartProps) {
  const { items, updateQuantity, removeItem, discount, discountType, setDiscount, getSubtotal, getDiscountAmount, getTaxTotal, getTotal, getItemCount } = useCartStore();

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b dark:border-secondary-700">
        <h3 className="font-semibold text-secondary-900 dark:text-secondary-100">
          Cart ({getItemCount()} items)
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {items.length === 0 ? (
          <div className="text-center py-8 text-secondary-400">
            <p className="text-3xl mb-2">🛒</p>
            <p className="text-sm">Cart is empty</p>
            <p className="text-xs mt-1">Tap products to add them</p>
          </div>
        ) : (
          items.map((item) => (
            <div key={`${item.productId}-${item.variantId || ''}`} className="flex items-center gap-3 p-2 rounded-lg bg-secondary-50 dark:bg-secondary-700/50">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100 truncate">{item.name}</p>
                <p className="text-xs text-secondary-500">${item.price.toFixed(2)} each</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variantId)}
                  className="w-7 h-7 rounded bg-secondary-200 dark:bg-secondary-600 text-sm font-bold flex items-center justify-center hover:bg-secondary-300"
                >
                  -
                </button>
                <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                  className="w-7 h-7 rounded bg-secondary-200 dark:bg-secondary-600 text-sm font-bold flex items-center justify-center hover:bg-secondary-300"
                >
                  +
                </button>
              </div>
              <div className="text-right min-w-[60px]">
                <p className="text-sm font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
              <button
                onClick={() => removeItem(item.productId, item.variantId)}
                className="text-danger-500 hover:text-danger-700 text-sm"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      {items.length > 0 && (
        <div className="border-t dark:border-secondary-700 p-3 space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Discount"
              value={discount || ''}
              onChange={(e) => setDiscount(Number(e.target.value), discountType)}
              className="input-field flex-1 text-sm"
            />
            <select
              value={discountType}
              onChange={(e) => setDiscount(discount, e.target.value as 'percentage' | 'fixed')}
              className="input-field !w-auto text-sm"
            >
              <option value="fixed">$</option>
              <option value="percentage">%</option>
            </select>
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-secondary-600 dark:text-secondary-400">
              <span>Subtotal</span>
              <span>${getSubtotal().toFixed(2)}</span>
            </div>
            {getDiscountAmount() > 0 && (
              <div className="flex justify-between text-success-600">
                <span>Discount</span>
                <span>-${getDiscountAmount().toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-secondary-600 dark:text-secondary-400">
              <span>Tax</span>
              <span>${getTaxTotal().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-secondary-900 dark:text-secondary-100 pt-2 border-t dark:border-secondary-700">
              <span>Total</span>
              <span>${getTotal().toFixed(2)}</span>
            </div>
          </div>

          <button onClick={onCheckout} className="btn-primary w-full py-3 text-lg font-semibold">
            Pay ${getTotal().toFixed(2)}
          </button>
        </div>
      )}
    </div>
  );
}
