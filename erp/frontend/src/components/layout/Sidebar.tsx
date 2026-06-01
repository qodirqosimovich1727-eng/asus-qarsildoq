'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { useUiStore } from '@/lib/store/ui-store';
import { usePermissions } from '@/lib/hooks/usePermissions';

interface NavItem {
  label: string;
  href: string;
  icon: string;
  permission?: string;
  children?: { label: string; href: string }[];
}

const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: 'Main',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: '📊' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Warehouse', href: '/dashboard/warehouse', icon: '🏭', permission: 'warehouse:read' },
      { label: 'Products', href: '/dashboard/products', icon: '📦', permission: 'products:read' },
      { label: 'POS', href: '/dashboard/pos', icon: '🛒', permission: 'pos:read' },
    ],
  },
  {
    title: 'Business',
    items: [
      { label: 'CRM', href: '/dashboard/crm/customers', icon: '👥', permission: 'crm:read' },
      { label: 'Purchasing', href: '/dashboard/purchasing/suppliers', icon: '🛍️', permission: 'purchasing:read' },
      { label: 'Finance', href: '/dashboard/finance', icon: '💰', permission: 'finance:read' },
    ],
  },
  {
    title: 'Production',
    items: [
      { label: 'Manufacturing', href: '/dashboard/manufacturing/bom', icon: '🔧', permission: 'manufacturing:read' },
      { label: 'HR', href: '/dashboard/hr/employees', icon: '👤', permission: 'hr:read' },
    ],
  },
  {
    title: 'Insights',
    items: [
      { label: 'Analytics', href: '/dashboard/analytics', icon: '📈', permission: 'analytics:read' },
      { label: 'Settings', href: '/dashboard/settings', icon: '⚙️' },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, sidebarMobileOpen, toggleSidebar, setSidebarMobileOpen } = useUiStore();
  const { hasPermission, isAdmin } = usePermissions();

  const isActiveLink = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  };

  const canSeeItem = (item: NavItem) => {
    if (!item.permission) return true;
    if (isAdmin) return true;
    const [resource, action] = item.permission.split(':');
    return hasPermission(resource, action);
  };

  return (
    <>
      {sidebarMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarMobileOpen(false)}
        />
      )}

      <aside
        className={clsx(
          'fixed top-0 left-0 z-50 h-full bg-sidebar-bg border-r border-secondary-700 transition-all duration-300 flex flex-col',
          sidebarCollapsed ? 'w-[var(--sidebar-collapsed-width)]' : 'w-[var(--sidebar-width)]',
          'lg:translate-x-0',
          sidebarMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-secondary-700">
          {!sidebarCollapsed && (
            <Link href="/dashboard" className="flex items-center gap-2">
              <span className="text-xl font-bold text-white">ERP</span>
              <span className="text-xs bg-primary-600 text-white px-1.5 py-0.5 rounded">Pro</span>
            </Link>
          )}
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-sidebar-muted hover:text-white hover:bg-sidebar-hover transition-colors hidden lg:block"
          >
            {sidebarCollapsed ? '→' : '←'}
          </button>
          <button
            onClick={() => setSidebarMobileOpen(false)}
            className="p-1.5 rounded-lg text-sidebar-muted hover:text-white hover:bg-sidebar-hover transition-colors lg:hidden"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter(canSeeItem);
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.title} className="mb-6">
                {!sidebarCollapsed && (
                  <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-sidebar-muted">
                    {group.title}
                  </p>
                )}
                <ul className="space-y-1">
                  {visibleItems.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setSidebarMobileOpen(false)}
                        className={clsx(
                          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                          isActiveLink(item.href)
                            ? 'bg-primary-600/20 text-white'
                            : 'text-sidebar-text hover:bg-sidebar-hover hover:text-white',
                          sidebarCollapsed && 'justify-center'
                        )}
                        title={sidebarCollapsed ? item.label : undefined}
                      >
                        <span className="text-lg flex-shrink-0">{item.icon}</span>
                        {!sidebarCollapsed && <span>{item.label}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="p-3 border-t border-secondary-700">
          {!sidebarCollapsed && (
            <div className="px-3 py-2 text-xs text-sidebar-muted">
              v1.0.0
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
