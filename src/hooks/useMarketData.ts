"use client";

import { useState, useEffect, useCallback } from "react";
import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

interface MarketDataParams {
  page?: number;
  perPage?: number;
  currency?: string;
  order?: string;
  sparkline?: boolean;
  priceChangePercentage?: string;
}

export interface CoinData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  currentPrice: number;
  marketCap: number;
  marketCapRank: number;
  totalVolume: number;
  priceChange24h: number;
  priceChangePercentage24h: number;
  circulatingSupply: number;
  maxSupply: number | null;
  high24h: number;
  low24h: number;
  ath: number;
  athChangePercentage: number;
  athDate: string;
  atl: number;
  atlChangePercentage: number;
  atlDate: string;
  lastUpdated: string;
}

export interface GlobalMarketData {
  totalMarketCap: number;
  totalVolume: number;
  marketCapChange24h: number;
  activeCryptocurrencies: number;
  markets: number;
  bitcoinDominance: number;
  ethereumDominance: number;
  altcoinDominance: number;
  volumeToMarketCapRatio: number;
  fearGreedIndex: {
    value: number;
    classification: string;
    timestamp: string;
  };
  marketCapPercentage: Record<string, number>;
  lastUpdated: string;
}

interface MarketResponse {
  success: boolean;
  data: CoinData[];
  pagination: {
    page: number;
    perPage: number;
    total: number;
  };
  metadata: {
    currency: string;
    order: string;
    lastUpdated: string;
  };
}

interface GlobalMarketResponse {
  success: boolean;
  data: GlobalMarketData;
  metadata: {
    currency: string;
    source: string;
    cacheTime: number;
    lastUpdated: string;
  };
}

export async function fetchMarketData(
  params: MarketDataParams,
  signal?: AbortSignal
): Promise<MarketResponse> {
  const searchParams = new URLSearchParams({
    page: (params.page || 1).toString(),
    per_page: (params.perPage || 100).toString(),
    currency: params.currency || "usd",
    order: params.order || "market_cap_desc",
    sparkline: (params.sparkline || false).toString(),
    price_change_percentage: params.priceChangePercentage || "24h",
  });

  const response = await fetch(`/api/market?${searchParams}`, { signal });

  if (!response.ok) {
    throw new Error(`Failed to fetch market data: ${response.status}`);
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || "Failed to fetch market data");
  }

  return data;
}

export async function fetchGlobalMarketData(
  currency = "usd",
  signal?: AbortSignal
): Promise<GlobalMarketResponse> {
  const response = await fetch(`/api/market/global?currency=${currency}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch global market data: ${response.status}`);
  }

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error || "Failed to fetch global market data");
  }

  return data;
}

export function useMarketData(
  params: MarketDataParams = {},
  initialCoins?: CoinData[]
) {
  const normalized = {
    page: params.page || 1,
    perPage: params.perPage || 100,
    currency: params.currency || "usd",
    order: params.order || "market_cap_desc",
    sparkline: params.sparkline || false,
    priceChangePercentage: params.priceChangePercentage || "24h",
  };

  const hasInitial = Boolean(initialCoins && initialCoins.length > 0);

  const { data, error, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ["marketData", normalized],
    queryFn: ({ signal }) => fetchMarketData(normalized, signal),
    staleTime: 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchInterval: 60 * 1000,
    refetchIntervalInBackground: false,
    placeholderData: keepPreviousData,
    ...(hasInitial
      ? {
          initialData: {
            success: true,
            data: initialCoins as CoinData[],
            pagination: {
              page: normalized.page,
              perPage: normalized.perPage,
              total: initialCoins!.length,
            },
            metadata: {
              currency: normalized.currency,
              order: normalized.order,
              lastUpdated: new Date().toISOString(),
            },
          },
          initialDataUpdatedAt: Date.now() - 10_000,
        }
      : {}),
  });

  return {
    coins: data?.data || [],
    pagination: data?.pagination,
    metadata: data?.metadata,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  };
}

export function useInfiniteMarketData(params: MarketDataParams = {}) {
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isLoading,
    isError,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["infiniteMarketData", params],
    queryFn: ({ pageParam, signal }) =>
      fetchMarketData({ ...params, page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (
        lastPage.pagination.page * lastPage.pagination.perPage >=
        lastPage.pagination.total
      ) {
        return undefined;
      }
      return lastPage.pagination.page + 1;
    },
    staleTime: 60 * 1000,
  });

  const coins = data?.pages.flatMap((page) => page.data) || [];

  return {
    coins,
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
  };
}

export function useGlobalMarketData(
  currency = "usd",
  initialGlobal?: Partial<Omit<GlobalMarketData, "fearGreedIndex">> & {
    fearGreedIndex?: {
      value: number;
      classification: string;
      timestamp?: string;
    };
  }
) {
  const hasValidInitial = Boolean(
    initialGlobal && initialGlobal.totalMarketCap && initialGlobal.totalMarketCap > 0
  );

  const { data, error, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ["globalMarketData", currency],
    queryFn: ({ signal }) => fetchGlobalMarketData(currency, signal),
    staleTime: 5 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    refetchInterval: 5 * 60 * 1000,
    refetchIntervalInBackground: false,
    placeholderData: keepPreviousData,
    ...(hasValidInitial
      ? {
          initialData: {
            success: true,
            data: {
              activeCryptocurrencies: 0,
              markets: 0,
              altcoinDominance: 0,
              volumeToMarketCapRatio: 0,
              marketCapPercentage: {},
              lastUpdated: new Date().toISOString(),
              ...initialGlobal,
              fearGreedIndex: {
                timestamp: new Date().toISOString(),
                value: initialGlobal?.fearGreedIndex?.value ?? 50,
                classification:
                  initialGlobal?.fearGreedIndex?.classification ?? "Neutral",
              },
            } as GlobalMarketData,
            metadata: {
              currency,
              source: "coingecko",
              cacheTime: 300,
              lastUpdated: new Date().toISOString(),
            },
          },
          initialDataUpdatedAt: Date.now() - 10_000,
        }
      : {}),
  });

  return {
    globalData: data?.data,
    metadata: data?.metadata,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  };
}

export function useCoinSearch() {
  const [searchResults, setSearchResults] = useState<CoinData[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const searchCoins = useCallback(
    async (query: string): Promise<CoinData[]> => {
      if (!query.trim()) {
        setSearchResults([]);
        return [];
      }

      setIsSearching(true);
      setSearchError(null);

      try {
        const response = await fetchMarketData({ perPage: 250 });
        const q = query.toLowerCase();
        const filtered = response.data.filter(
          (coin) =>
            coin.name.toLowerCase().includes(q) ||
            coin.symbol.toLowerCase().includes(q)
        );

        setSearchResults(filtered);
        return filtered;
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Search failed";
        setSearchError(errorMessage);
        setSearchResults([]);
        return [];
      } finally {
        setIsSearching(false);
      }
    },
    []
  );

  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setSearchError(null);
  }, []);

  return {
    searchResults,
    isSearching,
    searchError,
    searchCoins,
    clearSearch,
  };
}

export function useFavoriteCoins() {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("favorite-coins");
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (error) {
        console.error("Failed to parse favorite coins:", error);
      }
    }
  }, []);

  const addFavorite = useCallback((coinId: string) => {
    setFavorites((prev) => {
      if (prev.includes(coinId)) return prev;
      const updated = [...prev, coinId];
      localStorage.setItem("favorite-coins", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeFavorite = useCallback((coinId: string) => {
    setFavorites((prev) => {
      const updated = prev.filter((id) => id !== coinId);
      localStorage.setItem("favorite-coins", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const toggleFavorite = useCallback(
    (coinId: string) => {
      if (favorites.includes(coinId)) {
        removeFavorite(coinId);
      } else {
        addFavorite(coinId);
      }
    },
    [favorites, addFavorite, removeFavorite]
  );

  const isFavorite = useCallback(
    (coinId: string) => favorites.includes(coinId),
    [favorites]
  );

  return {
    favorites,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
  };
}
