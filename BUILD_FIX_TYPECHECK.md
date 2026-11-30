Netlify TypeScript build fix

The latest Netlify log shows that the earlier unescaped-apostrophe ESLint error is resolved. The build now reaches TypeScript validation and fails at src/app/tutorials/[lessonId]/page.tsx:92 because the fallback [] is inferred as never[] and does not satisfy LessonOutline's ReadonlySet<string> completedIds prop.

Change: use new Set<string>() for the non-tracking branch. This preserves the component contract and passes an empty completion set for staff/non-tracking views. It does not write to or modify Supabase data.

Verification: source line and archive integrity checked. A complete local production build was not run because dependency installation timed out in this environment. Please run npm run build in the project/Netlify after deploying this source update.
