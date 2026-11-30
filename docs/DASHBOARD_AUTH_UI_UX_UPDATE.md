# Dashboard, Teacher, Student and Authentication UX Update

## Included changes

### Shared dashboard design
- A common `PageHeader` supports breadcrumbs, eyebrow text, description and right-side primary action.
- Standard `StatusBadge` variants are available for published/draft and other states.
- Dashboard loading and error screens share a common responsive layout.
- Dashboard content width, mobile spacing, table overflow and common button touch targets are more consistent.
- The common page heading has been applied to the principal student, teacher, admin, profile, settings and video-management routes.

### Student dashboard
- Keeps the next lesson prominent under Continue learning.
- Separates upcoming assessments, Geography game progress, recent learning activity and derived milestones.
- Recent activity is built from the existing lesson-progress records and available game attempts.
- Milestones are informal progress cues, not grades or certificates.

### Teacher video workspace
- Shows every course available to teachers and identifies class, subject, course status, chapter count, video count and course update date.
- Individual video rows show Published/Hidden status, lesson update date and a learner-facing preview link.
- Uses the existing `lesson_progress` records to show unique learners with saved progress, completed learners, latest activity date and average latest saved playback position.
- The analytics are deliberately labelled as saved-position metrics. They are not total watch time, total plays, or video retention analytics.
- The RPC returns aggregate counts only; it does not expose student names, profile IDs, notes or individual progress rows.

### Signup and password recovery
- If Supabase returns an active session after signup (the expected response when email confirmations are disabled), the new student is redirected directly to `/dashboard`.
- The obsolete “check your email for a confirmation message” popup is removed.
- If Supabase returns no active session, the UI uses a neutral account-activation message rather than falsely claiming that a confirmation email was sent.
- Forgot password keeps a generic success response to avoid disclosing whether an email address has an account. It gives clearer next steps and safe rate-limit/error handling.
- The reset-password screen adds show/hide controls and clearer success/error messaging.

## Supabase migration

One optional, additive migration is included:

`supabase/migrations/20261201000002_teacher_video_watch_analytics.sql`

It creates or replaces only the `public.get_teacher_unit_video_analytics(uuid)` function and adjusts execute grants for that function. It reads the existing `public.lesson_progress` and `public.lessons` tables.

It does **not** create, alter, truncate, update or delete existing tables or records. It does not change profile roles, course ownership, enrolments or lesson progress. It only enables authorised teacher/admin sessions to read aggregate analytics for a chapter.

Apply this migration once in Supabase SQL Editor or through the project's normal migration workflow if you want the teacher analytics panel to display data. Until it is applied, the video page shows an explanatory notice and normal upload/preview functions remain available.

The existing all-teacher course-upload migration remains in the project unchanged. This update does not modify its access rules.

## Auth configuration notes

Disabling email confirmation in Supabase affects signup, not password recovery. Password reset still sends an email through the configured Supabase email provider. Ensure the deployed site's callback URL is allowed in Supabase Authentication URL Configuration, and that the recovery email template points through `/auth/callback?next=/auth/reset-password`.

## Verification status

- 38 changed TypeScript/TSX files passed TypeScript transpile/syntax parsing with zero syntax diagnostics.
- The analytics migration was reviewed against the existing `lesson_progress` schema (`user_id`, `lesson_id`, `status`, `position_seconds`, `last_accessed_at`).
- ZIP archive integrity was checked after packaging.
- A complete Next.js production build, full semantic typecheck, ESLint run, browser test and live Supabase/RLS test were not completed in this environment because dependency installation timed out. Do not treat syntax parsing as a full production-build pass.
