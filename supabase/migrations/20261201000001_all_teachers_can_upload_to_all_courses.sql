-- Allow every authenticated teacher to contribute video lessons and learning
-- resources to every course/class. This is additive: it changes RLS permissions
-- only and does not update/delete any existing course, lesson or resource rows.

create or replace function public.teacher_can_add_to_course(p_course uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.current_user_role() = 'teacher'
    and exists (select 1 from public.courses c where c.id = p_course);
$$;
revoke all on function public.teacher_can_add_to_course(uuid) from public, anon;
grant execute on function public.teacher_can_add_to_course(uuid) to authenticated;

-- Staff preview/content access for lessons in any course, still teacher-only.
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
revoke all on function public.owns_lesson_course(uuid) from public, anon;
grant execute on function public.owns_lesson_course(uuid) to authenticated;

-- Any teacher may create chapters in any existing course.
drop policy if exists "units: teacher add chapters to own courses" on public.units;
create policy "units: teachers add chapters to any course"
  on public.units for insert to authenticated
  with check (public.teacher_can_add_to_course(course_id));

-- Any teacher may add video lessons in any existing course, draft or published.
drop policy if exists "lessons: teacher add videos to own published courses" on public.lessons;
create policy "lessons: teachers add videos to any course"
  on public.lessons for insert to authenticated
  with check (
    public.current_user_role() = 'teacher'
    and exists (
      select 1 from public.units u
      where u.id = lessons.unit_id
        and public.teacher_can_add_to_course(u.course_id)
    )
  );

-- Any teacher may attach resources to lessons in any course. Files must still
-- be uploaded into the signed-in teacher's own storage folder by app validation.
drop policy if exists "resources: teachers create own" on public.resources;
create policy "resources: teachers create in any course"
  on public.resources for insert to authenticated
  with check (
    public.current_user_role() = 'teacher'
    and created_by = (select auth.uid())
    and (
      is_published = false
      or (
        course_id is not null
        and public.teacher_can_add_to_course(course_id)
        and (unit_id is null or exists (
          select 1 from public.units u where u.id = resources.unit_id and u.course_id = resources.course_id
        ))
        and (lesson_id is null or exists (
          select 1 from public.lessons l join public.units u on u.id = l.unit_id
          where l.id = resources.lesson_id and u.course_id = resources.course_id
        ))
      )
    )
  );

-- Keep existing update/delete restrictions: a teacher can still remove only
-- their own uploaded videos/resources. Existing content is not reassigned.
