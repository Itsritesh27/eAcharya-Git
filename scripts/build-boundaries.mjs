// Builds public/data/world-countries-110m.geojson from Natural Earth's 1:110m
// Admin 0 countries (public domain, https://www.naturalearthdata.com/).
//
// Usage: node scripts/build-boundaries.mjs <path-to-ne_110m_admin_0_countries.geojson>
//
// The script keeps the properties the Thematic Map Studio needs, rounds
// coordinates to 3 decimals, and derives one symbol anchor per country. It
// then replaces the de-facto India polygon with the bundled India-claimed
// outline (including Jammu & Kashmir and Ladakh) and places India last so its
// fill is drawn above overlapping neighbouring-country source polygons.
import { readFileSync, writeFileSync } from "node:fs";

const src = process.argv[2];
if (!src) throw new Error("Pass the path to ne_110m_admin_0_countries.geojson");
const input = JSON.parse(readFileSync(src, "utf8"));
const round = (n) => Math.round(n * 1000) / 1000;
const valid = (s, re) => (typeof s === "string" && re.test(s) ? s : null);

function roundCoords(c) {
  return typeof c[0] === "number" ? [round(c[0]), round(c[1])] : c.map(roundCoords);
}

function ringArea2(ring) {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  return a; // twice the signed area
}
function ringCentroid(ring) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const f = ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    a += f; cx += (ring[j][0] + ring[i][0]) * f; cy += (ring[j][1] + ring[i][1]) * f;
  }
  return a === 0 ? ring[0] : [cx / (3 * a), cy / (3 * a)];
}
function anchor(geom) {
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
  let best = null;
  for (const p of polys) {
    const area = Math.abs(ringArea2(p[0]));
    if (!best || area > best.area) best = { area, ring: p[0] };
  }
  const [lng, lat] = ringCentroid(best.ring);
  return [round(lat), round(lng)];
}

const features = input.features.map((f) => {
  const p = f.properties;
  const iso3 = valid(p.ISO_A3_EH, /^[A-Z]{3}$/) ?? valid(p.ADM0_A3, /^[A-Z]{3}$/);
  const iso2 = valid(p.ISO_A2_EH, /^[A-Z]{2}$/);
  const [alat, alng] = anchor(f.geometry);
  return {
    type: "Feature",
    properties: {
      name: p.NAME, nameLong: p.NAME_LONG, admin: p.ADMIN, formal: p.FORMAL_EN ?? null, brk: p.BRK_NAME ?? null,
      iso3, iso2, continent: p.CONTINENT, pop: p.POP_EST, popYear: p.POP_YEAR, alat, alng,
    },
    geometry: { type: f.geometry.type, coordinates: roundCoords(f.geometry.coordinates) },
  };
});

const indiaOutline = JSON.parse(readFileSync("public/data/india-claimed-outline.geojson", "utf8"));
const outlineFeature = indiaOutline.features?.find((f) => f?.properties?.name === "India");
if (!outlineFeature?.geometry) throw new Error("public/data/india-claimed-outline.geojson is missing the India outline feature.");
const indiaFeature = features.find((f) => f.properties.iso3 === "IND");
if (!indiaFeature) throw new Error("The Natural Earth source does not contain an India feature (ISO3 IND).");
indiaFeature.geometry = outlineFeature.geometry;
[indiaFeature.properties.alat, indiaFeature.properties.alng] = anchor(indiaFeature.geometry);
const orderedFeatures = features.filter((f) => f.properties.iso3 !== "IND").concat(indiaFeature);

const out = { type: "FeatureCollection", features: orderedFeatures };
writeFileSync("public/data/world-countries-110m.geojson", JSON.stringify(out));
console.log(orderedFeatures.length, "features");
console.log("India uses the bundled claimed-extent outline and is drawn last.");
console.log("missing iso3:", orderedFeatures.filter((f) => !f.properties.iso3).map((f) => f.properties.name));
console.log("missing iso2:", orderedFeatures.filter((f) => !f.properties.iso2).map((f) => f.properties.name));
