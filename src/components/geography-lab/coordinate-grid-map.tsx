"use client";

/**
 * Interactive world map for the Latitude and Longitude Explorer.
 * The graticule is recalculated after zooming, panning, and resizing so the
 * coordinate labels stay readable at both world and local scales.
 */
import "leaflet/dist/leaflet.css";
import * as L from "leaflet";
import { useEffect, useRef } from "react";
import { enableTwoFingerPan } from "./touch-gestures";
import { clampLatitude, wrapLongitude, type LatLng } from "@/lib/geography-lab/coordinates";

export type CoordinateGridMapStatus = "ready" | "tiles-failed" | "error";

interface Props {
  point: LatLng;
  focusPoint: LatLng;
  /** Increment to centre the map on a point entered in the form or sample list. */
  focusVersion: number;
  onPick: (point: LatLng) => void;
  onStatus: (status: CoordinateGridMapStatus) => void;
}

const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';
const MERCATOR_LIMIT = 85.05112878;

function niceInterval(target: number): number {
  if (!Number.isFinite(target) || target <= 0) return 30;
  const magnitude = 10 ** Math.floor(Math.log10(target));
  const scaled = target / magnitude;
  const step = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 5 ? 5 : 10;
  return step * magnitude;
}

function intervalForView(map: L.Map): number {
  const bounds = map.getBounds();
  const size = map.getSize();
  let longitudeSpan = Math.min(360, bounds.getEast() - bounds.getWest());
  if (!Number.isFinite(longitudeSpan) || longitudeSpan <= 0) longitudeSpan = 360;
  const latitudeSpan = Math.max(0.01, bounds.getNorth() - bounds.getSouth());
  // Aim for roughly 100–125 screen pixels between adjacent graticule lines.
  return niceInterval(Math.max(longitudeSpan / Math.max(1, size.x / 115), latitudeSpan / Math.max(1, size.y / 90)));
}

function precisionFor(interval: number): number {
  return Math.max(0, Math.min(6, Math.ceil(-Math.log10(interval))));
}

function formatGridLabel(value: number, axis: "lat" | "lng", interval: number): string {
  const precision = precisionFor(interval);
  const fixed = Math.abs(value).toFixed(precision);
  const trimmed = precision > 0 ? fixed.replace(/0+$/, "").replace(/\.$/, "") : fixed;
  const degree = `${trimmed}°`;
  if (Math.abs(value) < interval / 1000) return "0°";
  return `${degree}${axis === "lat" ? (value > 0 ? "N" : "S") : value > 0 ? "E" : "W"}`;
}

function markerRadius(zoom: number): number {
  // CircleMarker radii are screen pixels, so scale the marker explicitly on zoom.
  return Math.max(8, Math.min(22, 7 + zoom * 0.8));
}

function labelIcon(text: string, axis: "lat" | "lng"): L.DivIcon {
  const width = Math.max(axis === "lng" ? 76 : 66, Math.min(112, Math.ceil(text.length * 7.1 + 12)));
  const textAlign = axis === "lng" ? "center" : "left";
  return L.divIcon({
    className: "",
    iconSize: axis === "lng" ? [76, 20] : [66, 20],
    iconAnchor: axis === "lng" ? [38, 0] : [0, 10],
    html: `<span style="display:inline-block;width:${width}px;box-sizing:border-box;white-space:nowrap;text-align:${textAlign};padding:2px 5px;border:1px solid rgba(148,163,184,.55);border-radius:5px;background:rgba(255,255,255,.88);color:#163047;font:600 11px/15px system-ui,sans-serif;box-shadow:0 1px 3px rgba(15,23,42,.08)">${text}</span>`,
  });
}

export default function CoordinateGridMap({ point, focusPoint, focusVersion, onPick, onStatus }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const gridRef = useRef<L.LayerGroup | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);
  const handlersRef = useRef({ onPick, onStatus });
  const pointRef = useRef(point);

  useEffect(() => {
    handlersRef.current = { onPick, onStatus };
  }, [onPick, onStatus]);

  useEffect(() => {
    pointRef.current = point;
    markerRef.current?.setLatLng([point.lat, point.lng]);
  }, [point]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    let map: L.Map;
    try {
      map = L.map(element, {
        center: [pointRef.current.lat, pointRef.current.lng],
        zoom: 2,
        minZoom: 2,
        maxZoom: 19,
        worldCopyJump: true,
        zoomControl: true,
        scrollWheelZoom: true,
        preferCanvas: true,
      });
      enableTwoFingerPan(map);

      const gridPane = map.createPane("coordinate-grid-lines");
      gridPane.style.zIndex = "410";
      gridPane.style.pointerEvents = "none";
      const labelsPane = map.createPane("coordinate-grid-labels");
      labelsPane.style.zIndex = "650";
      labelsPane.style.pointerEvents = "none";
      const pointPane = map.createPane("coordinate-grid-point");
      pointPane.style.zIndex = "660";
      pointPane.style.pointerEvents = "none";

      const grid = L.layerGroup().addTo(map);
      gridRef.current = grid;

      const tiles = L.tileLayer(TILE_URL, {
        maxZoom: 19,
        attribution: OSM_ATTRIBUTION,
      });
      let tileErrors = 0;
      let warned = false;
      tiles.on("tileerror", () => {
        tileErrors += 1;
        if (tileErrors >= 3 && !warned) {
          warned = true;
          handlersRef.current.onStatus("tiles-failed");
        }
      });
      tiles.on("tileload", () => {
        tileErrors = 0;
        if (warned) {
          warned = false;
          handlersRef.current.onStatus("ready");
        }
      });
      tiles.addTo(map);

      markerRef.current = L.circleMarker([pointRef.current.lat, pointRef.current.lng], {
        pane: "coordinate-grid-point",
        radius: markerRadius(map.getZoom()),
        color: "#7c2d12",
        weight: 3,
        fillColor: "#f97316",
        fillOpacity: 0.95,
        interactive: false,
      }).addTo(map);

      const redrawGrid = () => {
        const bounds = map.getBounds();
        const step = intervalForView(map);
        const precision = precisionFor(step);
        const south = Math.max(-MERCATOR_LIMIT, bounds.getSouth());
        const north = Math.min(MERCATOR_LIMIT, bounds.getNorth());
        let west = bounds.getWest();
        let east = bounds.getEast();
        if (east - west > 360) {
          const centre = map.getCenter().lng;
          west = centre - 180;
          east = centre + 180;
        }

        grid.clearLayers();
        const lineBase: L.PolylineOptions = {
          pane: "coordinate-grid-lines",
          interactive: false,
          lineCap: "round",
          lineJoin: "round",
        };
        const firstLongitude = Math.ceil(west / step) * step;
        const longitudeCount = Math.min(48, Math.floor((east - firstLongitude) / step) + 1);
        for (let index = 0; index < longitudeCount; index += 1) {
          const longitude = Number((firstLongitude + index * step).toFixed(precision + 3));
          const isPrimeMeridian = Math.abs(longitude % 360) < step / 1000;
          grid.addLayer(
            L.polyline([[south, longitude], [north, longitude]], {
              ...lineBase,
              color: isPrimeMeridian ? "#0f766e" : "#64748b",
              opacity: isPrimeMeridian ? 0.9 : 0.58,
              weight: isPrimeMeridian ? 1.8 : 1,
              dashArray: isPrimeMeridian ? undefined : "5 6",
            }),
          );
          const labelLatitude = Math.min(north - 0.1, Math.max(south + 0.1, north - (north - south) * 0.035));
          grid.addLayer(
            L.marker([labelLatitude, longitude], {
              pane: "coordinate-grid-labels",
              icon: labelIcon(formatGridLabel(wrapLongitude(longitude), "lng", step), "lng"),
              interactive: false,
              keyboard: false,
            }),
          );
        }

        const firstLatitude = Math.ceil(south / step) * step;
        const latitudeCount = Math.min(40, Math.floor((north - firstLatitude) / step) + 1);
        for (let index = 0; index < latitudeCount; index += 1) {
          const latitude = Number((firstLatitude + index * step).toFixed(precision + 3));
          const isEquator = Math.abs(latitude) < step / 1000;
          grid.addLayer(
            L.polyline([[latitude, west], [latitude, east]], {
              ...lineBase,
              color: isEquator ? "#0f766e" : "#64748b",
              opacity: isEquator ? 0.9 : 0.58,
              weight: isEquator ? 1.8 : 1,
              dashArray: isEquator ? undefined : "5 6",
            }),
          );
          const labelLongitude = Math.min(east - 0.1, Math.max(west + 0.1, west + (east - west) * 0.025));
          grid.addLayer(
            L.marker([latitude, labelLongitude], {
              pane: "coordinate-grid-labels",
              icon: labelIcon(formatGridLabel(latitude, "lat", step), "lat"),
              interactive: false,
              keyboard: false,
            }),
          );
        }
        markerRef.current?.setRadius(markerRadius(map.getZoom()));
      };

      map.on("click", (event: L.LeafletMouseEvent) => {
        handlersRef.current.onPick({
          lat: clampLatitude(event.latlng.lat),
          lng: wrapLongitude(event.latlng.lng),
        });
      });
      map.on("zoomend moveend resize", redrawGrid);
      mapRef.current = map;
      redrawGrid();
      handlersRef.current.onStatus("ready");

      const observer = new ResizeObserver(() => map.invalidateSize());
      observer.observe(element);

      return () => {
        observer.disconnect();
        map.remove();
        mapRef.current = null;
        gridRef.current = null;
        markerRef.current = null;
      };
    } catch {
      handlersRef.current.onStatus("error");
      return;
    }
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || focusVersion === 0) return;
    const zoom = Math.max(map.getZoom(), 6);
    map.flyTo([focusPoint.lat, focusPoint.lng], zoom, { duration: 0.75 });
  }, [focusVersion, focusPoint]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      style={{ background: "#dbeafe" }}
      role="region"
      aria-label="Interactive world map with latitude and longitude grid. Zoom to see more detailed coordinate labels, and click the map to select a coordinate."
    />
  );
}
