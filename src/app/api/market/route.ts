import { NextRequest, NextResponse } from "next/server";
import { fetchMarketCoinsServer } from "@/lib/market-server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get("page") || "1", 10);
    const perPage = Math.min(
      parseInt(searchParams.get("per_page") || "100", 10),
      250
    );
    const currency = searchParams.get("currency") || "usd";
    const order = searchParams.get("order") || "market_cap_desc";
    const sparkline = searchParams.get("sparkline") === "true";
    const priceChangePercentage =
      searchParams.get("price_change_percentage") || "24h";

    if (page < 1 || perPage < 1 || Number.isNaN(page) || Number.isNaN(perPage)) {
      return NextResponse.json(
        { error: "Invalid pagination parameters" },
        { status: 400 }
      );
    }

    const transformedData = await fetchMarketCoinsServer(
      page,
      perPage,
      currency,
      order,
      sparkline,
      priceChangePercentage
    );

    return NextResponse.json(
      {
        success: true,
        data: transformedData,
        pagination: { page, perPage, total: transformedData.length },
        metadata: {
          currency,
          order,
          sparkline,
          priceChangePercentage,
          lastUpdated: new Date().toISOString(),
        },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=45, stale-while-revalidate=120",
        },
      }
    );
  } catch (error) {
    console.error("Market API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch market data",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function POST() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
