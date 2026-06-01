'use client';

import { useAuthStore } from '../store/auth-store';
import { UserRole } from '../types';

export function usePermissions() {
  const { user } = useAuthStore();

  const hasPermission = (resource: string, action: string): boolean => {
    if (!user) return false;
    if (user.role === 'super_admin' || user.role === 'admin') return true;
    const perm = `${resource}:${action}`;
    return user.permissions.includes(perm) || user.permissions.includes(`${resource}:*`);
  };

  const hasRole = (...roles: UserRole[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  const hasAnyPermission = (...permissions: string[]): boolean => {
    if (!user) return false;
    if (user.role === 'super_admin' || user.role === 'admin') return true;
    return permissions.some((p) => user.permissions.includes(p));
  };

  const isSuperAdmin = user?.role === 'super_admin';
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  return { hasPermission, hasRole, hasAnyPermission, isSuperAdmin, isAdmin };
}
