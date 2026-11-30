"use client";

import "leaflet/dist/leaflet.css";
import * as L from "leaflet";
import { useEffect, useRef } from "react";
import type { GeoJsonObject } from "geojson";
import type { BoundaryCollection, BoundaryFeature } from "@/lib/thematic/boundaries";

interface Props {
  boundaries: BoundaryCollection | null;
  values: ReadonlyMap<string, number>;
  selectedIso3: string | null;
  onSelect: (iso3: string) => void;
  formatValue: (value: number) => string;
}

const PALETTE = ["#e7f2ed", "#b6d7c8", "#78b69a", "#368c6d", "#126347"];
const NO_DATA = "#e8e9e7";

function quantileBreaks(values: number[]): number[] {
  const sorted = [...values].sort((a, b) => a - b);
  if (!sorted.length) return [];
  return [0.2, 0.4, 0.6, 0.8].map((q) => sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * q))] ?? sorted[0] ?? 0);
}
function colourFor(value: number | undefined, breaks: number[]): string {
  if (value === undefined || !Number.isFinite(value) || !breaks.length) return NO_DATA;
  const index = breaks.findIndex((cut) => value <= cut);
  return PALETTE[index < 0 ? PALETTE.length - 1 : index] ?? PALETTE[0]!;
}
function makeTooltip(name: string, text: string): HTMLElement {
  const root = document.createElement("div");
  const strong = document.createElement("strong");
  strong.textContent = name;
  const value = document.createElement("div");
  value.textContent = text;
  root.append(strong, value);
  return root;
}

export default function GlobalEconomyMap({ boundaries, values, selectedIso3, onSelect, formatValue }: Props) {
  const elementRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.GeoJSON | null>(null);
  const handlersRef = useRef({ onSelect, formatValue });
  handlersRef.current = { onSelect, formatValue };

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    const map = L.map(element, {
      center: [18, 5], zoom: 1.35, minZoom: 1, maxZoom: 7,
      maxBounds: [[-85, -200], [85, 200]], maxBoundsViscosity: 1,
      zoomControl: true, preferCanvas: true,
      worldCopyJump: false,
    });
    mapRef.current = map;
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(element);
    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !boundaries) return;
    layerRef.current?.remove();
    const breaks = quantileBreaks([...values.values()]);
    const collection = { type: "FeatureCollection", features: boundaries.features } as unknown as GeoJsonObject;
    const layer = L.geoJSON(collection, {
      style: (feature) => {
        const iso3 = String(feature?.properties?.iso3 ?? "");
        const value = values.get(iso3);
        const selected = iso3 === selectedIso3;
        return {
          fillColor: colourFor(value, breaks), fillOpacity: 1,
          color: selected ? "#0a2319" : "#ffffff", weight: selected ? 2 : 0.65,
          opacity: 1,
        };
      },
      onEachFeature: (feature, featureLayer) => {
        const properties = feature.properties as BoundaryFeature["properties"];
        const iso3 = properties.iso3 ?? "";
        const value = values.get(iso3);
        const text = value === undefined ? "No reported observation" : handlersRef.current.formatValue(value);
        featureLayer.bindTooltip(() => makeTooltip(properties.name, text), { sticky: true, direction: "top" });
        if (iso3) featureLayer.on("click", () => handlersRef.current.onSelect(iso3));
      },
    }).addTo(map);
    layerRef.current = layer;
    return () => { layer.remove(); if (layerRef.current === layer) layerRef.current = null; };
  }, [boundaries, values, selectedIso3]);

  return <div className="relative h-[330px] w-full overflow-hidden rounded-xl bg-[#f2f5f1] sm:h-[430px]">
    <div ref={elementRef} className="h-full w-full" aria-label="Interactive world map of economic indicators" role="application" />
    {!boundaries ? <div className="absolute inset-0 flex items-center justify-center bg-sage-50/80 text-sm text-forest-600">Loading world boundaries…</div> : null}
    <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-lg border border-sage-200 bg-white/95 p-2 shadow-sm">
      <p className="text-[10px] font-bold uppercase tracking-wide text-forest-700">Lower</p>
      <div className="mt-1 flex h-2 w-36 overflow-hidden rounded-full">{PALETTE.map((colour) => <span key={colour} className="h-full flex-1" style={{ backgroundColor: colour }}/>)}</div>
      <p className="mt-1 text-right text-[10px] font-bold uppercase tracking-wide text-forest-700">Higher</p><p className="mt-1 flex items-center gap-1 text-[10px] text-forest-500"><span className="inline-block h-2.5 w-2.5 rounded-sm border border-slate-300" style={{ backgroundColor: NO_DATA }}/> No data</p>
    </div>
  </div>;
}
