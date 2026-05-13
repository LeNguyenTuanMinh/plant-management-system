// src/lib/store.ts - Zustand store cho global state (auth)

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';

interface AuthStore {
  user: User | null;
  access_token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      access_token: null,
      isAuthenticated: false,

      setAuth: (user, token) => {
        // Lưu token vào localStorage để Axios interceptor có thể dùng
        if (typeof window !== 'undefined') {
          localStorage.setItem('access_token', token);
        }
        set({ user, access_token: token, isAuthenticated: true });
      },

      logout: () => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
        }
        set({ user: null, access_token: null, isAuthenticated: false });
      },
    }),
    {
      name: 'plant-bee-auth', // Key trong localStorage
      partialize: (state) => ({
        // Chỉ persist user info, token lưu riêng
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
