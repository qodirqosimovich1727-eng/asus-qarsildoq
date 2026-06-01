'use client';

import React from 'react';
import { Modal } from '@/components/ui/Modal';

interface ReceiptItem {
  name: string;
  quantity: number;
  price: number;
  total: number;
}

interface ReceiptPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: {
    number: string;
    date: string;
    cashier: string;
    items: ReceiptItem[];
    subtotal: number;
    discount: number;
    tax: number;
    total: number;
    paymentMethod: string;
    amountReceived: number;
    change: number;
  } | null;
}

export function ReceiptPreview({ isOpen, onClose, receipt }: ReceiptPreviewProps) {
  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Receipt" size="sm">
      <div className="receipt font-mono text-sm">
        <div className="receipt-header text-center border-b dark:border-secondary-700 pb-4 mb-4">
          <h3 className="text-lg font-bold">ERP Platform</h3>
          <p className="text-xs text-secondary-500">123 Business Street</p>
          <p className="text-xs text-secondary-500">Tel: +998 90 123-45-67</p>
        </div>

        <div className="space-y-1 mb-4 text-xs">
          <div className="flex justify-between">
            <span>Receipt #:</span>
            <span>{receipt.number}</span>
          </div>
          <div className="flex justify-between">
            <span>Date:</span>
            <span>{receipt.date}</span>
          </div>
          <div className="flex justify-between">
            <span>Cashier:</span>
            <span>{receipt.cashier}</span>
          </div>
        </div>

        <div className="border-t border-b dark:border-secondary-700 py-3 my-3">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b dark:border-secondary-700">
                <th className="text-left py-1">Item</th>
                <th className="text-right py-1">Qty</th>
                <th className="text-right py-1">Price</th>
                <th className="text-right py-1">Total</th>
              </tr>
            </thead>
            <tbody>
              {receipt.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-1">{item.name}</td>
                  <td className="text-right py-1">{item.quantity}</td>
                  <td className="text-right py-1">${item.price.toFixed(2)}</td>
                  <td className="text-right py-1">${item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>${receipt.subtotal.toFixed(2)}</span>
          </div>
          {receipt.discount > 0 && (
            <div className="flex justify-between text-success-600">
              <span>Discount:</span>
              <span>-${receipt.discount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Tax:</span>
            <span>${receipt.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-base pt-2 border-t dark:border-secondary-700">
            <span>TOTAL:</span>
            <span>${receipt.total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pt-2">
            <span>Payment ({receipt.paymentMethod}):</span>
            <span>${receipt.amountReceived.toFixed(2)}</span>
          </div>
          {receipt.change > 0 && (
            <div className="flex justify-between">
              <span>Change:</span>
              <span>${receipt.change.toFixed(2)}</span>
            </div>
          )}
        </div>

        <div className="receipt-footer text-center border-t dark:border-secondary-700 pt-4 mt-4">
          <p className="text-xs text-secondary-500">Thank you for your purchase!</p>
          <p className="text-xs text-secondary-400 mt-1">Please come again</p>
        </div>
      </div>

      <div className="flex gap-3 mt-6 no-print">
        <button onClick={handlePrint} className="btn-primary flex-1">Print Receipt</button>
        <button onClick={onClose} className="btn-secondary flex-1">Close</button>
      </div>
    </Modal>
  );
}
