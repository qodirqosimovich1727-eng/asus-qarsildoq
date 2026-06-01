'use client';

import React from 'react';
import { clsx } from 'clsx';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  limit?: number;
  onLimitChange?: (limit: number) => void;
  total?: number;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  limit,
  onLimitChange,
  total,
}: PaginationProps) {
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push('...');
      const start = Math.max(2, page - 1);
      const end = Math.min(totalPages - 1, page + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (page < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
        {total !== undefined && <span>{total} total items</span>}
        {onLimitChange && (
          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="input-field !w-auto !py-1 text-sm"
          >
            {[10, 25, 50, 100].map((v) => (
              <option key={v} value={v}>
                {v} / page
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="px-3 py-1.5 text-sm rounded-lg border bg-white dark:bg-secondary-800 disabled:opacity-50 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
        >
          Prev
        </button>

        {getPageNumbers().map((p, i) =>
          typeof p === 'string' ? (
            <span key={`dot-${i}`} className="px-2 text-secondary-400">
              ...
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={clsx(
                'px-3 py-1.5 text-sm rounded-lg transition-colors',
                p === page
                  ? 'bg-primary-600 text-white'
                  : 'border bg-white dark:bg-secondary-800 hover:bg-secondary-50 dark:hover:bg-secondary-700'
              )}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="px-3 py-1.5 text-sm rounded-lg border bg-white dark:bg-secondary-800 disabled:opacity-50 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
}
