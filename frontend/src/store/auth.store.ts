"use client";

import { create } from "zustand";
import { api, ApiError } from "@/lib/api";

export type User = {
  id: string;
  fullName: string;
  email: string;
  role: "student" | "tutor" | "admin";
  avatarUrl?: string | null;
  bio?: string | null;
  createdAt?: string;
  verificationStatus?: string | null;
};

type AuthState = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;

  // Actions
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  register: (data: {
    fullName: string;
    email: string;
    password: string;
    role: "student" | "tutor";
  }) => Promise<void>;
  login: (data: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<void>;
  logout: () => void;
  fetchProfile: () => Promise<void>;
  clearError: () => void;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: typeof window !== "undefined" ? localStorage.getItem("token") : null,
  isLoading: false,
  isAuthenticated: false,
  error: null,

  setUser: (user) =>
    set({ user, isAuthenticated: !!user }),

  setToken: (token) => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
    set({ token });
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const result = await api.post<{
        user: User;
        accessToken: string;
      }>("/api/auth/register", data);

      get().setToken(result.accessToken);
      set({ user: result.user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Registration failed";
      set({ error: message, isLoading: false });
    }
  },

  login: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const result = await api.post<{
        user: User;
        accessToken: string;
      }>("/api/auth/login", data);

      get().setToken(result.accessToken);
      set({ user: result.user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Login failed";
      set({ error: message, isLoading: false });
    }
  },

  logout: () => {
    get().setToken(null);
    set({
      user: null,
      isAuthenticated: false,
      error: null,
    });
    window.location.href = "/";
  },

  fetchProfile: async () => {
    const { token } = get();
    if (!token) return;

    set({ isLoading: true });
    try {
      const result = await api.get<{ user: User }>(
        "/api/auth/profile",
        true
      );
      set({ user: result.user, isAuthenticated: true, isLoading: false });
    } catch {
      get().setToken(null);
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
