'use client';

import React, { useState } from 'react';
import { ProductGrid } from '@/components/pos/ProductGrid';
import { Cart } from '@/components/pos/Cart';
import { PaymentModal } from '@/components/pos/PaymentModal';
import { ReceiptPreview } from '@/components/pos/ReceiptPreview';
import { useCartStore } from '@/lib/store/cart-store';
import { Badge } from '@/components/ui/Badge';

const mockProducts = [
  { id: '1', name: 'Widget A', sku: 'WDG-001', price: 29.99, category: 'Electronics', stock: 150 },
  { id: '2', name: 'Gadget B', sku: 'GDG-002', price: 49.99, category: 'Electronics', stock: 5 },
  { id: '3', name: 'Tool C', sku: 'TL-003', price: 19.99, category: 'Hardware', stock: 200 },
  { id: '4', name: 'Part D', sku: 'PRT-004', price: 9.99, category: 'Supplies', stock: 0 },
  { id: '5', name: 'Supply E', sku: 'SPL-005', price: 14.99, category: 'Supplies', stock: 500 },
  { id: '6', name: 'Bolt Pack', sku: 'BLT-006', price: 5.99, category: 'Hardware', stock: 1000 },
  { id: '7', name: 'USB Cable', sku: 'USB-007', price: 12.99, category: 'Electronics', stock: 80 },
  { id: '8', name: 'Soda Can', sku: 'SDC-008', price: 2.49, category: 'Drinks', stock: 300 },
  { id: '9', name: 'Snack Bar', sku: 'SNK-009', price: 1.99, category: 'Food', stock: 250 },
  { id: '10', name: 'Battery 4pk', sku: 'BAT-010', price: 8.99, category: 'Electronics', stock: 120 },
  { id: '11', name: 'Tape Roll', sku: 'TPR-011', price: 3.99, category: 'Supplies', stock: 400 },
  { id: '12', name: 'Wrench Set', sku: 'WRN-012', price: 34.99, category: 'Hardware', stock: 45 },
];

export default function PosPage() {
  const { addItem, clear, items, getTotal } = useCartStore();
  const [showPayment, setShowPayment] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<{
    number: string;
    date: string;
    cashier: string;
    items: { name: string; quantity: number; price: number; total: number }[];
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    paymentMethod: string;
    amountReceived: number;
    change: number;
  } | null>(null);

  const handleProductClick = (product: { id: string; name: string; sku: string; price: number }) => {
    addItem({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      price: product.price,
      tax: 12,
    });
  };

  const handlePaymentComplete = (method: string, received: number) => {
    const total = getTotal();
    const receipt = {
      number: `RCP-${Date.now().toString(36).toUpperCase()}`,
      date: new Date().toLocaleString(),
      cashier: 'Current User',
      items: items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity,
      })),
      subtotal: items.reduce((s, i) => s + i.price * i.quantity, 0),
      discount: 0,
      tax: total - items.reduce((s, i) => s + i.price * i.quantity, 0),
      total,
      paymentMethod: method,
      amountReceived: received,
      change: Math.max(0, received - total),
    };
    setLastReceipt(receipt);
    setShowPayment(false);
    setShowReceipt(true);
    clear();
  };

  return (
    <div className="pos-terminal flex flex-col -m-4 lg:-m-6">
      <div className="flex items-center justify-between px-4 py-2 bg-white dark:bg-secondary-800 border-b dark:border-secondary-700">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-secondary-900 dark:text-secondary-100">POS Terminal</h1>
          <Badge variant="success">Shift Open</Badge>
        </div>
        <div className="flex items-center gap-2 text-sm text-secondary-500">
          <span>Terminal #1</span>
          <span>|</span>
          <span>{new Date().toLocaleDateString()}</span>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 border-r dark:border-secondary-700 overflow-hidden">
          <ProductGrid products={mockProducts} onProductClick={handleProductClick} />
        </div>

        <div className="w-80 lg:w-96 flex flex-col bg-white dark:bg-secondary-800">
          <Cart onCheckout={() => setShowPayment(true)} />
        </div>
      </div>

      <PaymentModal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        onComplete={handlePaymentComplete}
      />

      <ReceiptPreview
        isOpen={showReceipt}
        onClose={() => setShowReceipt(false)}
        receipt={lastReceipt}
      />
    </div>
  );
}
