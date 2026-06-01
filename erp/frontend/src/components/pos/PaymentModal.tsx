'use client';

import React, { useState } from 'react';
import { clsx } from 'clsx';
import { Modal } from '@/components/ui/Modal';
import { NumPad } from './NumPad';
import { useCartStore } from '@/lib/store/cart-store';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (method: string, received: number) => void;
}

export function PaymentModal({ isOpen, onClose, onComplete }: PaymentModalProps) {
  const { getTotal } = useCartStore();
  const total = getTotal();
  const [method, setMethod] = useState<'cash' | 'card' | 'qr'>('cash');
  const [amountStr, setAmountStr] = useState('');

  const amount = parseFloat(amountStr) || 0;
  const change = amount - total;

  const handleInput = (val: string) => {
    setAmountStr((prev) => prev + val);
  };

  const handleClear = () => setAmountStr('');
  const handleBackspace = () => setAmountStr((prev) => prev.slice(0, -1));

  const handlePay = () => {
    if (method === 'cash' && amount < total) return;
    onComplete(method, amount || total);
  };

  const quickAmounts = [
    Math.ceil(total),
    Math.ceil(total / 10) * 10,
    Math.ceil(total / 50) * 50,
    Math.ceil(total / 100) * 100,
  ].filter((v, i, arr) => arr.indexOf(v) === i && v >= total).slice(0, 4);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Payment" size="lg">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="text-center py-4 bg-secondary-50 dark:bg-secondary-700 rounded-lg">
            <p className="text-sm text-secondary-500">Total Amount</p>
            <p className="text-3xl font-bold text-secondary-900 dark:text-secondary-100">
              ${total.toFixed(2)}
            </p>
          </div>

          <div className="flex gap-2">
            {(['cash', 'card', 'qr'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMethod(m)}
                className={clsx(
                  'flex-1 py-3 rounded-lg text-sm font-medium transition-colors border',
                  method === m
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white dark:bg-secondary-800 border-secondary-200 dark:border-secondary-600 hover:border-primary-300'
                )}
              >
                {m === 'cash' ? '💵 Cash' : m === 'card' ? '💳 Card' : '📱 QR'}
              </button>
            ))}
          </div>

          {method === 'cash' && (
            <>
              <div>
                <label className="text-sm text-secondary-500 mb-1 block">Amount Received</label>
                <input
                  type="text"
                  value={amountStr}
                  readOnly
                  className="input-field text-2xl font-bold text-right"
                  placeholder="0.00"
                />
              </div>

              <div className="flex gap-2 flex-wrap">
                {quickAmounts.map((qa) => (
                  <button
                    key={qa}
                    onClick={() => setAmountStr(String(qa))}
                    className="px-3 py-2 text-sm font-medium rounded-lg bg-secondary-100 dark:bg-secondary-700 hover:bg-secondary-200 dark:hover:bg-secondary-600"
                  >
                    ${qa}
                  </button>
                ))}
                <button
                  onClick={() => setAmountStr(total.toFixed(2))}
                  className="px-3 py-2 text-sm font-medium rounded-lg bg-success-100 text-success-700 hover:bg-success-200"
                >
                  Exact
                </button>
              </div>

              {amount >= total && (
                <div className="text-center py-3 bg-success-50 dark:bg-success-900/20 rounded-lg">
                  <p className="text-sm text-success-600">Change</p>
                  <p className="text-2xl font-bold text-success-700 dark:text-success-400">
                    ${change.toFixed(2)}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="space-y-4">
          {method === 'cash' && (
            <NumPad
              onInput={handleInput}
              onClear={handleClear}
              onBackspace={handleBackspace}
            />
          )}
          {method === 'card' && (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">💳</p>
              <p className="text-secondary-600 dark:text-secondary-300">Waiting for card payment...</p>
              <p className="text-sm text-secondary-400 mt-2">Insert or tap card on terminal</p>
            </div>
          )}
          {method === 'qr' && (
            <div className="text-center py-12">
              <div className="w-32 h-32 mx-auto bg-secondary-100 dark:bg-secondary-700 rounded-lg flex items-center justify-center text-4xl mb-3">
                📱
              </div>
              <p className="text-secondary-600 dark:text-secondary-300">Scan QR code to pay</p>
              <p className="text-sm text-secondary-400 mt-2">${total.toFixed(2)}</p>
            </div>
          )}

          <button
            onClick={handlePay}
            disabled={method === 'cash' && amount < total}
            className="btn-primary w-full py-3 text-lg font-semibold"
          >
            Complete Payment
          </button>
        </div>
      </div>
    </Modal>
  );
}
