"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { isProtectedRoute, isAuthRoute } from "@/lib/auth-utils";

interface RouteGuardProps {
  children: React.ReactNode;
}

export function RouteGuard({ children }: RouteGuardProps) {
  const { isAuthenticated, isLoading, isInitialized } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const needsProtection = isProtectedRoute(pathname);
  const isAuthPage = isAuthRoute(pathname);

  useEffect(() => {
    if (!isInitialized || isLoading) return;

    if (needsProtection && !isAuthenticated) {
      const loginUrl = `/login?redirect=${encodeURIComponent(pathname)}`;
      router.push(loginUrl);
      return;
    }

    if (isAuthPage && isAuthenticated) {
      const redirectPath =
        new URLSearchParams(window.location.search).get("redirect") ||
        "/portfolio";
      router.push(redirectPath);
      return;
    }
  }, [isAuthenticated, isLoading, isInitialized, needsProtection, isAuthPage, pathname, router]);

  // Never block public routes with a full-screen spinner
  if (needsProtection && (!isInitialized || isLoading || !isAuthenticated)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isAuthPage && isInitialized && isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return <>{children}</>;
}
