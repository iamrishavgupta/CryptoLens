"use client";

import React, { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "@/components/theme-provider";
import { WagmiProvider } from "wagmi";
import { ConnectKitProvider } from "connectkit";
import { wagmiConfig } from "@/lib/wagmi";
import { useAuthStore } from "@/store/authStore";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 2 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 2,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 15000),
      },
      mutations: {
        retry: 1,
      },
    },
  });

function AuthInitializer() {
  const initializeAuth = useAuthStore((s) => s.initializeAuth);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return null;
}

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(createQueryClient);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">
        <WagmiProvider config={wagmiConfig}>
          <QueryClientProvider client={queryClient}>
            <ConnectKitProvider
              theme="auto"
              mode="auto"
              options={{
                initialChainId: 1,
                enforceSupportedChains: true,
                disclaimer: undefined,
              }}
            >
              <AuthInitializer />
              <SmoothScrollProvider>{children}</SmoothScrollProvider>
            </ConnectKitProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
