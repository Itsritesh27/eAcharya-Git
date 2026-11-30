# eAcharya UI/UX Update

## Course covers
- Course cards now use original, responsive subject-aware cover artwork.
- Geography and Economics have separate art direction.
- Course title keywords select different visual motifs for physical/human/India-focused Geography and village/development/statistics/micro/macro Economics.
- Existing HTTPS custom course thumbnails remain supported and take precedence.

## UI changes
- Refreshed the shared course card used in public and student course areas.
- Refreshed teacher dashboard and teacher course catalogue cards.
- Reworked the course detail header to use a full-width subject-aware cover on mobile and desktop.
- Reorganised the public course catalogue with search, subject/class filters, result count and clearer empty states.

## Safety
No Supabase migration, database writes, deletion, RLS changes or role-guard changes are included.

## Validation
Changed TSX files passed TypeScript transpilation syntax diagnostics. A complete production build, ESLint/typecheck and browser visual QA have not been completed in this environment because dependency installation timed out. Run the full checks in the repository with its pinned Node version before production deployment.
