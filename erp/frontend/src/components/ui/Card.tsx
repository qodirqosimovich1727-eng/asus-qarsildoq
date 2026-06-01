'use client';

import React from 'react';
import { clsx } from 'clsx';

interface CardProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function Card({ title, description, children, actions, className, noPadding }: CardProps) {
  return (
    <div className={clsx('card', noPadding && '!p-0', className)}>
      {(title || actions) && (
        <div className={clsx('flex items-center justify-between', noPadding && 'px-6 pt-6')}>
          <div>
            {title && (
              <h3 className="text-lg font-semibold text-secondary-900 dark:text-secondary-100">
                {title}
              </h3>
            )}
            {description && (
              <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
                {description}
              </p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={clsx((title || actions) && 'mt-4', noPadding && 'px-6 pb-6')}>
        {children}
      </div>
    </div>
  );
}
