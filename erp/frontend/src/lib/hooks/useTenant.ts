'use client';

import { useAuthStore } from '../store/auth-store';

export function useTenant() {
  const { user } = useAuthStore();

  return {
    tenantId: user?.tenantId || null,
    tenantName: user?.tenantName || '',
  };
}
