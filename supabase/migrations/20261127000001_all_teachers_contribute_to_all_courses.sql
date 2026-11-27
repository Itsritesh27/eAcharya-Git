-- Allow every authenticated teacher to contribute chapters, videos and study materials
-- to every course. Course publishing and course administration remain admin-controlled.
-- Each teacher's uploaded files remain in their own Storage UID folder.

create or replace function public.teacher_can_add_to_course(p_course uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_course is not null
    and public.current_user_role() = 'teacher'
    and exists (select 1 from public.courses c where c.id = p_course);
$$;
revoke all on function public.teacher_can_add_to_course(uuid) from public, anon;
grant execute on function public.teacher_can_add_to_course(uuid) to authenticated;

-- Teachers can browse all course shells, including drafts, to choose where to contribute.
drop policy if exists "courses: teachers read own drafts" on public.courses;
create policy "courses: teachers read all courses"
  on public.courses for select to authenticated
  using (public.current_user_role() = 'teacher');

-- Chapters: teacher role + valid course; no course-owner restriction.
drop policy if exists "units: teacher add chapters to own courses" on public.units;
drop policy if exists "units: teachers add chapters to all courses" on public.units;
create policy "units: teachers add chapters to all courses"
  on public.units for insert to authenticated
  with check (public.teacher_can_add_to_course(course_id));

-- Videos/lessons: teachers may add to any course, including drafts.
drop policy if exists "lessons: teacher add videos to own published courses" on public.lessons;
create policy "lessons: teachers add videos to all courses"
  on public.lessons for insert to authenticated
  with check (
    public.current_user_role() = 'teacher'
    and exists (
      select 1 from public.units u
      where u.id = lessons.unit_id
        and public.teacher_can_add_to_course(u.course_id)
    )
  );

-- Video URL/transcript metadata: allow teachers to manage lesson content in any course.
-- Existing student read and admin policies are preserved.
create or replace function public.owns_lesson_course(p_lesson uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.current_user_role() = 'teacher'
    and exists (
      select 1 from public.lessons l
      join public.units u on u.id = l.unit_id
      join public.courses c on c.id = u.course_id
      where l.id = p_lesson
    );
$$;

-- Existing resource insert policy calls teacher_can_add_to_course, so it now works
-- across all courses. Keep created_by = auth.uid() so teachers own their uploads.

-- Storage remains scoped to the uploader's own UID folder; no cross-teacher file overwrite/delete.

-- Teachers need to see lesson rows in draft courses too, so their chapter/video workspace loads.
drop policy if exists "lessons: teachers read own drafts" on public.lessons;
create policy "lessons: teachers read lessons in all courses"
  on public.lessons for select to authenticated
  using (
    public.current_user_role() = 'teacher'
    and exists (
      select 1 from public.units u
      join public.courses c on c.id = u.course_id
      where u.id = lessons.unit_id
    )
  );
