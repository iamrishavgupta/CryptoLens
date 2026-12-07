import { MarketPageClient } from "@/components/client/pages/MarketPageClient";
import {
  fetchGlobalMarketDataServer,
  fetchMarketCoinsServer,
  type MarketCoin,
} from "@/lib/market-server";
export const dynamic = "force-dynamic";

async function getInitialMarketData() {
  const [globalResult, coinsResult] = await Promise.allSettled([
    fetchGlobalMarketDataServer("usd"),
    fetchMarketCoinsServer(1, 100, "usd", "market_cap_desc"),
  ]);

  const globalData =
    globalResult.status === "fulfilled"
      ? {
          totalMarketCap: globalResult.value.totalMarketCap,
          totalVolume: globalResult.value.totalVolume,
          marketCapChange24h: globalResult.value.marketCapChange24h,
          bitcoinDominance: globalResult.value.bitcoinDominance,
          ethereumDominance: globalResult.value.ethereumDominance,
          fearGreedIndex: {
            value: globalResult.value.fearGreedIndex.value,
            classification: globalResult.value.fearGreedIndex.classification,
          },
        }
      : {
          totalMarketCap: 0,
          totalVolume: 0,
          marketCapChange24h: 0,
          bitcoinDominance: 0,
          ethereumDominance: 0,
          fearGreedIndex: {
            value: 0,
            classification: "N/A",
          },
        };

  const initialCoins: MarketCoin[] =
    coinsResult.status === "fulfilled" ? coinsResult.value : [];

  return { globalData, initialCoins };
}

export default async function MarketPage() {
  const { globalData, initialCoins } = await getInitialMarketData();
  return <MarketPageClient globalData={globalData} initialCoins={initialCoins} />;
}
