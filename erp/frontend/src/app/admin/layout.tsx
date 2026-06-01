'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';

const adminNavItems = [
  { label: 'Overview', href: '/admin', icon: '📊' },
  { label: 'Tenants', href: '/admin/tenants', icon: '🏢' },
  { label: 'Plans', href: '/admin/plans', icon: '📋' },
  { label: 'Billing', href: '/admin/billing', icon: '💰' },
  { label: 'Audit Log', href: '/admin/audit', icon: '📜' },
  { label: 'Monitoring', href: '/admin/monitoring', icon: '🖥️' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 flex">
      <aside className="w-64 bg-secondary-900 border-r border-secondary-800 flex-shrink-0">
        <div className="p-4 border-b border-secondary-800">
          <h1 className="text-lg font-bold text-white">Admin Panel</h1>
          <p className="text-xs text-secondary-400 mt-1">System Administration</p>
        </div>
        <nav className="p-3 space-y-1">
          {adminNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                pathname === item.href
                  ? 'bg-primary-600/20 text-white'
                  : 'text-secondary-400 hover:text-white hover:bg-secondary-800'
              )}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-4 left-4">
          <Link href="/dashboard" className="text-sm text-secondary-400 hover:text-white">
            &larr; Back to App
          </Link>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-y-auto">{children}</main>
    </div>
  );
}
