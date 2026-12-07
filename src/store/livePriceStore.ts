"use client";

import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export interface LiveTickerQuote {
  price: number;
  changePct24h: number;
  updatedAt: number;
}

interface LivePriceState {
  tickers: Record<string, LiveTickerQuote>;
  isConnected: boolean;
  setConnected: (connected: boolean) => void;
  applyBatch: (batch: Record<string, LiveTickerQuote>) => void;
}

const STABLECOIN_SYMBOLS = new Set([
  "usdt",
  "usdc",
  "dai",
  "busd",
  "tusd",
  "fdusd",
  "usde",
  "usdd",
  "pyusd",
]);

export const useLivePriceStore = create<LivePriceState>()(
  subscribeWithSelector((set) => ({
    tickers: {},
    isConnected: false,
    setConnected: (isConnected) => set({ isConnected }),
    applyBatch: (batch) =>
      set((state) => {
        let changed = false;
        const nextTickers = { ...state.tickers };
        for (const [symbol, quote] of Object.entries(batch)) {
          const prev = nextTickers[symbol];
          if (
            !prev ||
            prev.price !== quote.price ||
            prev.changePct24h !== quote.changePct24h
          ) {
            nextTickers[symbol] = quote;
            changed = true;
          }
        }
        return changed ? { tickers: nextTickers } : state;
      }),
  }))
);

interface BinanceMiniTicker {
  s: string; // Symbol e.g. BTCUSDT
  c: string; // Close price
  o: string; // Open price
}

let activeSubscribers = 0;
let wsInstance: WebSocket | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let flushTimer: ReturnType<typeof setInterval> | null = null;
let reconnectAttempts = 0;
let visibilityListenerAttached = false;
let pendingBatch: Record<string, LiveTickerQuote> = {};

const MAX_RECONNECT_ATTEMPTS = 6;
const FLUSH_INTERVAL_MS = 850;

function getWsUrl(): string {
  const base =
    process.env.NEXT_PUBLIC_BINANCE_WS_URL || "wss://stream.binance.com:9443/ws";
  return `${base.replace(/\/$/, "")}/!miniTicker@arr`;
}

function flushPendingBatch() {
  if (typeof document !== "undefined" && document.visibilityState !== "visible") {
    pendingBatch = {};
    return;
  }
  const keys = Object.keys(pendingBatch);
  if (keys.length === 0) return;
  const snapshot = pendingBatch;
  pendingBatch = {};
  useLivePriceStore.getState().applyBatch(snapshot);
}

function stopSocketOnly() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (wsInstance) {
    try {
      wsInstance.onopen = null;
      wsInstance.onmessage = null;
      wsInstance.onerror = null;
      wsInstance.onclose = null;
      wsInstance.close();
    } catch {
      // ignore close errors
    }
    wsInstance = null;
  }
  useLivePriceStore.getState().setConnected(false);
}

function connectLiveStream() {
  if (typeof window === "undefined") return;
  if (activeSubscribers <= 0) return;
  if (typeof document !== "undefined" && document.visibilityState !== "visible") {
    return;
  }
  if (
    wsInstance &&
    (wsInstance.readyState === WebSocket.OPEN ||
      wsInstance.readyState === WebSocket.CONNECTING)
  ) {
    return;
  }

  try {
    const socket = new WebSocket(getWsUrl());
    wsInstance = socket;

    socket.onopen = () => {
      reconnectAttempts = 0;
      useLivePriceStore.getState().setConnected(true);
    };

    socket.onmessage = (event) => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") {
        return;
      }
      try {
        const items = JSON.parse(event.data) as BinanceMiniTicker[];
        if (!Array.isArray(items)) return;
        const now = Date.now();
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (!item?.s || !item.s.endsWith("USDT")) continue;
          const baseSymbol = item.s.slice(0, -4).toLowerCase();
          if (!baseSymbol || STABLECOIN_SYMBOLS.has(baseSymbol)) continue;

          const closePrice = Number(item.c);
          const openPrice = Number(item.o);
          if (!Number.isFinite(closePrice) || closePrice <= 0) continue;

          const changePct24h =
            Number.isFinite(openPrice) && openPrice > 0
              ? ((closePrice - openPrice) / openPrice) * 100
              : 0;

          pendingBatch[baseSymbol] = {
            price: closePrice,
            changePct24h,
            updatedAt: now,
          };
        }
      } catch {
        // Ignore malformed websocket frame
      }
    };

    socket.onerror = () => {
      useLivePriceStore.getState().setConnected(false);
    };

    socket.onclose = () => {
      wsInstance = null;
      useLivePriceStore.getState().setConnected(false);
      if (
        activeSubscribers > 0 &&
        document.visibilityState === "visible" &&
        reconnectAttempts < MAX_RECONNECT_ATTEMPTS
      ) {
        reconnectAttempts += 1;
        const delay = Math.min(2000 * 2 ** (reconnectAttempts - 1), 30000);
        reconnectTimer = setTimeout(connectLiveStream, delay);
      }
    };
  } catch {
    useLivePriceStore.getState().setConnected(false);
  }
}

function handleVisibilityChange() {
  if (document.visibilityState === "visible") {
    if (activeSubscribers > 0) {
      reconnectAttempts = 0;
      connectLiveStream();
    }
  } else {
    stopSocketOnly();
  }
}

export function retainLivePriceStream(): () => void {
  if (typeof window === "undefined") return () => {};
  activeSubscribers += 1;

  if (!flushTimer) {
    flushTimer = setInterval(flushPendingBatch, FLUSH_INTERVAL_MS);
  }

  if (!visibilityListenerAttached && typeof document !== "undefined") {
    document.addEventListener("visibilitychange", handleVisibilityChange);
    visibilityListenerAttached = true;
  }

  connectLiveStream();

  return () => {
    activeSubscribers = Math.max(0, activeSubscribers - 1);
    if (activeSubscribers === 0) {
      stopSocketOnly();
      pendingBatch = {};
      if (flushTimer) {
        clearInterval(flushTimer);
        flushTimer = null;
      }
      if (visibilityListenerAttached && typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        visibilityListenerAttached = false;
      }
    }
  };
}
