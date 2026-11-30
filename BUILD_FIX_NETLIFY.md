# Netlify build fix — 30 November 2026

## Reported failure
The supplied Netlify log showed that `next build` completed the optimized compilation stage, then failed during lint/type validation because `react/no-unescaped-entities` flagged an apostrophe in JSX text in `src/components/economics-lab/expanded-simulations.tsx` (line 86 in the reported build).

## Changes made
- Escaped the apostrophe as `&apos;` in the Consumer Choice Simulator explanation.
- Removed an unused local variable from the Banking and Money Lab.
- Removed unused imports/formatter from the Global Economy Explorer.
- Stabilized the countries array with `useMemo` to avoid React hook dependency warnings.
- Removed an unused generic type parameter in the Global Economy Explorer API route.

## Data and database impact
These are source-code-only changes. No Supabase migrations were added or executed. No database records, user accounts, courses, assessments, videos or submissions are changed.

## Verification limitations
The changed files were parsed with the installed TypeScript compiler API and the supplied ZIP was checked for archive integrity. A complete `npm run build` could not be run here: dependency installation did not finish, leaving required type packages unavailable. Please deploy this ZIP to a preview deploy first and confirm Netlify's production build before promoting it.
