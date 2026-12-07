interface CoinGeckoResponse {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number | null;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  last_updated: string;
}

interface CoinGeckoGlobalResponse {
  data: {
    active_cryptocurrencies: number;
    upcoming_icos: number;
    ongoing_icos: number;
    ended_icos: number;
    markets: number;
    total_market_cap: Record<string, number>;
    total_volume: Record<string, number>;
    market_cap_percentage: Record<string, number>;
    market_cap_change_percentage_24h_usd: number;
    updated_at: number;
  };
}

export interface MarketCoin {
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

export interface GlobalMarketSummary {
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
  upcomingIcos: number;
  ongoingIcos: number;
  endedIcos: number;
  lastUpdated: string;
}

const COINGECKO_API_BASE = "https://api.coingecko.com/api/v3";
const COINGECKO_API_KEY =
  process.env.COINGECKO_API_KEY ||
  process.env.NEXT_PUBLIC_COINGECKO_API_KEY ||
  "";

function getCoinGeckoHeaders(): HeadersInit {
  return {
    Accept: "application/json",
    ...(COINGECKO_API_KEY ? { "x-cg-demo-api-key": COINGECKO_API_KEY } : {}),
  };
}

export async function fetchMarketCoinsServer(
  page = 1,
  perPage = 100,
  currency = "usd",
  order = "market_cap_desc",
  sparkline = false,
  priceChangePercentage = "24h"
): Promise<MarketCoin[]> {
  const params = new URLSearchParams({
    vs_currency: currency,
    order,
    per_page: String(Math.min(perPage, 250)),
    page: String(page),
    sparkline: String(sparkline),
    price_change_percentage: priceChangePercentage,
  });

  const response = await fetch(`${COINGECKO_API_BASE}/coins/markets?${params}`, {
    headers: getCoinGeckoHeaders(),
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error(`CoinGecko API error: ${response.status}`);
  }

  const data: CoinGeckoResponse[] = await response.json();

  return data.map((coin) => ({
    id: coin.id,
    symbol: coin.symbol,
    name: coin.name,
    image: coin.image,
    currentPrice: coin.current_price,
    marketCap: coin.market_cap,
    marketCapRank: coin.market_cap_rank,
    totalVolume: coin.total_volume,
    priceChange24h: coin.price_change_24h,
    priceChangePercentage24h: coin.price_change_percentage_24h,
    circulatingSupply: coin.circulating_supply,
    maxSupply: coin.max_supply,
    high24h: coin.high_24h,
    low24h: coin.low_24h,
    ath: coin.ath,
    athChangePercentage: coin.ath_change_percentage,
    athDate: coin.ath_date,
    atl: coin.atl,
    atlChangePercentage: coin.atl_change_percentage,
    atlDate: coin.atl_date,
    lastUpdated: coin.last_updated,
  }));
}

export async function fetchGlobalMarketDataServer(
  currency = "usd"
): Promise<GlobalMarketSummary> {
  const [globalRes, fgRes] = await Promise.allSettled([
    fetch(`${COINGECKO_API_BASE}/global`, {
      headers: getCoinGeckoHeaders(),
      next: { revalidate: 300 },
    }),
    fetch("https://api.alternative.me/fng/?limit=1&format=json", {
      next: { revalidate: 3600 },
    }),
  ]);

  if (globalRes.status !== "fulfilled" || !globalRes.value.ok) {
    const status =
      globalRes.status === "fulfilled" ? globalRes.value.status : "network";
    throw new Error(`CoinGecko global API error: ${status}`);
  }

  const globalJson: CoinGeckoGlobalResponse = await globalRes.value.json();
  const globalData = globalJson.data;

  let fearGreedValue = 50;
  let fearGreedClassification = "Neutral";
  if (fgRes.status === "fulfilled" && fgRes.value.ok) {
    try {
      const fgJson = await fgRes.value.json();
      fearGreedValue = parseInt(fgJson?.data?.[0]?.value || "50", 10);
      fearGreedClassification =
        fgJson?.data?.[0]?.value_classification || "Neutral";
    } catch {
      // Keep neutral fallback
    }
  }

  const totalMarketCap =
    globalData.total_market_cap[currency] || globalData.total_market_cap.usd;
  const totalVolume =
    globalData.total_volume[currency] || globalData.total_volume.usd;
  const bitcoinDominance = globalData.market_cap_percentage.btc || 0;
  const ethereumDominance = globalData.market_cap_percentage.eth || 0;

  return {
    totalMarketCap,
    totalVolume,
    marketCapChange24h: globalData.market_cap_change_percentage_24h_usd,
    activeCryptocurrencies: globalData.active_cryptocurrencies,
    markets: globalData.markets,
    bitcoinDominance,
    ethereumDominance,
    altcoinDominance: 100 - bitcoinDominance - ethereumDominance,
    volumeToMarketCapRatio:
      totalMarketCap > 0 ? (totalVolume / totalMarketCap) * 100 : 0,
    fearGreedIndex: {
      value: fearGreedValue,
      classification: fearGreedClassification,
      timestamp: new Date().toISOString(),
    },
    marketCapPercentage: globalData.market_cap_percentage,
    upcomingIcos: globalData.upcoming_icos,
    ongoingIcos: globalData.ongoing_icos,
    endedIcos: globalData.ended_icos,
    lastUpdated: new Date(globalData.updated_at * 1000).toISOString(),
  };
}
