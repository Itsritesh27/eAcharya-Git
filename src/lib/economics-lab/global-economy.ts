/** Public World Bank indicators used by the Global Economy Explorer. */
export interface GlobalIndicatorDefinition {
  id: string;
  label: string;
  shortLabel: string;
  code: string;
  unit: string;
  description: string;
  format: "percent" | "currency" | "currencyPerCapita" | "population" | "years";
  decimals?: number;
  teachingNote: string;
}

export const GLOBAL_ECONOMIC_INDICATORS: readonly GlobalIndicatorDefinition[] = [
  {
    id: "gdpGrowth", label: "GDP growth", shortLabel: "GDP growth", code: "NY.GDP.MKTP.KD.ZG", unit: "% annual", format: "percent", decimals: 2,
    description: "Annual percentage growth in real gross domestic product.",
    teachingNote: "GDP growth measures how quickly the value of an economy's output is changing after adjusting for price changes. Positive growth does not by itself show how income is distributed.",
  },
  {
    id: "gdp", label: "GDP (current US$)", shortLabel: "Total GDP", code: "NY.GDP.MKTP.CD", unit: "current US dollars", format: "currency", decimals: 2,
    description: "Gross domestic product measured in current US dollars.",
    teachingNote: "Total GDP describes the size of an economy, not the average income or living standard of every person. Exchange-rate movements can affect comparisons in US dollars.",
  },
  {
    id: "gdpPerCapita", label: "GDP per capita", shortLabel: "GDP per capita", code: "NY.GDP.PCAP.CD", unit: "current US dollars per person", format: "currencyPerCapita", decimals: 2,
    description: "GDP divided by the midyear population, in current US dollars per person.",
    teachingNote: "GDP per capita is an average. It does not reveal inequality or how income is distributed among people.",
  },
  {
    id: "inflation", label: "Inflation (consumer prices)", shortLabel: "Inflation", code: "FP.CPI.TOTL.ZG", unit: "% annual", format: "percent", decimals: 2,
    description: "Annual percentage change in consumer prices.",
    teachingNote: "Inflation is the rate at which the general price level rises. A lower inflation rate does not necessarily mean that prices have fallen.",
  },
  {
    id: "unemployment", label: "Unemployment", shortLabel: "Unemployment", code: "SL.UEM.TOTL.ZS", unit: "% of labour force", format: "percent", decimals: 2,
    description: "Unemployment as a percentage of the total labour force (modelled ILO estimate).",
    teachingNote: "Unemployment rates depend on labour-force definitions and estimation methods. They do not include everyone who is outside the labour force.",
  },
  {
    id: "population", label: "Population", shortLabel: "Population", code: "SP.POP.TOTL", unit: "people", format: "population", decimals: 0,
    description: "Total population, midyear estimate.",
    teachingNote: "Population size helps explain the scale of a country, but it should be considered alongside land area, age structure and other demographic indicators.",
  },
  {
    id: "lifeExpectancy", label: "Life expectancy at birth", shortLabel: "Life expectancy", code: "SP.DYN.LE00.IN", unit: "years", format: "years", decimals: 1,
    description: "Expected years of life at birth under current mortality conditions.",
    teachingNote: "Life expectancy is a population-level summary measure. It is not a prediction of how long any particular person will live.",
  },
] as const;

export type GlobalIndicatorId = (typeof GLOBAL_ECONOMIC_INDICATORS)[number]["id"];
export const GLOBAL_INDICATOR_BY_ID = Object.fromEntries(GLOBAL_ECONOMIC_INDICATORS.map((item) => [item.id, item])) as Record<GlobalIndicatorId, GlobalIndicatorDefinition>;

export interface GlobalEconomyCountry {
  iso3: string;
  name: string;
  region: string;
  incomeLevel: string;
}

export interface GlobalIndicatorObservation {
  iso3: string;
  value: number;
  year: number;
}

export interface GlobalEconomyPayload {
  retrievedAt: string;
  sourceName: string;
  countries: GlobalEconomyCountry[];
  indicators: Partial<Record<GlobalIndicatorId, GlobalIndicatorObservation[]>>;
  indicatorErrors: Partial<Record<GlobalIndicatorId, string>>;
}

export interface GlobalHistoryPayload {
  iso3: string;
  indicatorId: GlobalIndicatorId;
  points: Array<{ year: number; value: number }>;
}

export function formatGlobalIndicator(value: number, definition: GlobalIndicatorDefinition): string {
  if (!Number.isFinite(value)) return "—";
  const decimals = definition.decimals ?? 1;
  if (definition.format === "percent") return `${value.toLocaleString("en-US", { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}%`;
  if (definition.format === "currencyPerCapita") return `US$${value.toLocaleString("en-US", { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}`;
  if (definition.format === "currency") {
    const abs = Math.abs(value);
    const [scaled, suffix] = abs >= 1e12 ? [value / 1e12, "T"] : abs >= 1e9 ? [value / 1e9, "B"] : abs >= 1e6 ? [value / 1e6, "M"] : [value, ""];
    return `US$${scaled.toLocaleString("en-US", { maximumFractionDigits: decimals })}${suffix}`;
  }
  if (definition.format === "population") return Math.round(value).toLocaleString("en-US");
  return `${value.toLocaleString("en-US", { maximumFractionDigits: decimals, minimumFractionDigits: decimals })} years`;
}
