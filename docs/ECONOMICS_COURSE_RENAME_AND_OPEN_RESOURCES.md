# Economics course allocation and Open Resources update

## Non-destructive course correction

The migration `20261201000002_correct_economics_course_class_allocation.sql` updates only two existing `public.courses` rows, matched by their existing slugs:

- `class-12-introductory-microeconomics` is retitled **Class 11 Economics: Introductory Microeconomics** and associated with Class 11.
- `class-11-indian-economic-development` is retitled **Class 12 Economics: Indian Economic Development** and associated with Class 12.

The existing slugs and course IDs are deliberately preserved. No units/chapters, lessons, videos, resource records, assessments, questions, enrolments, submissions, teacher ownership or storage files are deleted, recreated or reassigned. Only `title`, `class_id` and `updated_at` are updated for these two course rows. If either expected course slug is absent, the migration does not create a replacement course; it leaves that course untouched.

Apply the migration in Supabase SQL Editor after taking a backup. It is safe to rerun for the same two existing rows.

## Open Resources section

The shared Resource Library now displays an **Open Resources** section with external links to NCERT Textbooks, ePathshala, DIKSHA, CBSE Academic, RBI and World Bank Open Data. These are curated links, not copied files; they open in a new tab and do not create or modify database records. Provider content and availability remain controlled by the external websites.
