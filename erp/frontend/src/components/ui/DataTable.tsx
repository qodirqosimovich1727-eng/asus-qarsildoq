'use client';

import React, { useState } from 'react';
import { clsx } from 'clsx';
import { Pagination } from './Pagination';

interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  render?: (value: unknown, row: T) => React.ReactNode;
}

interface DataTableProps<T extends Record<string, unknown>> {
  columns: Column<T>[];
  data: T[];
  page?: number;
  totalPages?: number;
  total?: number;
  onPageChange?: (page: number) => void;
  onRowClick?: (row: T) => void;
  onSort?: (key: string, order: 'ASC' | 'DESC') => void;
  selectedRows?: string[];
  onSelectionChange?: (ids: string[]) => void;
  rowKey?: string;
  isLoading?: boolean;
  emptyMessage?: string;
  bulkActions?: React.ReactNode;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  page,
  totalPages,
  total,
  onPageChange,
  onRowClick,
  onSort,
  selectedRows = [],
  onSelectionChange,
  rowKey = 'id',
  isLoading,
  emptyMessage = 'No data found',
  bulkActions,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'ASC' | 'DESC'>('ASC');

  const handleSort = (key: string) => {
    const newOrder = sortKey === key && sortOrder === 'ASC' ? 'DESC' : 'ASC';
    setSortKey(key);
    setSortOrder(newOrder);
    onSort?.(key, newOrder);
  };

  const toggleAll = () => {
    if (!onSelectionChange) return;
    if (selectedRows.length === data.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(data.map((row) => String(row[rowKey])));
    }
  };

  const toggleRow = (id: string) => {
    if (!onSelectionChange) return;
    if (selectedRows.includes(id)) {
      onSelectionChange(selectedRows.filter((r) => r !== id));
    } else {
      onSelectionChange([...selectedRows, id]);
    }
  };

  return (
    <div className="space-y-4">
      {selectedRows.length > 0 && bulkActions && (
        <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
          <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
            {selectedRows.length} selected
          </span>
          {bulkActions}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border dark:border-secondary-700">
        <table className="w-full text-sm">
          <thead className="bg-secondary-50 dark:bg-secondary-800/50">
            <tr>
              {onSelectionChange && (
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={data.length > 0 && selectedRows.length === data.length}
                    onChange={toggleAll}
                    className="rounded border-secondary-300"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={clsx(
                    'px-4 py-3 text-left font-medium text-secondary-600 dark:text-secondary-400',
                    col.sortable && 'cursor-pointer hover:text-secondary-900 dark:hover:text-secondary-200'
                  )}
                  style={{ width: col.width }}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && sortKey === col.key && (
                      <span>{sortOrder === 'ASC' ? ' ↑' : ' ↓'}</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y dark:divide-secondary-700">
            {isLoading ? (
              <tr>
                <td
                  colSpan={columns.length + (onSelectionChange ? 1 : 0)}
                  className="px-4 py-12 text-center"
                >
                  <div className="animate-spin mx-auto h-6 w-6 rounded-full border-2 border-primary-600 border-t-transparent" />
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (onSelectionChange ? 1 : 0)}
                  className="px-4 py-12 text-center text-secondary-500 dark:text-secondary-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, idx) => (
                <tr
                  key={String(row[rowKey]) || idx}
                  className={clsx(
                    'bg-white dark:bg-secondary-800 hover:bg-secondary-50 dark:hover:bg-secondary-700/50 transition-colors',
                    onRowClick && 'cursor-pointer'
                  )}
                  onClick={() => onRowClick?.(row)}
                >
                  {onSelectionChange && (
                    <td className="w-10 px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedRows.includes(String(row[rowKey]))}
                        onChange={() => toggleRow(String(row[rowKey]))}
                        className="rounded border-secondary-300"
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-secondary-700 dark:text-secondary-300">
                      {col.render
                        ? col.render(row[col.key], row)
                        : (String(row[col.key] ?? ''))}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {page && totalPages && onPageChange && (
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
