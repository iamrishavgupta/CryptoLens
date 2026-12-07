"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface ExchangeItem {
  id: string;
  name: string;
  image: string;
  trust_score: number;
  trust_score_rank: number;
  trade_volume_24h_btc: number;
  country: string | null;
  year_established: number | null;
  url: string;
  description: string | null;
}

export interface ExchangesResponse {
  success: boolean;
  data: ExchangeItem[];
  btcPrice: number;
  error?: string;
}

export interface DeFiProtocolItem {
  id: string;
  name: string;
  symbol: string;
  logo: string;
  category: string;
  tvl: number;
  tvlChange24h: number;
  chains: string[];
  description: string;
  website: string;
}

export interface NFTCollectionItem {
  id: string;
  name: string;
  symbol: string;
  assetPlatformId: string;
  contractAddress: string | null;
  image: string;
  nativeCurrencySymbol: string;
  floorPrice: number;
  marketCap: number;
  floorPriceChange24h: number;
  marketCapRank: number;
}

export interface NewsArticleItem {
  id: string;
  title: string;
  description: string;
  url: string;
  urlToImage: string;
  publishedAt: string;
  source: { id: string; name: string };
  author: string;
  category: string;
  tags: string[];
  readTime: number;
  sentiment: "positive" | "negative" | "neutral";
}

export function useExchangesData() {
  return useQuery({
    queryKey: ["exchanges"],
    queryFn: async ({ signal }) => {
      const response = await fetch("/api/exchanges", { signal });
      const payload: ExchangesResponse = await response.json();
      if (!response.ok || !payload.success || !Array.isArray(payload.data)) {
        throw new Error(payload.error || "Unable to load exchanges");
      }
      return {
        exchanges: payload.data,
        btcPrice: Number(payload.btcPrice) || 60000,
      };
    },
    staleTime: 3 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useDefiData() {
  return useQuery({
    queryKey: ["defi"],
    queryFn: async ({ signal }) => {
      const response = await fetch("/api/defi", { signal });
      const payload = await response.json();
      if (!response.ok || !payload.success || !Array.isArray(payload.data)) {
        throw new Error(payload.error || "Unable to load DeFi protocols");
      }
      return payload.data as DeFiProtocolItem[];
    },
    staleTime: 3 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useNftData() {
  return useQuery({
    queryKey: ["nft"],
    queryFn: async ({ signal }) => {
      const response = await fetch("/api/nft", { signal });
      const payload = await response.json();
      if (!response.ok || !payload.success || !Array.isArray(payload.data)) {
        throw new Error(payload.error || "Unable to load NFT collections");
      }
      return payload.data as NFTCollectionItem[];
    },
    staleTime: 3 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useNewsData(queryText: string, pageSize = 20) {
  return useQuery({
    queryKey: ["news", queryText, pageSize],
    queryFn: async ({ signal }) => {
      const url = queryText
        ? `/api/news?q=${encodeURIComponent(queryText)}&pageSize=${pageSize}`
        : `/api/news?pageSize=${pageSize}`;
      const response = await fetch(url, { signal });
      const payload = await response.json();
      if (!response.ok || !payload.success || !Array.isArray(payload.data)) {
        throw new Error(payload.error || "Unable to load news");
      }
      return payload.data as NewsArticleItem[];
    },
    staleTime: 3 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    placeholderData: keepPreviousData,
  });
}

/**
 * Shared singleton Firestore unread notifications subscription so Header & Sidebar
 * never open duplicate onSnapshot listeners for the same user.
 */
const unreadListeners = new Map<
  string,
  {
    count: number;
    subscribers: Set<(count: number) => void>;
    unsubscribeFirestore: () => void;
  }
>();

export function useUnreadNotificationsCount(userId?: string): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!userId) {
      setCount(0);
      return;
    }

    let entry = unreadListeners.get(userId);
    if (!entry) {
      const subscribers = new Set<(next: number) => void>();
      const alertsQuery = query(
        collection(db, "alerts"),
        where("userId", "==", userId),
        where("isTriggered", "==", true)
      );
      const unsubscribeFirestore = onSnapshot(
        alertsQuery,
        (snapshot) => {
          const unread = snapshot.docs.filter(
            (item) => !item.data().notificationRead
          ).length;
          const current = unreadListeners.get(userId);
          if (current) {
            current.count = unread;
            current.subscribers.forEach((cb) => cb(unread));
          }
        },
        () => {
          // Ignore snapshot permission/offline errors gracefully
        }
      );

      entry = { count: 0, subscribers, unsubscribeFirestore };
      unreadListeners.set(userId, entry);
    }

    entry.subscribers.add(setCount);
    setCount(entry.count);

    return () => {
      const current = unreadListeners.get(userId);
      if (!current) return;
      current.subscribers.delete(setCount);
      if (current.subscribers.size === 0) {
        current.unsubscribeFirestore();
        unreadListeners.delete(userId);
      }
    };
  }, [userId]);

  return count;
}
