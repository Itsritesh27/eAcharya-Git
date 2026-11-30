# Netlify build fix — teacher video analytics prop

The Netlify build reached TypeScript checking and reported that
`src/app/dashboard/videos/[unitId]/page.tsx` rendered `VideoList` without the
required `analyticsAvailable` prop.

The chapter loader already returns `chapter.analyticsAvailable`, based on
whether the aggregate analytics RPC is available. The page now passes that
value to `VideoList`:

```tsx
analyticsAvailable={chapter.analyticsAvailable}
```

This preserves the intended behaviour: if the optional analytics RPC is not
installed or unavailable, the video list explains that analytics are disabled;
if available, it can render aggregated playback metrics. No database schema,
records, or permissions were changed by this source fix.

The other `VideoList` call site under `dashboard/teacher/videos/[unitId]` was
already passing the property and remains unchanged.

Validation performed: TSX transpile/syntax check and ZIP integrity check.
A full Next.js production build could not be completed in this workspace because
the local dependency/type-definition installation is incomplete. Run Netlify's
build again to verify the full project.
