import { NextResponse } from "next/server";

interface RawDefiLlamaProtocol {
  slug?: string;
  name?: string;
  symbol?: string;
  logo?: string;
  category?: string;
  tvl?: number;
  change_1d?: number;
  chains?: string[];
  description?: string;
  url?: string;
}

export async function GET() {
  try {
    const response = await fetch("https://api.llama.fi/protocols", {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      throw new Error(`DefiLlama API error: ${response.status}`);
    }

    const data: RawDefiLlamaProtocol[] = await response.json();

    const top50 = data
      .filter((p) => (p.tvl ?? 0) > 0)
      .sort((a, b) => (b.tvl ?? 0) - (a.tvl ?? 0))
      .slice(0, 50)
      .map((p) => ({
        id: p.slug || "",
        name: p.name || "",
        symbol: p.symbol || "",
        logo: p.logo || "",
        category: p.category || "DeFi",
        tvl: p.tvl ?? 0,
        tvlChange24h: p.change_1d || 0,
        chains: p.chains || [],
        description: p.description || "",
        website: p.url || "",
      }));

    return NextResponse.json({ success: true, data: top50 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to fetch DeFi data" },
      { status: 500 }
    );
  }
}
