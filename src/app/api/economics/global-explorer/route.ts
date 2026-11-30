import { NextResponse } from "next/server";
import { GLOBAL_ECONOMIC_INDICATORS, type GlobalEconomyCountry, type GlobalIndicatorId, type GlobalIndicatorObservation } from "@/lib/economics-lab/global-economy";

export const runtime = "nodejs";
export const revalidate = 86_400;
export const maxDuration = 30;

const API = "https://api.worldbank.org/v2/";
interface ApiCountry {
  id?: string;
  name?: string;
  region?: { value?: string };
  incomeLevel?: { value?: string };
}
interface ApiObservation {
  countryiso3code?: string;
  date?: string;
  value?: number | null;
}
interface ApiEnvelope<T> { message?: Array<{ value?: string }>; pages?: number; total?: number }

async function readPayload<T>(url: string): Promise<{ header: ApiEnvelope<T>; rows: T[] }> {
  const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(20_000), next: { revalidate: 86_400 } });
  if (!response.ok) throw new Error(`World Bank API returned HTTP ${response.status}.`);
  const payload: unknown = await response.json();
  if (!Array.isArray(payload) || !payload[0] || typeof payload[0] !== "object") throw new Error("World Bank returned an unexpected data response.");
  const header = payload[0] as ApiEnvelope<T>;
  if (header.message?.length) throw new Error(header.message.map((m) => m.value).filter(Boolean).join(" "));
  return { header, rows: Array.isArray(payload[1]) ? payload[1] as T[] : [] };
}

async function loadCountries(): Promise<GlobalEconomyCountry[]> {
  const params = new URLSearchParams({ format: "json", per_page: "400" });
  const { rows } = await readPayload<ApiCountry>(`${API}country?${params.toString()}`);
  return rows.flatMap((country) => {
    const iso3 = (country.id ?? "").toUpperCase();
    const region = country.region?.value?.trim() ?? "";
    const name = country.name?.trim() ?? "";
    if (!/^[A-Z]{3}$/.test(iso3) || !name || !region || region.toLowerCase() === "aggregates") return [];
    return [{ iso3, name, region, incomeLevel: country.incomeLevel?.value?.trim() || "Not classified" }];
  });
}

async function loadIndicator(id: GlobalIndicatorId, allowed: ReadonlySet<string>): Promise<GlobalIndicatorObservation[]> {
  const definition = GLOBAL_ECONOMIC_INDICATORS.find((item) => item.id === id);
  if (!definition) throw new Error("Unknown indicator.");
  const params = new URLSearchParams({ format: "json", source: "2", mrnev: "1", per_page: "400" });
  const { rows } = await readPayload<ApiObservation>(`${API}country/all/indicator/${definition.code}?${params.toString()}`);
  const latest = new Map<string, GlobalIndicatorObservation>();
  for (const item of rows) {
    const iso3 = (item.countryiso3code ?? "").toUpperCase();
    const year = Number(item.date);
    const value = item.value;
    if (!allowed.has(iso3) || !Number.isInteger(year) || typeof value !== "number" || !Number.isFinite(value)) continue;
    const existing = latest.get(iso3);
    if (!existing || year > existing.year) latest.set(iso3, { iso3, value, year });
  }
  return [...latest.values()];
}

export async function GET() {
  try {
    const countries = await loadCountries();
    const countryCodes = new Set(countries.map((country) => country.iso3));
    const indicatorEntries = await Promise.all(GLOBAL_ECONOMIC_INDICATORS.map(async (definition) => {
      try {
        return [definition.id, await loadIndicator(definition.id, countryCodes), null] as const;
      } catch (error) {
        return [definition.id, null, error instanceof Error ? error.message : "Indicator data could not be loaded."] as const;
      }
    }));
    const indicators: Partial<Record<GlobalIndicatorId, GlobalIndicatorObservation[]>> = {};
    const indicatorErrors: Partial<Record<GlobalIndicatorId, string>> = {};
    for (const [id, rows, error] of indicatorEntries) {
      if (rows) indicators[id] = rows;
      if (error) indicatorErrors[id] = error;
    }
    if (!countries.length) throw new Error("World Bank country metadata was empty.");
    return NextResponse.json({
      retrievedAt: new Date().toISOString(),
      sourceName: "World Bank, World Development Indicators (WDI), source 2",
      countries,
      indicators,
      indicatorErrors,
    }, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Global economic data could not be loaded.";
    return NextResponse.json({ error: message }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
