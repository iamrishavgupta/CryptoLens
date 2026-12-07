import { NextRequest, NextResponse } from "next/server";
import { fetchGlobalMarketDataServer } from "@/lib/market-server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const currency = searchParams.get("currency") || "usd";

    const transformedData = await fetchGlobalMarketDataServer(currency);

    return NextResponse.json(
      {
        success: true,
        data: transformedData,
        metadata: {
          currency,
          source: "coingecko",
          cacheTime: 300,
          lastUpdated: new Date().toISOString(),
        },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=180, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    console.error("Global market API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch global market data",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function POST() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
