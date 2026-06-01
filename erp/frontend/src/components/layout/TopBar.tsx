'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store/auth-store';
import { useUiStore } from '@/lib/store/ui-store';
import { useThemeContext } from '@/providers/theme-provider';

export function TopBar() {
  const { user } = useAuthStore();
  const { setSidebarMobileOpen } = useUiStore();
  const { resolvedTheme, toggleTheme } = useThemeContext();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      localStorage.removeItem('tenant_id');
      window.location.href = '/login';
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white dark:bg-secondary-800 border-b dark:border-secondary-700 px-4 lg:px-6">
      <div className="flex items-center justify-between h-full">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarMobileOpen(true)}
            className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-700 lg:hidden"
          >
            &#9776;
          </button>
          <div className="hidden md:block">
            <input
              type="text"
              placeholder="Search..."
              className="input-field w-64 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-sm text-secondary-500 dark:text-secondary-400">
            {user?.tenantName}
          </span>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
            title={resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {resolvedTheme === 'dark' ? '☀️' : '🌙'}
          </button>

          <button className="relative p-2 rounded-lg text-secondary-500 hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors">
            🔔
            <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full" />
          </button>

          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-medium">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <span className="hidden md:block text-sm font-medium text-secondary-700 dark:text-secondary-300">
                {user?.firstName}
              </span>
            </button>

            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-secondary-800 rounded-lg shadow-lg border dark:border-secondary-700 py-2 z-50 animate-fade-in">
                  <div className="px-4 py-2 border-b dark:border-secondary-700">
                    <p className="text-sm font-medium text-secondary-900 dark:text-secondary-100">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-xs text-secondary-500">{user?.email}</p>
                  </div>
                  <Link
                    href="/dashboard/settings/profile"
                    className="block px-4 py-2 text-sm text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700"
                    onClick={() => setShowUserMenu(false)}
                  >
                    Profile Settings
                  </Link>
                  <Link
                    href="/dashboard/settings"
                    className="block px-4 py-2 text-sm text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700"
                    onClick={() => setShowUserMenu(false)}
                  >
                    Settings
                  </Link>
                  <hr className="my-1 dark:border-secondary-700" />
                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-2 text-sm text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/20"
                  >
                    Log Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
