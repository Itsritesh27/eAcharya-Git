# Global Economy Explorer — Implementation Notes

## What it does

The new route `/economics-lab/global-economy-explorer` adds a country-level World Bank data explorer to Economics Lab. The older `/economics-lab/development-indicators` activity remains available but is renamed **Development Indicators Practice Comparison** because its inputs are illustrative classroom values rather than observations for real countries. It is inspired by the reference interaction pattern (global indicator selection, country filtering, country profiles and comparisons), but uses eAcharya's existing visual system and the public World Bank World Development Indicators API.

## Included capabilities

- Seven country indicators: GDP growth, total GDP, GDP per capita, consumer-price inflation, unemployment (modelled ILO estimate), population and life expectancy.
- Interactive choropleth map using the project's existing Natural Earth 1:110m country boundaries.
- Country search by name or ISO3 code.
- Filtering by World Bank region and income group; optional GDP-growth bands.
- Sortable country table with observation years.
- Country profile combining the seven available indicators.
- Historical trend chart (2010–2025) for GDP growth, inflation, unemployment and GDP per capita.
- Up-to-three-country comparison.
- CSV export for the currently filtered indicator and country list.
- Classroom interpretation notes that explain what each indicator does and does not show.
- Data-source, observation-year and map-coverage notes.

## Data source and handling

The server-side route requests public World Bank API observations and country metadata. Data is cached for up to 24 hours. It requests the latest non-empty observation per country for each selected indicator. Observation years vary by indicator and country and are displayed beside values. Missing values remain missing; they are never replaced with zero.

The mean KPI is explicitly an unweighted arithmetic mean across countries with data; it is not described as a global weighted rate. The explorer avoids unsupported credit ratings, fabricated AI insights and false real-time claims. Country data is for learning and comparison, not investment or policy advice.

## Files added

- `src/lib/economics-lab/global-economy.ts`
- `src/app/api/economics/global-explorer/route.ts`
- `src/app/api/economics/global-explorer/history/route.ts`
- `src/components/economics-lab/global-economy-map.tsx`
- `src/components/economics-lab/global-economy-explorer.tsx`
- `src/app/economics-lab/global-economy-explorer/page.tsx`

The Economics Lab catalogue and hero have been updated to surface the new feature.

## Database impact

No Supabase migration, schema change or database write was added. The explorer is read-only and requests World Bank data through Next.js server routes.

## Validation notes

The source code's syntax has been checked. A full Next.js build and live World Bank/Netlify integration test still need to be run in an environment with dependencies and outbound network access. The project workspace used for this implementation could not resolve the World Bank API host directly, so live API response validation was not available during packaging.
