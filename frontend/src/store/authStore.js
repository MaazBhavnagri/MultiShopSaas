import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { adminLogin as apiLogin, adminMe } from '../services/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      admin: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const result = await apiLogin({ email, password });
          localStorage.setItem('admin_token', result.token);
          set({ admin: result.admin, token: result.token, isLoading: false });
          return true;
        } catch (err) {
          const msg = err.response?.data?.message || 'Login failed';
          set({ isLoading: false, error: msg });
          return false;
        }
      },

      logout: () => {
        localStorage.removeItem('admin_token');
        set({ admin: null, token: null });
      },

      refreshAdmin: async () => {
        try {
          const admin = await adminMe();
          set({ admin });
        } catch {
          get().logout();
        }
      },

      isAuthenticated: () => !!get().token,
    }),
    {
      name: 'admin-auth',
      partialize: (s) => ({ admin: s.admin, token: s.token }),
    }
  )
);
