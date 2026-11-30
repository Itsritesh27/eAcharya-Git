# Teacher upload access — all courses

## What changes
Every authenticated account with the `teacher` role can now add chapters, video lessons and lesson resources to every existing course/class, including courses originally created by another teacher. The teacher video dashboard lists the full course catalogue.

## What does not change
- No existing course, unit, lesson, video, resource, enrolment, assessment or student record is updated or deleted.
- Course ownership (`courses.created_by`) is not reassigned.
- Teachers can delete only videos they personally uploaded; existing teacher-specific delete rules remain.
- Storage uploads remain scoped to each teacher's own storage folder.
- Students and anonymous users receive no additional write permissions.
- This does not grant teachers permission to edit/delete another teacher's existing course metadata or videos.

## Deployment
1. Back up the Supabase project.
2. Apply `supabase/migrations/20261201000001_all_teachers_can_upload_to_all_courses.sql` in Supabase SQL Editor (or through your normal migration workflow).
3. Deploy the application code.
4. Sign in as two different teacher accounts. Confirm both can see the same courses in Teacher Dashboard → Video Content and can add a chapter/video to a course created by the other teacher.
5. Confirm a teacher cannot delete another teacher's uploaded video.

The migration only replaces helper functions and RLS policies. It contains no `DELETE`, `TRUNCATE`, `DROP TABLE`, data rewrite or bulk update statements.
