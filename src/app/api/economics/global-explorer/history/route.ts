import { NextResponse } from "next/server";
import { GLOBAL_ECONOMIC_INDICATORS, type GlobalIndicatorId } from "@/lib/economics-lab/global-economy";

export const runtime = "nodejs";
export const revalidate = 86_400;
const API = "https://api.worldbank.org/v2/";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const iso3 = (params.get("country") ?? "").toUpperCase();
  const indicatorId = (params.get("indicator") ?? "gdpGrowth") as GlobalIndicatorId;
  const definition = GLOBAL_ECONOMIC_INDICATORS.find((item) => item.id === indicatorId);
  if (!/^[A-Z]{3}$/.test(iso3) || !definition) {
    return NextResponse.json({ error: "Choose a valid country and supported historical indicator." }, { status: 400 });
  }
  try {
    const query = new URLSearchParams({ format: "json", date: "2010:2025", per_page: "100" });
    const response = await fetch(`${API}country/${iso3}/indicator/${definition.code}?${query.toString()}`, {
      headers: { Accept: "application/json" }, signal: AbortSignal.timeout(15_000), next: { revalidate: 86_400 },
    });
    if (!response.ok) throw new Error(`World Bank API returned HTTP ${response.status}.`);
    const payload: unknown = await response.json();
    if (!Array.isArray(payload) || !payload[0] || typeof payload[0] !== "object") throw new Error("World Bank returned an unexpected history response.");
    const header = payload[0] as { message?: Array<{ value?: string }> };
    if (header.message?.length) throw new Error(header.message.map((item) => item.value).filter(Boolean).join(" ") || "Historical data is not available.");
    if (!Array.isArray(payload[1])) throw new Error("World Bank returned an unexpected history response.");
    const points = payload[1].flatMap((item: { date?: string; value?: number | null }) => {
      const year = Number(item.date);
      return Number.isInteger(year) && typeof item.value === "number" && Number.isFinite(item.value)
        ? [{ year, value: item.value }]
        : [];
    }).sort((a: { year: number }, b: { year: number }) => a.year - b.year);
    return NextResponse.json({ iso3, indicatorId, points }, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Historical data could not be loaded." }, { status: 502 });
  }
}
