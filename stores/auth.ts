"use client";

import { create } from "zustand";
import type { User } from "@/types/user";
import { loginAPI, registerAPI, logoutAPI } from "@/services/auth";
import { AUTH_ERRORS } from "@/features/auth/constants";

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, displayName: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await loginAPI({ email, password });
      set({ user: res.user, isAuthenticated: true, isLoading: false });
      return true;
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      const errorKey = code as keyof typeof AUTH_ERRORS;
      set({
        error: AUTH_ERRORS[errorKey] || (err instanceof Error ? err.message : "Đăng nhập thất bại."),
        isLoading: false,
      });
      return false;
    }
  },

  register: async (email, password, displayName) => {
    set({ isLoading: true, error: null });
    try {
      const res = await registerAPI({ email, password, displayName });
      set({ user: res.user, isAuthenticated: true, isLoading: false });
      return true;
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      const errorKey = code as keyof typeof AUTH_ERRORS;
      set({
        error: AUTH_ERRORS[errorKey] || (err instanceof Error ? err.message : "Đăng ký thất bại."),
        isLoading: false,
      });
      return false;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await logoutAPI();
    } finally {
      set({ user: null, isAuthenticated: false, isLoading: false, error: null });
    }
  },

  clearError: () => set({ error: null }),
  setUser: (user) => set({ user, isAuthenticated: !!user }),
}));
