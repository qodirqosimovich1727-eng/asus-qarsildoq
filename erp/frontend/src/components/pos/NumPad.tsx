'use client';

import React from 'react';

interface NumPadProps {
  onInput: (value: string) => void;
  onClear: () => void;
  onBackspace: () => void;
  onEnter?: () => void;
}

export function NumPad({ onInput, onClear, onBackspace, onEnter }: NumPadProps) {
  const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '00'];

  return (
    <div className="grid grid-cols-3 gap-2">
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onInput(key)}
          className="h-12 rounded-lg bg-secondary-100 dark:bg-secondary-700 text-lg font-semibold hover:bg-secondary-200 dark:hover:bg-secondary-600 transition-colors"
        >
          {key}
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="h-12 rounded-lg bg-warning-100 text-warning-700 font-semibold hover:bg-warning-200 transition-colors"
      >
        C
      </button>
      <button
        type="button"
        onClick={onBackspace}
        className="h-12 rounded-lg bg-secondary-100 dark:bg-secondary-700 font-semibold hover:bg-secondary-200 dark:hover:bg-secondary-600 transition-colors"
      >
        ←
      </button>
      {onEnter && (
        <button
          type="button"
          onClick={onEnter}
          className="h-12 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors"
        >
          ↵
        </button>
      )}
    </div>
  );
}
