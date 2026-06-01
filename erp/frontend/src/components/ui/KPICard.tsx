'use client';

import React from 'react';
import { clsx } from 'clsx';

interface KPICardProps {
  label: string;
  value: string | number;
  change?: number;
  icon?: string;
  className?: string;
}

export function KPICard({ label, value, change, icon, className }: KPICardProps) {
  return (
    <div className={clsx('card', className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-secondary-500 dark:text-secondary-400">{label}</p>
          <p className="mt-2 text-3xl font-bold text-secondary-900 dark:text-secondary-100">
            {value}
          </p>
          {change !== undefined && (
            <p
              className={clsx(
                'mt-1 text-sm font-medium',
                change >= 0
                  ? 'text-success-600 dark:text-success-400'
                  : 'text-danger-600 dark:text-danger-400'
              )}
            >
              {change >= 0 ? '+' : ''}
              {change}%
              <span className="text-secondary-500 dark:text-secondary-400 ml-1">vs last period</span>
            </p>
          )}
        </div>
        {icon && (
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-2xl">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
