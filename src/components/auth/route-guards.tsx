"use client";

import { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { safeLocalStorage } from "@/lib/storage";

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

// Loading component
const LoadingScreen = ({ message = "Loading..." }: { message?: string }) => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
      <p className="mt-4 text-gray-600 dark:text-gray-400">{message}</p>
    </div>
  </div>
);

// Protected routes - require authentication
export function ProtectedRoute({ children, fallback }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, hasToken } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const redirectingRef = useRef(false);

  useEffect(() => {
    if (hasToken === false && !isLoading && !redirectingRef.current) {
      redirectingRef.current = true;

      const returnUrl = pathname !== "/" ? pathname : "/dashboard";
      safeLocalStorage.setItem("returnUrl", returnUrl);

      // Immediate redirect - no delay
      router.replace("/login");
      return;
    }

    if (isAuthenticated) {
      redirectingRef.current = false;
    }
  }, [hasToken, isAuthenticated, isLoading, router, pathname]);

  if (hasToken === false) {
    return null;
  }

  if (isLoading) {
    return fallback || <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}

export function PublicRoute({ children, fallback }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, hasToken } = useAuth();
  const router = useRouter();
  const redirectingRef = useRef(false);

  useEffect(() => {
    if (isAuthenticated && !isLoading && !redirectingRef.current) {
      redirectingRef.current = true;

      const returnUrl = safeLocalStorage.getItem("returnUrl");

      if (returnUrl && returnUrl !== "/login" && returnUrl !== "/register") {
        safeLocalStorage.removeItem("returnUrl");
        router.replace(returnUrl);
      } else {
        router.replace("/dashboard");
      }
      return;
    }

    // Not authenticated - reset flag
    if (!isAuthenticated) {
      redirectingRef.current = false;
    }
  }, [isAuthenticated, isLoading, router]);

  if (isAuthenticated && !isLoading) {
    return null;
  }

  if (hasToken !== false && isLoading) {
    return fallback || <LoadingScreen />;
  }

  return <>{children}</>;
}

export function RootRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, hasToken } = useAuth();
  const router = useRouter();
  const redirectingRef = useRef(false);

  useEffect(() => {
    if (isAuthenticated && !isLoading && !redirectingRef.current) {
      redirectingRef.current = true;
      router.replace("/dashboard");
      return;
    }

    if (!isAuthenticated) {
      redirectingRef.current = false;
    }
  }, [isAuthenticated, isLoading, router]);

  if (isAuthenticated && !isLoading) {
    return null;
  }

  if (hasToken !== false && isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-xl">W</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            WorkGrid
          </h1>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
