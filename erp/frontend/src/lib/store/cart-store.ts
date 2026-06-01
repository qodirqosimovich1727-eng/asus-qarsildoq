'use client';

import { create } from 'zustand';
import { CartItem } from '../types';

interface CartState {
  items: CartItem[];
  discount: number;
  discountType: 'percentage' | 'fixed';
  customerId: string | null;
  customerName: string | null;

  addItem: (item: Omit<CartItem, 'quantity' | 'discount' | 'tax'> & { tax?: number }) => void;
  removeItem: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void;
  setItemDiscount: (productId: string, discount: number, variantId?: string) => void;
  setDiscount: (discount: number, type: 'percentage' | 'fixed') => void;
  setCustomer: (id: string | null, name: string | null) => void;
  clear: () => void;

  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTaxTotal: () => number;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  discount: 0,
  discountType: 'fixed',
  customerId: null,
  customerName: null,

  addItem: (item) => {
    const { items } = get();
    const existingIndex = items.findIndex(
      (i) => i.productId === item.productId && i.variantId === item.variantId
    );

    if (existingIndex >= 0) {
      const updated = [...items];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + 1,
      };
      set({ items: updated });
    } else {
      set({
        items: [...items, { ...item, quantity: 1, discount: 0, tax: item.tax || 0 }],
      });
    }
  },

  removeItem: (productId, variantId) => {
    set({
      items: get().items.filter(
        (i) => !(i.productId === productId && i.variantId === variantId)
      ),
    });
  },

  updateQuantity: (productId, quantity, variantId) => {
    if (quantity <= 0) {
      get().removeItem(productId, variantId);
      return;
    }
    set({
      items: get().items.map((i) =>
        i.productId === productId && i.variantId === variantId
          ? { ...i, quantity }
          : i
      ),
    });
  },

  setItemDiscount: (productId, discount, variantId) => {
    set({
      items: get().items.map((i) =>
        i.productId === productId && i.variantId === variantId
          ? { ...i, discount }
          : i
      ),
    });
  },

  setDiscount: (discount, type) => set({ discount, discountType: type }),

  setCustomer: (id, name) => set({ customerId: id, customerName: name }),

  clear: () =>
    set({
      items: [],
      discount: 0,
      discountType: 'fixed',
      customerId: null,
      customerName: null,
    }),

  getSubtotal: () => {
    return get().items.reduce((sum, item) => {
      return sum + item.price * item.quantity - item.discount;
    }, 0);
  },

  getDiscountAmount: () => {
    const { discount, discountType } = get();
    const subtotal = get().getSubtotal();
    if (discountType === 'percentage') {
      return (subtotal * discount) / 100;
    }
    return discount;
  },

  getTaxTotal: () => {
    return get().items.reduce((sum, item) => {
      const itemTotal = item.price * item.quantity - item.discount;
      return sum + (itemTotal * item.tax) / 100;
    }, 0);
  },

  getTotal: () => {
    return get().getSubtotal() - get().getDiscountAmount() + get().getTaxTotal();
  },

  getItemCount: () => {
    return get().items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
