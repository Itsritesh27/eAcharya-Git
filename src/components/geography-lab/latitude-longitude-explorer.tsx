"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { Compass, MapPin, RotateCcw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { SAMPLE_PLACES } from "@/lib/geography-lab/sample-places";
import { parseCoordinates } from "@/lib/geography-lab/coordinates";
import { interpretCoordinates } from "@/lib/geography-lab/latitude-longitude";
import type { LatLng } from "@/lib/geography-lab/coordinates";
import type { CoordinateGridMapStatus } from "./coordinate-grid-map";

const CoordinateGridMap = dynamic(() => import("./coordinate-grid-map"), {
  ssr: false,
  loading: () => (
    <div role="status" aria-label="Loading world map" className="flex h-full w-full items-center justify-center bg-sky-50">
      <Skeleton className="h-full w-full rounded-none" />
      <span className="sr-only">Loading world map…</span>
    </div>
  ),
});

const INITIAL: LatLng = { lat: 28.6139, lng: 77.209 };

export function LatitudeLongitudeExplorer() {
  const [latText, setLatText] = useState(String(INITIAL.lat));
  const [lngText, setLngText] = useState(String(INITIAL.lng));
  const [point, setPoint] = useState<LatLng>(INITIAL);
  const [focusPoint, setFocusPoint] = useState<LatLng>(INITIAL);
  const [error, setError] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [mapStatus, setMapStatus] = useState<CoordinateGridMapStatus>("ready");
  const [mapFocusVersion, setMapFocusVersion] = useState(0);
  const interpretation = useMemo(() => interpretCoordinates(point), [point]);

  function updatePoint(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseCoordinates(latText, lngText);
    if (!parsed.ok) { setError(parsed.error); return; }
    setPoint(parsed.value);
    setFocusPoint(parsed.value);
    setMapFocusVersion((version) => version + 1);
    setError(null);
    setCopyState("idle");
  }

  function choosePlace(id: string) {
    const place = SAMPLE_PLACES.find((item) => item.id === id);
    if (!place) return;
    setLatText(String(place.lat));
    setLngText(String(place.lng));
    setPoint({ lat: place.lat, lng: place.lng });
    setFocusPoint({ lat: place.lat, lng: place.lng });
    setMapFocusVersion((version) => version + 1);
    setError(null);
    setCopyState("idle");
  }

  function pickMapPoint(nextPoint: LatLng) {
    setPoint(nextPoint);
    setLatText(String(Number(nextPoint.lat.toFixed(4))));
    setLngText(String(Number(nextPoint.lng.toFixed(4))));
    setError(null);
    setCopyState("idle");
  }

  async function copyCoordinates() {
    try {
      await navigator.clipboard.writeText(`${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  function reset() {
    setLatText(String(INITIAL.lat));
    setLngText(String(INITIAL.lng));
    setPoint(INITIAL);
    setFocusPoint(INITIAL);
    setMapFocusVersion((version) => version + 1);
    setError(null);
    setCopyState("idle");
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <Card>
          <CardBody className="space-y-4">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold"><Compass className="h-5 w-5 text-brand-700" aria-hidden /> Coordinate grid</h2>
              <p className="mt-1 text-sm text-forest-600">Explore a real world map with latitude and longitude lines. The grid interval and coordinate labels update automatically as you zoom.</p>
            </div>
            <div className="relative isolate z-0 h-[380px] overflow-hidden rounded-xl border border-sage-200 bg-sky-50 sm:h-[440px]">
              <CoordinateGridMap point={point} focusPoint={focusPoint} focusVersion={mapFocusVersion} onPick={pickMapPoint} onStatus={setMapStatus} />
            </div>
            {mapStatus === "tiles-failed" && <p role="status" className="text-xs text-amber-800">The map background is having trouble loading. Check your internet connection; the coordinate fields remain available.</p>}
            {mapStatus === "error" && <Alert tone="error">The interactive map could not start in this browser. You can still enter coordinates using the fields.</Alert>}
            <p className="text-xs text-forest-600">Zoom in or out to change the graticule spacing. Click or tap anywhere on the map to read that location’s coordinates. Map tiles © OpenStreetMap contributors.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-sage-50 p-3"><p className="text-xs font-semibold text-forest-600">Selected coordinates</p><p className="mt-1 text-lg font-bold text-forest-950">{interpretation.coordinateLabel}</p><p className="text-xs text-forest-600">Decimal: {point.lat.toFixed(4)}, {point.lng.toFixed(4)}</p></div>
              <div className="rounded-xl bg-sage-50 p-3"><p className="text-xs font-semibold text-forest-600">Position on Earth</p><p className="mt-1 font-bold text-forest-950">{interpretation.latitudeHemisphere} · {interpretation.longitudeHemisphere}</p><p className="text-xs text-forest-600">{interpretation.latitudeDegreesFromEquator.toFixed(4)}° from Equator; {interpretation.longitudeDegreesFromPrimeMeridian.toFixed(4)}° from Prime Meridian</p></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={copyCoordinates}>Copy decimal coordinates</Button>
              <Button variant="ghost" size="sm" onClick={reset}><RotateCcw className="h-4 w-4" aria-hidden/> Reset to Delhi</Button>
              <span aria-live="polite" className="self-center text-xs text-forest-600">{copyState === "copied" ? "Coordinates copied." : copyState === "failed" ? "Clipboard unavailable. Select the coordinates above to copy manually." : ""}</span>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-4">
            <div><h2 className="text-lg font-bold">Enter a position</h2><p className="mt-1 text-sm text-forest-600">Latitude: −90° to 90°. Longitude: −180° to 180°.</p></div>
            <form onSubmit={updatePoint} noValidate className="space-y-3">
              <label className="block text-sm font-medium">Latitude (decimal degrees)<Input className="mt-1" inputMode="decimal" value={latText} onChange={(e) => setLatText(e.target.value)} placeholder="28.6139" aria-invalid={!!error}/></label>
              <label className="block text-sm font-medium">Longitude (decimal degrees)<Input className="mt-1" inputMode="decimal" value={lngText} onChange={(e) => setLngText(e.target.value)} placeholder="77.2090" aria-invalid={!!error}/></label>
              {error && <Alert tone="error">{error}</Alert>}
              <Button type="submit" className="w-full">Locate coordinate</Button>
            </form>
            <div>
              <label htmlFor="sample-place" className="block text-sm font-medium">Or use a sample place</label>
              <select id="sample-place" defaultValue="delhi" onChange={(e) => choosePlace(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-sage-300 bg-white px-3 text-sm text-forest-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                {SAMPLE_PLACES.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}
              </select>
            </div>
            <div className="rounded-xl border border-sage-200 p-3 text-sm text-forest-700"><p className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-brand-700" aria-hidden/> Remember</p><p className="mt-1">Latitude is measured north or south of the Equator. Longitude is measured east or west of the Prime Meridian.</p></div>
          </CardBody>
        </Card>
      </div>
      <p className="text-xs text-forest-600">Learning tool only. The web map uses the Mercator projection, which stretches areas near the poles; coordinate values remain geographic latitude and longitude.</p>
    </div>
  );
}
