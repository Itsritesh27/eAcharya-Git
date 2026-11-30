# Geography map updates

## Latitude and Longitude Explorer

- Replaced the fixed SVG grid with an interactive OpenStreetMap world basemap.
- Longitude and latitude graticules are recalculated after zooming, panning and resizing. Grid intervals become finer as the user zooms in, and labels include the correct hemisphere.
- Clicking or tapping the map selects a coordinate and updates the decimal fields. Submitting a coordinate or choosing a sample place recentres the map.
- The selected point marker increases in screen size at closer zoom levels.
- OpenStreetMap attribution is displayed by the map; the tile background requires an internet connection.

## Thematic Map Studio

- Replaced the Natural Earth de-facto India country polygon with a valid, generalised outer outline derived from the project's existing `public/maps/india-state-boundaries.svg`.
- The India-claimed outline includes the northern Jammu & Kashmir and Ladakh extent and shows the area commonly referred to in India as PoK inside the India outline. India is kept last in the country feature list and is brought to front after hover/selection styling.
- All other country geometries remain from Natural Earth 1:110m.

## Source and representation notes

- The world country dataset is Natural Earth 1:110m Admin 0 (public domain).
- The replacement India outline is adapted from the project's existing SimpleMaps-metadata state-boundary SVG. Confirm the source terms before public redistribution.
- This is an India-claimed educational depiction, not a universal statement of recognition. Disputed-border depictions vary by source and authority. It is not a navigation or legal-boundary dataset.
- The Survey of India publishes an [Official Boundary of India reference page](https://surveyofindia.gov.in/pages/public-awareness). The project outline is not represented as a direct download of that official vector dataset.

## Verification

- `scripts/build-boundaries.mjs` syntax check passed.
- World GeoJSON contains 177 features; India is last and its geometry is valid.
- A full Next.js typecheck/build could not be run in this container because project dependencies are not installed. Run `npm ci`, then `npm run typecheck` and `npm run build` in the project environment.
