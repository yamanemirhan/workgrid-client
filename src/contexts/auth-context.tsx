"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth";
import { useUserDetail } from "@/hooks/use-user";
import { safeLocalStorage } from "@/lib/storage";
import type { UserDetail } from "@/types";

interface AuthContextType {
  user: UserDetail | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasToken: boolean | null;
  login: (token: string, userData: UserDetail) => void;
  logout: () => void;
  checkAuth: () => Promise<boolean>;
  refetchUser: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserDetail | null>(null);
  const [hasToken, setHasToken] = useState<boolean | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const initializeAuth = async () => {
      if (typeof window !== "undefined") {
        try {
          safeLocalStorage.validateAndClean();

          const storedToken = authService.getStoredToken();
          setHasToken(!!storedToken);
        } catch (error) {
          console.error("Error initializing auth:", error);
          setHasToken(false);
        } finally {
          setIsInitialized(true);
        }
      } else {
        setHasToken(false);
        setIsInitialized(true);
      }
    };

    initializeAuth();
  }, []);

  const {
    data: userDetailResponse,
    isLoading: isUserDetailLoading,
    refetch: refetchUserDetail,
    error: userDetailError,
  } = useUserDetail();

  const isLoading =
    !isInitialized ||
    (hasToken === true && isUserDetailLoading && !userDetailError);
  const isAuthenticated = Boolean(hasToken && user);

  useEffect(() => {
    if (!isInitialized) return;

    const storedToken = authService.getStoredToken();
    const tokenExists = !!storedToken;

    if (tokenExists && userDetailResponse?.success && userDetailResponse.data) {
      setUser(userDetailResponse.data);
      if (hasToken !== true) {
        setHasToken(true);
      }
    } else if (
      tokenExists &&
      !isUserDetailLoading &&
      (userDetailError || userDetailResponse?.success === false)
    ) {
      safeLocalStorage.removeItem("auth_token");
      setUser(null);
      setHasToken(false);
    } else if (!tokenExists) {
      setUser(null);
      if (hasToken !== false) {
        setHasToken(false);
      }
    }
  }, [
    userDetailResponse,
    userDetailError,
    isUserDetailLoading,
    isInitialized,
    hasToken,
  ]);

  const login = (token: string, userData: UserDetail) => {
    const saved = safeLocalStorage.setItem("auth_token", token);
    if (saved) {
      setUser(userData);
      setHasToken(true);
      refetchUserDetail();
    } else {
      console.error("Failed to save token during login");
      setUser(null);
      setHasToken(false);
    }
  };

  const logout = () => {
    safeLocalStorage.removeItem("auth_token");
    setUser(null);
    setHasToken(false);
    router.push("/login");
  };

  const checkAuth = async (): Promise<boolean> => {
    try {
      const token = authService.getStoredToken();
      if (!token) {
        setHasToken(false);
        return false;
      }

      const result = await refetchUserDetail();

      if (result.data?.success && result.data.data) {
        setUser(result.data.data);
        setHasToken(true);
        return true;
      } else {
        safeLocalStorage.removeItem("auth_token");
        setUser(null);
        setHasToken(false);
        return false;
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      safeLocalStorage.removeItem("auth_token");
      setUser(null);
      setHasToken(false);
      return false;
    }
  };

  const refetchUser = () => {
    refetchUserDetail();
  };

  const contextValue: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    hasToken,
    login,
    logout,
    checkAuth,
    refetchUser,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export default AuthContext;
