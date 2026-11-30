import type { Dataset } from "./series";

export interface WorldBankDatasetDefinition {
  id: string;
  category: string;
  title: string;
  indicatorName: string;
  indicatorCode: string;
  unit: string;
  description: string;
}

/**
 * World Development Indicators selected for geography teaching. The UI fetches
 * the latest non-empty observation per country when a dataset is selected.
 * Observation years vary by indicator and country.
 */
export const WORLD_BANK_DATASETS: readonly WorldBankDatasetDefinition[] = [
  {
    id: "wb-population-density",
    category: "Population & Society",
    title: "Population density by country",
    indicatorName: "Population density",
    indicatorCode: "EN.POP.DNST",
    unit: "people per km²",
    description: "People per square kilometre of land area. Latest available observation per country.",
  },
  {
    id: "wb-life-expectancy",
    category: "Population & Society",
    title: "Life expectancy at birth",
    indicatorName: "Life expectancy at birth, total",
    indicatorCode: "SP.DYN.LE00.IN",
    unit: "years",
    description: "Expected years of life at birth. Latest available observation per country.",
  },
  {
    id: "wb-adult-literacy",
    category: "Population & Society",
    title: "Adult literacy rate",
    indicatorName: "Literacy rate, adult total (ages 15+)",
    indicatorCode: "SE.ADT.LITR.ZS",
    unit: "% of people aged 15+",
    description: "Adult literacy rate. Coverage is incomplete and observation years vary substantially between countries.",
  },
  {
    id: "wb-gdp-per-capita",
    category: "Economy & Development",
    title: "GDP per capita",
    indicatorName: "GDP per capita (current US$)",
    indicatorCode: "NY.GDP.PCAP.CD",
    unit: "current US$ per person",
    description: "Gross domestic product divided by midyear population, in current US dollars. Latest available observation per country.",
  },
  {
    id: "wb-urban-population",
    category: "Economy & Development",
    title: "Urban population share",
    indicatorName: "Urban population (% of total population)",
    indicatorCode: "SP.URB.TOTL.IN.ZS",
    unit: "% of population",
    description: "Share of the population living in areas classified as urban by each country's statistical office. Latest available observation per country.",
  },
  {
    id: "wb-internet-users",
    category: "Infrastructure & Connectivity",
    title: "Internet users",
    indicatorName: "Individuals using the Internet",
    indicatorCode: "IT.NET.USER.ZS",
    unit: "% of population",
    description: "Share of people using the Internet from any location. Latest available observation per country.",
  },
  {
    id: "wb-co2-per-capita",
    category: "Climate & Environment",
    title: "CO₂ emissions per capita",
    indicatorName: "CO₂ emissions (metric tons per capita)",
    indicatorCode: "EN.ATM.CO2E.PC",
    unit: "metric tonnes per person",
    description: "Territorial carbon dioxide emissions per person. Latest available observation per country.",
  },
  {
    id: "wb-forest-area",
    category: "Climate & Environment",
    title: "Forest area",
    indicatorName: "Forest area (% of land area)",
    indicatorCode: "AG.LND.FRST.ZS",
    unit: "% of land area",
    description: "Forest area as a share of land area. Latest available observation per country.",
  },
  {
    id: "wb-renewable-energy",
    category: "Energy & Resources",
    title: "Renewable energy consumption",
    indicatorName: "Renewable energy consumption (% of total final energy consumption)",
    indicatorCode: "EG.FEC.RNEW.ZS",
    unit: "% of final energy consumption",
    description: "Renewable energy's share of total final energy consumption. Latest available observation per country.",
  },
  {
    id: "wb-electricity-access",
    category: "Energy & Resources",
    title: "Access to electricity",
    indicatorName: "Access to electricity (% of population)",
    indicatorCode: "EG.ELC.ACCS.ZS",
    unit: "% of population",
    description: "Share of the population with access to electricity. Latest available observation per country.",
  },
] as const;

export const WORLD_BANK_SOURCE_URL = "https://api.worldbank.org/v2/";
const PER_PAGE = 1_000;

export interface WorldBankObservation {
  country?: { id?: string; value?: string };
  countryiso3code?: string;
  date?: string;
  value?: number | null;
}

export interface WorldBankCountryMetadata {
  id?: string;
  region?: { value?: string };
}

interface WorldBankPageInfo {
  page?: number;
  pages?: number;
  total?: number;
  message?: Array<{ value?: string }>;
}

export function getWorldBankDatasetDefinition(id: string): WorldBankDatasetDefinition | undefined {
  return WORLD_BANK_DATASETS.find((dataset) => dataset.id === id);
}

/** Turn API observations into one latest-value row per ISO3 country code. */
export function buildWorldBankDataset(
  definition: WorldBankDatasetDefinition,
  observations: readonly WorldBankObservation[],
  countryIso3Codes?: ReadonlySet<string>,
): Dataset {
  const latest = new Map<string, { name: string; iso3: string; value: number; year: number }>();

  for (const observation of observations) {
    const iso3 = (observation.countryiso3code ?? "").trim().toUpperCase();
    const name = observation.country?.value?.trim() ?? "";
    const year = Number(observation.date);
    const value = observation.value;
    // ISO-like codes also exist for aggregates (for example WLD and EAS).
    // When supplied, the metadata-derived set contains only actual economies.
    if (!/^[A-Z]{3}$/.test(iso3) || (countryIso3Codes && !countryIso3Codes.has(iso3)) || !name || !Number.isInteger(year) || typeof value !== "number" || !Number.isFinite(value)) continue;
    const current = latest.get(iso3);
    if (!current || year > current.year) latest.set(iso3, { name, iso3, value, year });
  }

  const rows = [...latest.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((item) => [item.name, item.iso3, String(item.value), String(item.year)]);

  return {
    id: definition.id,
    title: definition.title,
    description: `${definition.description} The observation year is shown for each country. Countries without a reported value are omitted.`,
    origin: "starter",
    synthetic: false,
    dataLabel: "World Bank data",
    sourceUrl: `https://data.worldbank.org/indicator/${definition.indicatorCode}`,
    source: `World Bank, World Development Indicators (source 2), ${definition.indicatorName} (${definition.indicatorCode}). Latest non-empty observation returned for each country; source metadata lists the original contributing organisation.`,
    columns: ["Country", "ISO3", definition.indicatorName, "Year"],
    rows,
    regionColumn: 1,
    labelColumn: 0,
    yearColumn: 3,
    matchBy: "iso3",
    latColumn: null,
    lngColumn: null,
    indicators: [{ column: 2, label: definition.indicatorName, unit: definition.unit }],
  };
}

async function readPage<T>(url: string, signal?: AbortSignal): Promise<{ info: WorldBankPageInfo; rows: T[] }> {
  const response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`World Bank data request failed (HTTP ${response.status}).`);
  const payload: unknown = await response.json();
  if (!Array.isArray(payload) || !payload[0] || typeof payload[0] !== "object") {
    throw new Error("World Bank returned an unexpected response. Please try again.");
  }
  const info = payload[0] as WorldBankPageInfo;
  if (Array.isArray(info.message) && info.message.length) {
    throw new Error(info.message.map((item) => item.value).filter(Boolean).join(" ") || "World Bank could not find this indicator.");
  }
  const rows = Array.isArray(payload[1]) ? payload[1] as T[] : [];
  return { info, rows };
}

/** Only economies with a non-Aggregates World Bank region belong on this country map. */
export function nonAggregateCountryIso3Codes(countries: readonly WorldBankCountryMetadata[]): Set<string> {
  return new Set(countries
    .filter((country) => {
      const region = country.region?.value?.trim();
      return Boolean(region) && region?.toLowerCase() !== "aggregates";
    })
    .map((country) => (country.id ?? "").trim().toUpperCase())
    .filter((code) => /^[A-Z]{3}$/.test(code)));
}

async function readCountryIso3Codes(signal?: AbortSignal): Promise<Set<string>> {
  const params = new URLSearchParams({ format: "json", per_page: "400" });
  const first = await readPage<WorldBankCountryMetadata>(`${WORLD_BANK_SOURCE_URL}country?${params.toString()}&page=1`, signal);
  const countries = first.rows.slice();
  const pages = Math.max(1, Number(first.info.pages) || 1);
  for (let page = 2; page <= pages; page++) {
    const next = await readPage<WorldBankCountryMetadata>(`${WORLD_BANK_SOURCE_URL}country?${params.toString()}&page=${page}`, signal);
    countries.push(...next.rows);
  }
  return nonAggregateCountryIso3Codes(countries);
}

/** Server-side fetch for a single public indicator. The route caches the response for a day. */
export async function loadWorldBankDatasetFromApi(id: string, signal?: AbortSignal): Promise<Dataset> {
  const definition = getWorldBankDatasetDefinition(id);
  if (!definition) throw new Error("This World Bank dataset is not available.");

  const params = new URLSearchParams({ format: "json", source: "2", mrnev: "1", per_page: String(PER_PAGE) });
  const base = `${WORLD_BANK_SOURCE_URL}country/all/indicator/${definition.indicatorCode}?${params.toString()}`;
  const countryIso3Codes = await readCountryIso3Codes(signal);
  const first = await readPage<WorldBankObservation>(`${base}&page=1`, signal);
  const observations = first.rows.slice();
  const pages = Math.max(1, Number(first.info.pages) || 1);
  for (let page = 2; page <= pages; page++) {
    const next = await readPage<WorldBankObservation>(`${base}&page=${page}`, signal);
    observations.push(...next.rows);
  }

  const dataset = buildWorldBankDataset(definition, observations, countryIso3Codes);
  if (dataset.rows.length === 0) throw new Error("No country observations were found for this indicator in the available data history.");
  return dataset;
}


/** Same-origin browser request; keeps the World Bank API call server-side (no CORS dependency). */
export async function loadWorldBankDataset(id: string, signal?: AbortSignal): Promise<Dataset> {
  const response = await fetch(`/api/thematic/world-bank/${encodeURIComponent(id)}`, {
    signal,
    headers: { Accept: "application/json" },
  });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload && typeof payload === "object" && "error" in payload
      ? String((payload as { error?: unknown }).error ?? "")
      : "";
    throw new Error(message || `World Bank data could not be loaded (HTTP ${response.status}).`);
  }
  if (!payload || typeof payload !== "object" || !("id" in payload) || !("rows" in payload)) {
    throw new Error("The World Bank data service returned an unexpected response. Please try again.");
  }
  return payload as Dataset;
}
