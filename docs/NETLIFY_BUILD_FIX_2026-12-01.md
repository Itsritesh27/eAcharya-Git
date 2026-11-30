# Netlify build fix — 1 December 2026

## Cause
The latest Netlify log showed a TypeScript error in `src/app/dashboard/teacher/courses/page.tsx`:

`StatusBadge` from `@/components/ui/status-badge` accepts `label` and `tone`, but the teacher course page passed a non-existent `status` prop.

## Change
The page now renders:
- `Published` with the `success` tone when `c.status === "published"`.
- `Draft` with the `warning` tone otherwise.

This is a presentation-only change. It does not modify course records, permissions, migrations, or authentication.

## Validation
- Parsed all 446 TypeScript/TSX files with the globally installed TypeScript parser: no syntax diagnostics.
- Confirmed the only remaining `<StatusBadge status=...>` usages belong to the separate assessment-specific component and are not this shared UI badge.
- `npm ci --no-audit --no-fund` timed out in this environment, so a full `next build` and semantic TypeScript check could not be completed here.
