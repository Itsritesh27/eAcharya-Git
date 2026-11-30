"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState, type ElementType, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowDownToLine, ArrowUpDown, BarChart3, Check, CircleHelp, Globe2, Info, Search, TrendingUp, X } from "lucide-react";
import { BOUNDARY_DISCLAIMER, loadBoundaries, type BoundaryCollection } from "@/lib/thematic/boundaries";
import {
  formatGlobalIndicator,
  GLOBAL_ECONOMIC_INDICATORS,
  type GlobalEconomyCountry,
  type GlobalEconomyPayload,
  type GlobalHistoryPayload,
  type GlobalIndicatorDefinition,
  type GlobalIndicatorId,
  type GlobalIndicatorObservation,
} from "@/lib/economics-lab/global-economy";

const GlobalEconomyMap = dynamic(() => import("./global-economy-map"), {
  ssr: false,
  loading: () => <div className="h-[330px] animate-pulse rounded-xl bg-sage-100 sm:h-[430px]" aria-label="Loading map" />,
});

const initialCompare = ["IND", "USA"];
const compact = (value: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(value);
const dateLabel = (value?: string) => value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

function Panel({ title, subtitle, action, children, className = "" }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-sage-200 bg-white p-4 shadow-card sm:p-5 ${className}`}><div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-bold text-forest-950">{title}</h2>{subtitle ? <p className="mt-1 text-xs leading-5 text-forest-600">{subtitle}</p> : null}</div>{action}</div>{children}</section>;
}

function MetricCard({ title, value, detail, icon: Icon }: { title: string; value: string; detail: string; icon: ElementType }) {
  return <div className="rounded-xl border border-sage-200 bg-white p-4"><div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-forest-600">{title}</p><Icon className="h-4 w-4 text-brand-700" aria-hidden /></div><p className="mt-2 text-2xl font-extrabold tracking-tight text-forest-950">{value}</p><p className="mt-1 text-xs text-forest-500">{detail}</p></div>;
}

function latestObservation(payload: GlobalEconomyPayload | null, id: GlobalIndicatorId, iso3: string): GlobalIndicatorObservation | undefined {
  return payload?.indicators[id]?.find((item) => item.iso3 === iso3);
}

function csvCell(value: unknown): string {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function TrendChart({ points, label }: { points: Array<{ year: number; value: number }>; label: string }) {
  if (!points.length) return <div className="rounded-xl bg-sage-50 p-5 text-sm text-forest-600">Historical observations are not available for this country and indicator.</div>;
  const values = points.map((p) => p.value);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const range = Math.max(0.01, max - min);
  const width = 620;
  const height = 190;
  const left = 40;
  const right = 12;
  const top = 12;
  const bottom = 28;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const x = (index: number) => left + (points.length <= 1 ? plotWidth / 2 : index * plotWidth / (points.length - 1));
  const y = (value: number) => top + (max - value) / range * plotHeight;
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(point.value).toFixed(1)}`).join(" ");
  const zeroY = min <= 0 && max >= 0 ? y(0) : null;
  return <div><svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label={`${label} from ${points[0]?.year} to ${points[points.length - 1]?.year}`}>
    {zeroY !== null ? <line x1={left} x2={width - right} y1={zeroY} y2={zeroY} stroke="#b8c8bf" strokeDasharray="4 4"/> : null}
    {[0, 0.5, 1].map((part) => <g key={part}><line x1={left} x2={width - right} y1={top + plotHeight * part} y2={top + plotHeight * part} stroke="#e6ede8"/><text x={left - 8} y={top + plotHeight * part + 4} textAnchor="end" fontSize="10" fill="#64756d">{(max - range * part).toFixed(1)}</text></g>)}
    <path d={path} fill="none" stroke="#08785a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    {points.map((point, index) => <circle key={point.year} cx={x(index)} cy={y(point.value)} r="3" fill="#08785a"/>)}
    <text x={left} y={height - 6} fontSize="10" fill="#64756d">{points[0]?.year}</text><text x={width - right} y={height - 6} textAnchor="end" fontSize="10" fill="#64756d">{points[points.length - 1]?.year}</text>
  </svg><p className="mt-1 text-xs text-forest-500">Annual observations. Gaps may occur where no value was reported.</p></div>;
}

export function GlobalEconomyExplorer() {
  const [payload, setPayload] = useState<GlobalEconomyPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [boundaries, setBoundaries] = useState<BoundaryCollection | null>(null);
  const [mapError, setMapError] = useState(false);
  const [indicatorId, setIndicatorId] = useState<GlobalIndicatorId>("gdpGrowth");
  const [selectedIso3, setSelectedIso3] = useState("IND");
  const [compareIso3, setCompareIso3] = useState<string[]>(initialCompare);
  const [compareMessage, setCompareMessage] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("all");
  const [incomeLevel, setIncomeLevel] = useState("all");
  const [growthBand, setGrowthBand] = useState("all");
  const [sort, setSort] = useState<"high" | "low" | "name">("high");
  const [visibleCount, setVisibleCount] = useState(18);
  const [history, setHistory] = useState<GlobalHistoryPayload["points"]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetch("/api/economics/global-explorer", { signal: controller.signal, headers: { Accept: "application/json" } })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(typeof data?.error === "string" ? data.error : "Global economic data could not be loaded.");
        return data as GlobalEconomyPayload;
      })
      .then((data) => { setPayload(data); setError(null); })
      .catch((reason: unknown) => { if (!(reason instanceof DOMException && reason.name === "AbortError")) setError(reason instanceof Error ? reason.message : "Global economic data could not be loaded."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadBoundaries(controller.signal).then((data) => { setBoundaries(data); setMapError(false); }).catch(() => { if (!controller.signal.aborted) setMapError(true); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedIso3) {
      setHistory([]);
      setHistoryError(null);
      return;
    }
    const controller = new AbortController();
    setHistoryLoading(true);
    setHistoryError(null);
    fetch(`/api/economics/global-explorer/history?country=${encodeURIComponent(selectedIso3)}&indicator=${encodeURIComponent(indicatorId)}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data?.error || "Historical data could not be loaded.");
        return data as GlobalHistoryPayload;
      })
      .then((data) => setHistory(data.points))
      .catch((reason: unknown) => { if (!(reason instanceof DOMException && reason.name === "AbortError")) setHistoryError(reason instanceof Error ? reason.message : "Historical data could not be loaded."); })
      .finally(() => { if (!controller.signal.aborted) setHistoryLoading(false); });
    return () => controller.abort();
  }, [selectedIso3, indicatorId]);

  const activeIndicator = GLOBAL_ECONOMIC_INDICATORS.find((item) => item.id === indicatorId) ?? GLOBAL_ECONOMIC_INDICATORS[0]!;
  const countries = payload?.countries ?? [];
  const countryByCode = useMemo(() => new Map(countries.map((country) => [country.iso3, country] as const)), [countries]);
  const observationMap = useMemo(() => new Map((payload?.indicators[indicatorId] ?? []).map((item) => [item.iso3, item] as const)), [payload, indicatorId]);
  const mapValues = useMemo(() => new Map([...observationMap.entries()].map(([iso3, item]) => [iso3, item.value])), [observationMap]);
  const availableValues = useMemo(() => [...observationMap.values()].map((item) => item.value), [observationMap]);
  const mean = availableValues.length ? availableValues.reduce((sum, value) => sum + value, 0) / availableValues.length : null;
  const median = useMemo(() => {
    if (!availableValues.length) return null;
    const sorted = [...availableValues].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
  }, [availableValues]);
  const ranked = useMemo(() => countries.flatMap((country) => {
    const observation = observationMap.get(country.iso3);
    return observation ? [{ country, observation }] : [];
  }), [countries, observationMap]);
  const topCountry = useMemo(() => [...ranked].sort((a, b) => b.observation.value - a.observation.value)[0], [ranked]);
  const regions = useMemo(() => [...new Set(countries.map((country) => country.region))].sort((a, b) => a.localeCompare(b)), [countries]);
  const incomeLevels = useMemo(() => [...new Set(countries.map((country) => country.incomeLevel))].sort((a, b) => a.localeCompare(b)), [countries]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    let rows = ranked.filter(({ country, observation }) => {
      if (term && !country.name.toLowerCase().includes(term) && !country.iso3.toLowerCase().includes(term)) return false;
      if (region !== "all" && country.region !== region) return false;
      if (incomeLevel !== "all" && country.incomeLevel !== incomeLevel) return false;
      if (indicatorId === "gdpGrowth" && growthBand !== "all") {
        const value = observation.value;
        if (growthBand === "high" && value <= 5) return false;
        if (growthBand === "moderate" && (value < 2 || value > 5)) return false;
        if (growthBand === "low" && (value < 0 || value >= 2)) return false;
        if (growthBand === "decline" && value >= 0) return false;
      }
      return true;
    });
    rows = [...rows].sort((a, b) => sort === "name" ? a.country.name.localeCompare(b.country.name) : sort === "high" ? b.observation.value - a.observation.value : a.observation.value - b.observation.value);
    return rows;
  }, [ranked, search, region, incomeLevel, growthBand, indicatorId, sort]);

  const selectedCountry = countryByCode.get(selectedIso3);
  const selectedMetrics = GLOBAL_ECONOMIC_INDICATORS.map((definition) => ({ definition, observation: latestObservation(payload, definition.id, selectedIso3) }));
  const compareCountries = compareIso3.map((iso3) => countryByCode.get(iso3)).filter((item): item is GlobalEconomyCountry => Boolean(item));

  const toggleCompare = (iso3: string) => {
    if (compareIso3.includes(iso3)) {
      setCompareIso3((current) => current.filter((item) => item !== iso3));
      setCompareMessage(null);
      return;
    }
    if (compareIso3.length >= 3) {
      setCompareMessage("You can compare up to three countries. Remove one country before adding another.");
      return;
    }
    setCompareIso3((current) => current.includes(iso3) ? current : [...current, iso3]);
    setCompareMessage(null);
  };

  const exportCsv = () => {
    const rows = [["Country", "ISO3", "World Bank region", "Income group", activeIndicator.label, "Observation year", "Source"]];
    for (const { country, observation } of filtered) rows.push([country.name, country.iso3, country.region, country.incomeLevel, String(observation.value), String(observation.year), "World Bank WDI"]);
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `eAcharya-${indicatorId}-country-data.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const observationError = payload?.indicatorErrors[indicatorId];
  const regionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const { country } of ranked) counts.set(country.region, (counts.get(country.region) ?? 0) + 1);
    return counts;
  }, [ranked]);

  return <div className="container-page py-8 sm:py-10">
    <Link href="/economics-lab" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"><ArrowLeft className="h-4 w-4"/> Economics Lab</Link>
    <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl"><p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">World economies · Real country indicators</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-forest-950 sm:text-4xl">Global Economy Explorer</h1><p className="mt-3 max-w-3xl text-base leading-7 text-forest-700">Explore how economies differ. Select an indicator, filter countries, inspect the world map, compare countries and follow changes over time.</p></div>
      <div className="flex flex-wrap items-center gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800"><Globe2 className="h-3.5 w-3.5"/> World Bank data</span><span className="rounded-full border border-sage-200 bg-white px-3 py-1.5 text-xs text-forest-600">Latest available observations</span></div>
    </div>

    <div className="mt-7 rounded-2xl border border-sage-200 bg-white p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-forest-950">Choose an economic indicator</h2><p className="mt-1 text-xs text-forest-500">Each country displays its latest reported value; observation years can differ.</p></div><label className="flex items-center gap-2 text-xs font-semibold text-forest-600">Indicator<select value={indicatorId} onChange={(event) => { setIndicatorId(event.target.value as GlobalIndicatorId); setVisibleCount(18); }} className="max-w-[230px] rounded-lg border border-sage-300 bg-white px-3 py-2 text-sm text-forest-900">{GLOBAL_ECONOMIC_INDICATORS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label></div>
      <p className="mt-3 text-sm leading-6 text-forest-600">{activeIndicator.description}</p>
      {observationError ? <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">This indicator is temporarily unavailable: {observationError}</p> : null}
    </div>

    {error ? <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-5"><p className="font-semibold text-rose-900">Economic data could not be loaded</p><p className="mt-1 text-sm text-rose-800">{error}</p><button type="button" onClick={() => window.location.reload()} className="mt-3 rounded-lg bg-rose-800 px-3 py-2 text-sm font-semibold text-white">Try again</button></div> : null}

    <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard title="Economies with data" value={loading ? "…" : observationMap.size.toLocaleString("en-US")} detail="Countries with a reported value" icon={Globe2}/>
      <MetricCard title="Mean of available economies" value={mean === null ? "—" : formatGlobalIndicator(mean, activeIndicator)} detail="Unweighted arithmetic mean" icon={BarChart3}/>
      <MetricCard title="Median country value" value={median === null ? "—" : formatGlobalIndicator(median, activeIndicator)} detail="Middle value across available economies" icon={ArrowUpDown}/>
      <MetricCard title="Highest reported value" value={topCountry ? formatGlobalIndicator(topCountry.observation.value, activeIndicator) : "—"} detail={topCountry ? `${topCountry.country.name} · ${topCountry.observation.year}` : "Waiting for data"} icon={TrendingUp}/>
    </div>

    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(300px,0.75fr)]">
      <Panel title="Global economic map" subtitle={`${activeIndicator.label} · Click a country to inspect its indicators`} action={<span className="text-xs text-forest-500">Select a country on the map</span>}>
        {mapError ? <div className="flex h-[330px] items-center justify-center rounded-xl bg-sage-50 p-5 text-center text-sm text-forest-600 sm:h-[430px]">The map boundary file could not be loaded. You can still explore and compare every country using the table below.</div> : <GlobalEconomyMap boundaries={boundaries} values={mapValues} selectedIso3={selectedIso3} onSelect={setSelectedIso3} formatValue={(value: number) => formatGlobalIndicator(value, activeIndicator)}/>}
        <p className="mt-3 text-xs leading-5 text-forest-500">Map boundaries: Natural Earth 1:110m country boundaries. Some small countries and territories may not appear at this scale. The country list below is based on World Bank country metadata.</p>
      </Panel>

      <div className="space-y-5">
        <Panel title="Country profile" subtitle={selectedCountry ? `${selectedCountry.region} · ${selectedCountry.incomeLevel}` : "Select a country"}>
          {selectedCountry ? <><div className="flex items-start justify-between gap-3"><div><h3 className="text-2xl font-extrabold text-forest-950">{selectedCountry.name}</h3><p className="mt-1 text-xs text-forest-500">ISO3: {selectedCountry.iso3}</p></div><button type="button" onClick={() => toggleCompare(selectedCountry.iso3)} className={`rounded-lg px-3 py-2 text-xs font-semibold ${compareIso3.includes(selectedCountry.iso3) ? "bg-emerald-100 text-emerald-900" : "border border-sage-300 text-forest-700 hover:bg-sage-50"}`}>{compareIso3.includes(selectedCountry.iso3) ? <><Check className="mr-1 inline h-3.5 w-3.5"/> Comparing</> : "+ Compare"}</button></div>
            <div className="mt-4 grid grid-cols-2 gap-2">{selectedMetrics.map(({ definition, observation }) => <div key={definition.id} className={`rounded-xl p-3 ${definition.id === indicatorId ? "bg-emerald-50 ring-1 ring-emerald-200" : "bg-sage-50"}`}><p className="text-[11px] font-semibold text-forest-600">{definition.shortLabel}</p><p className="mt-1 text-lg font-extrabold text-forest-950">{observation ? formatGlobalIndicator(observation.value, definition) : "—"}</p><p className="mt-1 text-[10px] text-forest-500">{observation ? `Year ${observation.year}` : "No reported value"}</p></div>)}</div>
            <p className="mt-3 text-xs leading-5 text-forest-500">Values are not necessarily from the same year. Check each observation year before drawing comparisons.</p>
          </> : <p className="text-sm text-forest-500">Choose a country from the map or country list to inspect its reported indicators.</p>}
        </Panel>
        <Panel title="Historical trend" subtitle={`${selectedCountry?.name ?? selectedIso3} · ${activeIndicator.label} · 2010–2025`}>
          {historyLoading ? <div className="h-44 animate-pulse rounded-xl bg-sage-50"/> : historyError ? <p className="text-sm text-amber-800">{historyError}</p> : <TrendChart points={history} label={activeIndicator.label}/>}
        </Panel>
      </div>
    </div>

    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.75fr)]">
      <Panel title="Explore countries" subtitle={`${filtered.length.toLocaleString("en-US")} economies match your filters`} action={<button type="button" onClick={exportCsv} disabled={!filtered.length} className="inline-flex items-center gap-1.5 rounded-lg border border-sage-300 px-3 py-2 text-xs font-semibold text-forest-700 hover:bg-sage-50 disabled:opacity-40"><ArrowDownToLine className="h-3.5 w-3.5"/> Export CSV</button>}>
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          <label className="relative md:col-span-2"><span className="sr-only">Search countries</span><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-400"/><input value={search} onChange={(event) => { setSearch(event.target.value); setVisibleCount(18); }} placeholder="Search country or ISO code" className="w-full rounded-lg border border-sage-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-brand-500"/></label>
          <select aria-label="Filter by World Bank region" value={region} onChange={(event) => { setRegion(event.target.value); setVisibleCount(18); }} className="rounded-lg border border-sage-300 bg-white px-3 py-2.5 text-sm"><option value="all">All regions</option>{regions.map((item) => <option key={item}>{item}</option>)}</select>
          <select aria-label="Filter by income group" value={incomeLevel} onChange={(event) => { setIncomeLevel(event.target.value); setVisibleCount(18); }} className="rounded-lg border border-sage-300 bg-white px-3 py-2.5 text-sm"><option value="all">All income groups</option>{incomeLevels.map((item) => <option key={item}>{item}</option>)}</select>
          {indicatorId === "gdpGrowth" ? <select aria-label="Filter by GDP growth range" value={growthBand} onChange={(event) => { setGrowthBand(event.target.value); setVisibleCount(18); }} className="rounded-lg border border-sage-300 bg-white px-3 py-2.5 text-sm"><option value="all">All growth rates</option><option value="high">High growth (&gt;5%)</option><option value="moderate">Moderate (2–5%)</option><option value="low">Low (0–2%)</option><option value="decline">Negative growth</option></select> : null}
          <select aria-label="Sort countries" value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} className="rounded-lg border border-sage-300 bg-white px-3 py-2.5 text-sm"><option value="high">Highest first</option><option value="low">Lowest first</option><option value="name">Country name A–Z</option></select>
        </div>
        {loading ? <div className="mt-5 space-y-2">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-12 animate-pulse rounded-lg bg-sage-50"/>)}</div> : <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[610px] border-collapse text-left text-sm"><thead><tr className="border-b border-sage-200 text-xs text-forest-500"><th className="px-2 py-3 font-semibold">Country</th><th className="px-2 py-3 font-semibold">Region / income</th><th className="px-2 py-3 text-right font-semibold">{activeIndicator.shortLabel}</th><th className="px-2 py-3 text-right font-semibold">Year</th><th className="px-2 py-3 text-right font-semibold">Action</th></tr></thead><tbody>{filtered.slice(0, visibleCount).map(({ country, observation }) => <tr key={country.iso3} className={`border-b border-sage-100 ${selectedIso3 === country.iso3 ? "bg-emerald-50/70" : "hover:bg-sage-50"}`}><td className="px-2 py-3"><button type="button" onClick={() => setSelectedIso3(country.iso3)} className="text-left font-semibold text-forest-950 hover:text-brand-700">{country.name}<span className="ml-2 text-[10px] font-normal text-forest-400">{country.iso3}</span></button></td><td className="px-2 py-3"><p className="text-xs text-forest-700">{country.region}</p><p className="text-[10px] text-forest-500">{country.incomeLevel}</p></td><td className="px-2 py-3 text-right font-bold tabular-nums text-forest-900">{formatGlobalIndicator(observation.value, activeIndicator)}</td><td className="px-2 py-3 text-right text-xs tabular-nums text-forest-600">{observation.year}</td><td className="px-2 py-3 text-right"><button type="button" onClick={() => toggleCompare(country.iso3)} className={`rounded-md px-2 py-1 text-xs font-semibold ${compareIso3.includes(country.iso3) ? "bg-emerald-100 text-emerald-900" : "border border-sage-300 text-forest-700 hover:bg-sage-50"}`}>{compareIso3.includes(country.iso3) ? "Added" : "Compare"}</button></td></tr>)}</tbody></table>{filtered.length === 0 ? <p className="py-8 text-center text-sm text-forest-500">No countries match these filters.</p> : null}{filtered.length > visibleCount ? <button type="button" onClick={() => setVisibleCount((count) => count + 18)} className="mt-3 w-full rounded-lg border border-sage-300 px-3 py-2.5 text-sm font-semibold text-forest-700 hover:bg-sage-50">Show more countries</button> : null}</div>}
      </Panel>

      <div className="space-y-5">
        <Panel title="Country comparison" subtitle="Choose up to three countries to compare the selected indicator.">
          <div className="space-y-3">{compareCountries.length ? compareCountries.map((country) => {
            const observation = observationMap.get(country.iso3);
            const maximum = Math.max(1, ...compareCountries.map((item) => Math.abs(observationMap.get(item.iso3)?.value ?? 0)));
            const width = observation ? Math.min(100, Math.abs(observation.value) / maximum * 100) : 0;
            return <div key={country.iso3}><div className="mb-1 flex items-center justify-between gap-2 text-xs"><button type="button" onClick={() => setSelectedIso3(country.iso3)} className="font-semibold text-forest-800 hover:text-brand-700">{country.name}</button><span className="font-bold tabular-nums text-forest-950">{observation ? formatGlobalIndicator(observation.value, activeIndicator) : "—"}</span><button type="button" onClick={() => toggleCompare(country.iso3)} aria-label={`Remove ${country.name} from comparison`} className="text-forest-400 hover:text-rose-700"><X className="h-3.5 w-3.5"/></button></div><div className="h-2.5 overflow-hidden rounded-full bg-sage-100"><div className={`h-full rounded-full ${observation && observation.value < 0 ? "bg-rose-600" : "bg-brand-700"}`} style={{ width: `${width}%` }}/></div><p className="mt-1 text-[10px] text-forest-500">{observation ? `Observation year ${observation.year}` : "No observation"}</p></div>;
          }) : <p className="rounded-lg bg-sage-50 p-3 text-sm text-forest-600">Choose countries from the table or country profile to compare them here.</p>}</div>
          {compareMessage ? <p role="status" className="mt-3 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">{compareMessage}</p> : null}
          <p className="mt-4 text-xs leading-5 text-forest-500">Comparison uses the latest available observation for each economy. Different observation years can affect interpretation.</p>
        </Panel>
        <Panel title="What should I notice?" subtitle="A guided data-reading prompt">
          <div className="rounded-xl bg-sage-50 p-4"><p className="text-sm font-bold text-forest-950">{activeIndicator.label}</p><p className="mt-2 text-sm leading-6 text-forest-700">{activeIndicator.teachingNote}</p><div className="mt-3 flex items-start gap-2 text-xs leading-5 text-forest-600"><Info className="mt-0.5 h-4 w-4 shrink-0"/>Compare countries carefully: indicator definitions, coverage and observation years may differ.</div></div>
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950"><strong>Think like an economist:</strong> Does a higher value always mean a better outcome? Which other indicators would you need before reaching a conclusion?</div>
        </Panel>
      </div>
    </div>

    <div className="mt-5 rounded-2xl border border-sage-200 bg-white p-4 text-xs leading-6 text-forest-600 sm:p-5">
      <div className="flex items-center gap-2 font-bold text-forest-900"><CircleHelp className="h-4 w-4"/> Data, methodology and limitations</div>
      <p className="mt-2"><strong>Source:</strong> {payload?.sourceName ?? "World Bank, World Development Indicators (WDI)."} Country metadata and indicators are requested from the public World Bank API. <a href="https://data.worldbank.org/" target="_blank" rel="noreferrer" className="font-semibold text-brand-700 underline">Open World Bank Data</a>.</p>
      <p><strong>Retrieved by eAcharya:</strong> {payload ? dateLabel(payload.retrievedAt) : "Not yet loaded"}. Data is cached for up to 24 hours. This is not a live market feed. Each country-indicator pair shows its latest non-empty observation, so years can vary.</p>
      <p><strong>Important:</strong> GDP is not the same as household income or quality of life. GDP per capita is an average, not a measure of income distribution. Unemployment figures use modelled ILO estimates. Missing values are not treated as zero.</p>
      <p><strong>Map note:</strong> {BOUNDARY_DISCLAIMER} Country records remain available in the table where the World Bank supplies metadata.</p>
      <p className="mt-1">{[...regionCounts.entries()].length} World Bank regions represented · {loading ? "Loading country coverage…" : `${countries.length} economy records in country metadata`}</p>
    </div>
  </div>;
}
