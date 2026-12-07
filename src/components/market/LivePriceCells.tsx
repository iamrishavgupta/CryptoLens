"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { retainLivePriceStream, useLivePriceStore } from "@/store/livePriceStore";
import { cn } from "@/lib/utils";

/**
 * Keeps the shared batched Binance WebSocket live stream active while
 * market-facing components are mounted and the tab is visible.
 */
export function useLivePriceStream(enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    return retainLivePriceStream();
  }, [enabled]);
}

/**
 * Granular Zustand selector per symbol: only re-renders when THIS symbol's live quote updates.
 */
export function useCoinLiveQuote(
  symbol: string,
  fallbackPrice: number,
  fallbackChangePct: number
) {
  const normalized = symbol.toLowerCase();
  const live = useLivePriceStore((state) => state.tickers[normalized]);

  // Guard against unrelated symbol collisions with dramatically mismatched scale
  const useLivePrice =
    live != null &&
    fallbackPrice > 0 &&
    Math.abs(live.price - fallbackPrice) / fallbackPrice < 0.35;

  return {
    price: useLivePrice ? live.price : fallbackPrice,
    changePct24h: useLivePrice ? live.changePct24h : fallbackChangePct,
    updatedAt: useLivePrice ? live.updatedAt : 0,
  };
}

export function formatCryptoPrice(price: number | null | undefined): string {
  if (price == null || !Number.isFinite(price)) return "N/A";
  if (price >= 1000) {
    return `$${price.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  }
  if (price >= 1) return `$${price.toFixed(2)}`;
  if (price >= 0.01) return `$${price.toFixed(4)}`;
  return `$${price.toFixed(6)}`;
}

interface LivePriceValueProps {
  symbol: string;
  basePrice: number;
  formatter?: (price: number) => string;
  className?: string;
}

export const LivePriceValue = React.memo(function LivePriceValue({
  symbol,
  basePrice,
  formatter = formatCryptoPrice,
  className,
}: LivePriceValueProps) {
  const { price } = useCoinLiveQuote(symbol, basePrice, 0);
  const prevPriceRef = useRef<number>(price);
  const [flashDir, setFlashDir] = useState<"up" | "down" | null>(null);

  useEffect(() => {
    const prev = prevPriceRef.current;
    if (prev > 0 && price > 0 && price !== prev) {
      const nextDir = price > prev ? "up" : "down";
      prevPriceRef.current = price;
      setFlashDir(nextDir);
      const timer = setTimeout(() => setFlashDir(null), 650);
      return () => clearTimeout(timer);
    }
    prevPriceRef.current = price;
  }, [price]);

  return (
    <span
      className={cn(
        "tabular-metrics rounded px-1 -mx-1 transition-colors",
        flashDir === "up" && "price-flash-up",
        flashDir === "down" && "price-flash-down",
        className
      )}
    >
      {formatter(price)}
    </span>
  );
});

interface LiveChangePercentProps {
  symbol: string;
  basePrice: number;
  baseChangePct: number;
  decimals?: number;
  className?: string;
  iconClassName?: string;
  showSign?: boolean;
}

export const LiveChangePercent = React.memo(function LiveChangePercent({
  symbol,
  basePrice,
  baseChangePct,
  decimals = 1,
  className,
  iconClassName = "h-3 w-3 sm:h-3.5 sm:w-3.5 flex-shrink-0",
  showSign = false,
}: LiveChangePercentProps) {
  const { changePct24h } = useCoinLiveQuote(symbol, basePrice, baseChangePct);
  const isPositive = (changePct24h ?? 0) >= 0;

  return (
    <span
      className={cn(
        "tabular-metrics inline-flex items-center justify-end gap-0.5 sm:gap-1 whitespace-nowrap font-medium",
        isPositive ? "text-green-500" : "text-red-500",
        className
      )}
    >
      {isPositive ? (
        <ArrowUpRight className={iconClassName} />
      ) : (
        <ArrowDownRight className={iconClassName} />
      )}
      {showSign ? (isPositive ? "+" : "-") : ""}
      {Math.abs(changePct24h ?? 0).toFixed(decimals)}%
    </span>
  );
});
