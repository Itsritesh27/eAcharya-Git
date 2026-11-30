# Implementation Notes — Games, Dashboard and Admin

## Change map

| Area | Files / route | Purpose |
|---|---|---|
| Geography Lab | `src/components/geography-lab/sections.tsx`, `src/app/geography-lab/page.tsx` | Dedicated Games section with Geo Detective and Flag Challenge; recent student activity summary |
| Game persistence | `src/lib/learning-games/attempt-actions.ts`, both game components | Store formative student practice attempts |
| Shared dashboard shell | `src/app/dashboard/layout.tsx`; 32 dashboard page modules | One common shell while preserving page-level role guards |
| Shared UI | `src/components/ui/page-header.tsx`, `status-badge.tsx` | Standard page title/action and status treatment |
| Course administration | `src/lib/admin/actions.ts`, `src/components/admin/course-management-table.tsx`, `/dashboard/admin/courses` | Lead-teacher assignment and draft/published status |
| Teacher activity report | `src/components/reports/learning-game-analytics.tsx`, `/dashboard/teacher/analytics` | Show game activity for students in courses assigned to the teacher |
| Admin monitoring | `/dashboard/admin/activities`, `/dashboard/admin/audit-log` | Platform activity monitor and audit events |
| Database | `supabase/migrations/20261130000001_learning_activity_and_admin_operations.sql` | RLS, activity-attempts table, teacher RPC, admin audit log and course lead validation |

## Database security model

### `activity_attempts`

- Authenticated student inserts must set `student_id = auth.uid()` and the database role must be `student`.
- A student can read only their own attempts.
- Administrators can read all attempts.
- Teachers do not receive direct table-wide access. They call `get_teacher_game_attempts`, a SECURITY DEFINER RPC that only returns attempts from students enrolled in at least one course whose `courses.created_by` is the teacher's ID.
- Game score values are formative and client-reported. Constraints bound the two supported game shapes, but the browser is not a trusted examination environment.

### Course assignments

- An admin server action verifies the selected profile has role `teacher` before updating `courses.created_by`.
- The migration validates the lead profile role at the database layer as well.
- The existing course ownership field is reused because teacher course and analytics logic already refers to `courses.created_by`.
- Existing teacher page guards and database RLS remain in place. The dashboard list now filters to courses assigned to the signed-in teacher.

### Audit log

- `admin_audit_logs` allows admin reads only.
- Browser clients have no direct write permission.
- Database triggers record course creation/deletion and changes to course publication/lead-teacher assignment, plus profile role changes.
- Audit details deliberately avoid storing profile email addresses or unrelated profile fields.

## Supabase migration order

1. Back up the database and inspect the remote Supabase migration history. Do not apply a migration file whose version is already registered remotely without reconciling the actual schema.
2. Review `20261130000001_learning_activity_and_admin_operations.sql` against the current remote schema and roles.
3. Apply it in a non-production Supabase project first.
4. Verify the `activity_attempts` and `admin_audit_logs` tables, RLS policies, trigger functions and `get_teacher_game_attempts(integer)` RPC.
5. Test with one student, two teachers assigned to separate courses, and one admin. Confirm a teacher cannot view another teacher's student's attempts unless that student is enrolled in a course assigned to them. Confirm admins can view all and students can view only their own.
6. Deploy the app code only after the migration is verified. The app intentionally shows an unavailable/sync notice when the new database object is missing.

No production Supabase database was accessed or modified during this code update.

## Manual verification checklist

- Public Geography Lab: hero action scrolls to Games; both game cards open the existing routes; Flag Challenge no longer appears as a duplicate Lab tool.
- Student: play one Flag Challenge level and one Geo Detective run; check recent activity on Geography Lab and Student Dashboard.
- Teacher: assign a student to a course with the teacher as `created_by`; verify the teacher report shows that student's game results. Verify attempts from a student with no course relationship are not returned.
- Admin: assign a course to a teacher, switch draft/published status, open Activity Monitor and Audit Log, and verify the change appears in the log.
- Auth: visit a protected nested dashboard URL while signed out, sign in, and verify the user returns to the requested URL; then verify each role is redirected away from the wrong role area.
- Responsive: test the sidebar drawer, tables and action forms on narrow screens.

## Runtime validation status in this work session

- TypeScript parser pass: 420 `.ts`/`.tsx` files, 0 syntax errors.
- Full `tsc --noEmit`, Vitest, Next.js build, browser tests and Supabase integration/RLS tests were not verified because the dependencies were not installed successfully and no database connection was used.
- Use the project's `.nvmrc` (Node 22.22.0) before running `npm ci`, `npm run typecheck`, `npm test`, and `npm run build` locally.
