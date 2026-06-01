'use client';

import React from 'react';
import { clsx } from 'clsx';

interface FormFieldProps {
  label: string;
  name: string;
  error?: string;
  description?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  label,
  name,
  error,
  description,
  required,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={clsx('space-y-1.5', className)}>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-secondary-700 dark:text-secondary-300"
      >
        {label}
        {required && <span className="text-danger-500 ml-0.5">*</span>}
      </label>
      {children}
      {description && !error && (
        <p className="text-xs text-secondary-500 dark:text-secondary-400">{description}</p>
      )}
      {error && <p className="text-xs text-danger-600 dark:text-danger-400">{error}</p>}
    </div>
  );
}
