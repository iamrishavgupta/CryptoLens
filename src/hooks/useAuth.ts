"use client";

import { useEffect, useCallback } from "react";
import { User } from "@/types/auth";
import { useAuthStore } from "@/store/authStore";

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterCredentials {
  email: string;
  password: string;
  displayName: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
}

interface AuthActions {
  login: (credentials: LoginCredentials) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithGitHub: () => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  clearError: () => void;
}

export function useAuth(): AuthState & AuthActions {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const error = useAuthStore((s) => s.error);
  const setError = useAuthStore((s) => s.setError);
  const storeLogin = useAuthStore((s) => s.login);
  const storeLoginWithGoogle = useAuthStore((s) => s.loginWithGoogle);
  const storeLoginWithGitHub = useAuthStore((s) => s.loginWithGitHub);
  const storeRegister = useAuthStore((s) => s.register);
  const storeLogout = useAuthStore((s) => s.logout);
  const storeUpdateProfile = useAuthStore((s) => s.updateProfile);
  const storeResetPassword = useAuthStore((s) => s.resetPassword);
  const initializeAuth = useAuthStore((s) => s.initializeAuth);

  const isAuthenticated = user !== null;

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      await storeLogin(credentials.email, credentials.password);
    },
    [storeLogin]
  );

  const loginWithGoogle = useCallback(async () => {
    await storeLoginWithGoogle();
  }, [storeLoginWithGoogle]);

  const loginWithGitHub = useCallback(async () => {
    await storeLoginWithGitHub();
  }, [storeLoginWithGitHub]);

  const register = useCallback(
    async (credentials: RegisterCredentials) => {
      await storeRegister(
        credentials.email,
        credentials.password,
        credentials.displayName
      );
    },
    [storeRegister]
  );

  const logout = useCallback(async () => {
    await storeLogout();
  }, [storeLogout]);

  const updateProfile = useCallback(
    async (updates: Partial<User>) => {
      await storeUpdateProfile(updates);
    },
    [storeUpdateProfile]
  );

  const resetPassword = useCallback(
    async (email: string) => {
      await storeResetPassword(email);
    },
    [storeResetPassword]
  );

  const clearError = useCallback(() => {
    setError(null);
  }, [setError]);

  return {
    user,
    isAuthenticated,
    isLoading,
    isInitialized,
    error,
    login,
    loginWithGoogle,
    loginWithGitHub,
    register,
    logout,
    updateProfile,
    resetPassword,
    clearError,
  };
}

export function useAuthStatus() {
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);
  return {
    isAuthenticated: user !== null,
    isLoading,
    user,
  };
}

export function useRequireAuth() {
  const { user, isLoading } = useAuth();
  return {
    user,
    isLoading,
    shouldRedirect: !isLoading && !user,
  };
}
