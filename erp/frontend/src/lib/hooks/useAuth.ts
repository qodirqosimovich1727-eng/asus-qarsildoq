'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/auth-store';
import api from '../api';
import { LoginDto, RegisterDto, User, AuthTokens } from '../types';

export function useAuth() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading, login: storeLogin, logout: storeLogout } = useAuthStore();

  const login = useCallback(async (credentials: LoginDto) => {
    const { data } = await api.post<{ data: { user: User; tokens: AuthTokens } }>(
      '/auth/login',
      credentials
    );
    storeLogin(data.data.user, data.data.tokens);
    router.push('/');
  }, [storeLogin, router]);

  const register = useCallback(async (payload: RegisterDto) => {
    const { data } = await api.post<{ data: { user: User; tokens: AuthTokens } }>(
      '/auth/register',
      payload
    );
    storeLogin(data.data.user, data.data.tokens);
    router.push('/');
  }, [storeLogin, router]);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Continue with local logout even if API call fails
    }
    storeLogout();
    router.push('/login');
  }, [storeLogout, router]);

  const forgotPassword = useCallback(async (email: string) => {
    await api.post('/auth/forgot-password', { email });
  }, []);

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    forgotPassword,
  };
}
