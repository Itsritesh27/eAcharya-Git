import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validateBoundaries } from "./boundaries";
import { buildRegionIndex } from "./matching";
import { buildSeries } from "./series";
import {
  buildWorldBankDataset,
  getWorldBankDatasetDefinition,
  nonAggregateCountryIso3Codes,
  WORLD_BANK_DATASETS,
  type WorldBankObservation,
} from "./world-bank-datasets";

const geo = validateBoundaries(
  JSON.parse(readFileSync(join(process.cwd(), "public/data/world-countries-110m.geojson"), "utf8")),
);
const index = buildRegionIndex(geo.features);

describe("World Bank thematic datasets", () => {
  it("offers ten distinct, categorised indicators with units", () => {
    expect(WORLD_BANK_DATASETS).toHaveLength(10);
    expect(new Set(WORLD_BANK_DATASETS.map((item) => item.id)).size).toBe(10);
    expect(new Set(WORLD_BANK_DATASETS.map((item) => item.indicatorCode)).size).toBe(10);
    for (const item of WORLD_BANK_DATASETS) {
      expect(item.category.length).toBeGreaterThan(0);
      expect(item.unit.length).toBeGreaterThan(0);
      expect(item.indicatorCode).toMatch(/^[A-Z0-9.]+$/);
    }
  });

  it("keeps the latest non-null observation per country and excludes aggregates", () => {
    const definition = getWorldBankDatasetDefinition("wb-gdp-per-capita")!;
    const observations: WorldBankObservation[] = [
      { country: { id: "IND", value: "India" }, countryiso3code: "IND", date: "2021", value: 2250 },
      { country: { id: "IND", value: "India" }, countryiso3code: "IND", date: "2023", value: 2480 },
      { country: { id: "IND", value: "India" }, countryiso3code: "IND", date: "2024", value: null },
      { country: { id: "USA", value: "United States" }, countryiso3code: "USA", date: "2022", value: 76000 },
      { country: { id: "WLD", value: "World" }, countryiso3code: "WLD", date: "2023", value: 13000 },
      { country: { id: "EAS", value: "East Asia & Pacific" }, countryiso3code: "EAS", date: "2023", value: 8000 },
    ];

    const countryIso3Codes = nonAggregateCountryIso3Codes([
      { id: "IND", region: { value: "South Asia" } },
      { id: "USA", region: { value: "North America" } },
      { id: "WLD", region: { value: "Aggregates" } },
      { id: "EAS", region: { value: "Aggregates" } },
    ]);
    expect([...countryIso3Codes].sort()).toEqual(["IND", "USA"]);
    const dataset = buildWorldBankDataset(definition, observations, countryIso3Codes);
    expect(dataset.rows).toEqual([
      ["India", "IND", "2480", "2023"],
      ["United States", "USA", "76000", "2022"],
    ]);
    expect(dataset.dataLabel).toBe("World Bank data");
    expect(dataset.synthetic).toBe(false);
  });

  it("maps by ISO3 while retaining readable country labels and data years", () => {
    const definition = getWorldBankDatasetDefinition("wb-life-expectancy")!;
    const dataset = buildWorldBankDataset(definition, [
      { country: { id: "IND", value: "India" }, countryiso3code: "IND", date: "2023", value: 67.7 },
      { country: { id: "USA", value: "United States" }, countryiso3code: "USA", date: "2022", value: 77.4 },
    ], new Set(["IND", "USA"]));
    const indicator = dataset.indicators[0]!;
    const series = buildSeries(dataset, indicator, geo.features, index);

    expect(series.regionRecords).toHaveLength(2);
    expect(series.counts.unmatched).toBe(0);
    expect(series.records.map((record) => [record.label, record.year])).toEqual([
      ["India", "2023"],
      ["United States", "2022"],
    ]);
  });
});
