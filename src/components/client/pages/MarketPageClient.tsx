"use client";

import React, { useCallback, useDeferredValue, useMemo, useState } from "react";
import { Header } from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  Flame,
  Search,
  X,
  ArrowUpDown,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useGlobalMarketData,
  useMarketData,
  type CoinData,
} from "@/hooks/useMarketData";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PageTransition } from "@/components/motion/PageTransition";
import { TableSkeleton } from "@/components/common/LoadingSpinner";
import {
  LiveChangePercent,
  LivePriceValue,
  formatCryptoPrice,
  useLivePriceStream,
} from "@/components/market/LivePriceCells";

interface MockGlobalData {
  totalMarketCap: number;
  totalVolume: number;
  marketCapChange24h: number;
  bitcoinDominance: number;
  ethereumDominance: number;
  fearGreedIndex: {
    value: number;
    classification: string;
  };
}

interface MarketPageClientProps {
  globalData: MockGlobalData;
  initialCoins?: CoinData[];
}

type SortField =
  | "marketCapRank"
  | "name"
  | "currentPrice"
  | "priceChangePercentage24h"
  | "marketCap"
  | "totalVolume";

const formatLargeNumber = (num: number | null | undefined) => {
  if (num == null) return "N/A";
  if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  return `$${num.toLocaleString()}`;
};

const MarketTableRow = React.memo(function MarketTableRow({
  coin,
  index,
  onNavigate,
}: {
  coin: CoinData;
  index: number;
  onNavigate: (id: string) => void;
}) {
  return (
    <tr
      className="table-row-perf border-b-0 sm:border-b hover:bg-muted/50 transition-colors duration-150 cursor-pointer"
      onClick={() => onNavigate(coin.id)}
    >
      <td className="tabular-metrics px-1 sm:px-2.5 xl:px-4 py-4 text-[11px] sm:text-sm text-muted-foreground">
        {coin.marketCapRank || index + 1}
      </td>
      <td className="px-1 sm:px-2.5 xl:px-4 py-4">
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <Image
            src={coin.image}
            alt={coin.name}
            width={32}
            height={32}
            className="h-6 w-6 sm:h-8 sm:w-8 rounded-full flex-shrink-0"
          />
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium truncate uppercase sm:normal-case">
              <span className="sm:hidden">{coin.symbol}</span>
              <span className="hidden sm:inline">{coin.name}</span>
            </p>
            <p className="hidden sm:block text-xs text-muted-foreground uppercase">
              {coin.symbol}
            </p>
          </div>
        </div>
      </td>
      <td className="px-1 sm:px-2.5 xl:px-4 py-4 text-right text-[11px] sm:text-sm font-medium whitespace-nowrap overflow-hidden text-ellipsis">
        <LivePriceValue symbol={coin.symbol} basePrice={coin.currentPrice} />
      </td>
      <td className="px-1 sm:px-2.5 xl:px-4 py-4 text-right">
        <div className="flex items-center justify-end text-[11px] sm:text-sm">
          <LiveChangePercent
            symbol={coin.symbol}
            basePrice={coin.currentPrice}
            baseChangePct={coin.priceChangePercentage24h ?? 0}
          />
        </div>
      </td>
      <td className="tabular-metrics px-1 sm:px-2.5 xl:px-4 py-4 text-right text-[11px] sm:text-sm text-muted-foreground whitespace-nowrap overflow-hidden text-ellipsis">
        {formatLargeNumber(coin.marketCap)}
      </td>
      <td className="tabular-metrics px-2 xl:px-4 py-4 text-right text-sm text-muted-foreground hidden lg:table-cell whitespace-nowrap">
        {formatLargeNumber(coin.totalVolume)}
      </td>
      <td className="tabular-metrics px-2 xl:px-4 py-4 text-right text-sm text-muted-foreground hidden lg:table-cell whitespace-nowrap">
        {formatCryptoPrice(coin.high24h)}
      </td>
      <td className="tabular-metrics px-2 xl:px-4 py-4 text-right text-sm text-muted-foreground hidden lg:table-cell whitespace-nowrap">
        {formatCryptoPrice(coin.low24h)}
      </td>
    </tr>
  );
});

export function MarketPageClient({
  globalData,
  initialCoins = [],
}: MarketPageClientProps) {
  useLivePriceStream(true);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [sortField, setSortField] = useState<SortField>("marketCapRank");
  const [sortAsc, setSortAsc] = useState(true);
  const router = useRouter();

  const { coins, isLoading } = useMarketData({ perPage: 100 }, initialCoins);
  const { globalData: liveGlobalData } = useGlobalMarketData("usd", globalData);

  const resolvedGlobal = liveGlobalData || globalData;
  const isMarketPositive = (resolvedGlobal.marketCapChange24h ?? 0) >= 0;

  const handleSort = useCallback(
    (field: SortField) => {
      if (sortField === field) {
        setSortAsc((prev) => !prev);
      } else {
        setSortField(field);
        setSortAsc(field === "marketCapRank" || field === "name");
      }
    },
    [sortField]
  );

  const handleNavigate = useCallback(
    (id: string) => router.push(`/coin/${id}`),
    [router]
  );

  const filteredAndSortedCoins = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const list = q
      ? coins.filter(
          (coin) =>
            coin.name.toLowerCase().includes(q) ||
            coin.symbol.toLowerCase().includes(q)
        )
      : [...coins];

    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === "name") {
        cmp = a.name.localeCompare(b.name);
      } else {
        const av = a[sortField] ?? 0;
        const bv = b[sortField] ?? 0;
        cmp = Number(av) - Number(bv);
      }
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [coins, deferredSearch, sortAsc, sortField]);

  const sortIndicator = (field: SortField) =>
    sortField === field ? (
      <ArrowUpDown className="hidden sm:inline ml-1 h-3 w-3 text-primary" />
    ) : null;

  return (
    <div className="min-h-screen bg-background">
      <Header
        variant="simplified"
        isMobileMenuOpen={sidebarOpen}
        setIsMobileMenuOpen={setSidebarOpen}
      />
      <div className="w-full px-0 sm:px-4">
        <div className="w-full max-w-[1536px] mx-auto flex">
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
          <main className="flex-1 min-w-0 overflow-x-hidden px-3 py-3 sm:p-5">
            <PageTransition>
              <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-3">
                  <div>
                    <h1 className="text-3xl font-bold">
                      Cryptocurrency Market
                    </h1>
                    <p className="text-muted-foreground mt-1">
                      Track prices, market cap, and trading volume of top
                      cryptocurrencies
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch gap-2 sm:gap-4">
                    <Link href="/market/trending" className="w-full sm:w-auto">
                      <Button
                        variant="outline"
                        className="w-full sm:w-auto flex items-center justify-center gap-2"
                      >
                        <Flame className="h-4 w-4" />
                        Trending Coins
                      </Button>
                    </Link>
                    <div className="relative w-full lg:w-96">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search cryptocurrencies..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 pr-9"
                      />
                      {search && (
                        <button
                          type="button"
                          aria-label="Clear search"
                          onClick={() => setSearch("")}
                          className="absolute right-3 top-1/2 -translate-y-1/2"
                        >
                          <X className="h-4 w-4 text-muted-foreground" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Market Overview Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <Card className="interactive-card">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Total Market Cap
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <span className="tabular-metrics text-xl sm:text-2xl font-bold">
                          {formatLargeNumber(resolvedGlobal.totalMarketCap)}
                        </span>
                        <div
                          className={`tabular-metrics flex items-center space-x-1 ${
                            isMarketPositive ? "text-green-500" : "text-red-500"
                          }`}
                        >
                          {isMarketPositive ? (
                            <TrendingUp className="w-4 h-4" />
                          ) : (
                            <TrendingDown className="w-4 h-4" />
                          )}
                          <span className="text-sm font-medium">
                            {isMarketPositive ? "+" : ""}
                            {resolvedGlobal.marketCapChange24h.toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="interactive-card">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        24h Volume
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <span className="tabular-metrics text-2xl font-bold">
                        {formatLargeNumber(resolvedGlobal.totalVolume)}
                      </span>
                    </CardContent>
                  </Card>

                  <Card className="interactive-card">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        BTC Dominance
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <span className="tabular-metrics text-2xl font-bold">
                          {resolvedGlobal.bitcoinDominance.toFixed(1)}%
                        </span>
                        <Badge
                          variant="secondary"
                          className="tabular-metrics"
                        >
                          ETH {resolvedGlobal.ethereumDominance.toFixed(1)}%
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="interactive-card">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Fear &amp; Greed Index
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-col gap-1">
                        <span className="tabular-metrics text-xl sm:text-2xl font-bold">
                          {resolvedGlobal.fearGreedIndex.value}
                        </span>
                        <Badge
                          className={
                            resolvedGlobal.fearGreedIndex.value > 75
                              ? "bg-green-100 text-green-800 w-fit"
                              : resolvedGlobal.fearGreedIndex.value > 50
                              ? "bg-yellow-100 text-yellow-800 w-fit"
                              : "bg-red-100 text-red-800 w-fit"
                          }
                        >
                          {resolvedGlobal.fearGreedIndex.classification}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Market Table */}
                <Card className="w-full max-w-full overflow-hidden rounded-none border-0 shadow-none sm:rounded-lg sm:border sm:shadow-sm">
                  <CardHeader className="hidden px-3 sm:flex sm:p-6">
                    <CardTitle className="text-lg sm:text-2xl">
                      All Cryptocurrencies
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    {isLoading && coins.length === 0 ? (
                      <TableSkeleton rows={12} />
                    ) : (
                      <div className="overflow-x-auto scroll-touch">
                        <table className="w-full table-fixed sm:table-auto">
                          <thead>
                            <tr className="border-b-0 sm:border-b text-[10px] sm:text-xs text-muted-foreground">
                              <th className="w-[7%] sm:w-auto text-left px-1 sm:px-3 lg:px-3 xl:px-4 py-3">
                                <button
                                  type="button"
                                  onClick={() => handleSort("marketCapRank")}
                                  className="inline-flex items-center hover:text-foreground transition-colors"
                                >
                                  #{sortIndicator("marketCapRank")}
                                </button>
                              </th>
                              <th className="w-[27%] sm:w-auto text-left px-1 sm:px-3 lg:px-3 xl:px-4 py-3">
                                <button
                                  type="button"
                                  onClick={() => handleSort("name")}
                                  className="inline-flex items-center hover:text-foreground transition-colors"
                                >
                                  Coin{sortIndicator("name")}
                                </button>
                              </th>
                              <th className="w-[24%] sm:w-auto sm:min-w-[108px] text-right px-1 sm:px-2.5 xl:px-4 py-3">
                                <button
                                  type="button"
                                  onClick={() => handleSort("currentPrice")}
                                  className="inline-flex items-center justify-end hover:text-foreground transition-colors"
                                >
                                  Price{sortIndicator("currentPrice")}
                                </button>
                              </th>
                              <th className="w-[18%] sm:w-auto sm:min-w-[84px] text-right px-1 sm:px-2.5 xl:px-4 py-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSort("priceChangePercentage24h")
                                  }
                                  className="inline-flex items-center justify-end hover:text-foreground transition-colors"
                                >
                                  24H{sortIndicator("priceChangePercentage24h")}
                                </button>
                              </th>
                              <th className="w-[24%] sm:w-auto sm:min-w-[105px] text-right px-1 sm:px-2.5 xl:px-4 py-3">
                                <button
                                  type="button"
                                  onClick={() => handleSort("marketCap")}
                                  className="inline-flex items-center justify-end hover:text-foreground transition-colors"
                                >
                                  Market Cap{sortIndicator("marketCap")}
                                </button>
                              </th>
                              <th className="text-right px-2.5 xl:px-4 py-3 hidden lg:table-cell whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => handleSort("totalVolume")}
                                  className="inline-flex items-center justify-end hover:text-foreground transition-colors"
                                >
                                  Volume 24h{sortIndicator("totalVolume")}
                                </button>
                              </th>
                              <th className="text-right px-2.5 xl:px-4 py-3 hidden lg:table-cell whitespace-nowrap">
                                High 24h
                              </th>
                              <th className="text-right px-2.5 xl:px-4 py-3 hidden lg:table-cell whitespace-nowrap">
                                Low 24h
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredAndSortedCoins.length === 0 ? (
                              <tr>
                                <td
                                  colSpan={8}
                                  className="text-center py-20 text-muted-foreground"
                                >
                                  No coins found for &quot;{search}&quot;
                                </td>
                              </tr>
                            ) : (
                              filteredAndSortedCoins.map((coin, index) => (
                                <MarketTableRow
                                  key={coin.id}
                                  coin={coin}
                                  index={index}
                                  onNavigate={handleNavigate}
                                />
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </PageTransition>
          </main>
        </div>
      </div>
    </div>
  );
}
