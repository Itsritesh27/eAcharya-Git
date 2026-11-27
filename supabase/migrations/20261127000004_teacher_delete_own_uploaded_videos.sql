-- Track who uploaded each lesson/video so teachers can remove only their own videos.
-- Existing lessons remain with uploaded_by = NULL and are not deletable by teachers.

alter table public.lessons
  add column if not exists uploaded_by uuid references public.profiles(id) on delete set null;

-- The existing broad draft-management policy includes DELETE. Replace it with
-- separate read/update policies so course ownership does not grant deletion
-- rights over another teacher's uploaded video.
drop policy if exists "lessons: teachers manage in own drafts" on public.lessons;

create policy "lessons: teachers update own draft course lessons"
  on public.lessons for update to authenticated
  using (
    public.current_user_role() = 'teacher'
    and exists (
      select 1 from public.units u
      join public.courses c on c.id = u.course_id
      where u.id = lessons.unit_id
        and c.created_by = (select auth.uid())
        and c.status = 'draft'
    )
  )
  with check (
    public.current_user_role() = 'teacher'
    and exists (
      select 1 from public.units u
      join public.courses c on c.id = u.course_id
      where u.id = lessons.unit_id
        and c.created_by = (select auth.uid())
        and c.status = 'draft'
    )
  );

-- Only the authenticated teacher who uploaded a video can delete that lesson.
-- Admins retain their existing admin-management policy.
drop policy if exists "lessons: teachers delete own uploaded videos" on public.lessons;
create policy "lessons: teachers delete own uploaded videos"
  on public.lessons for delete to authenticated
  using (
    public.current_user_role() = 'teacher'
    and uploaded_by = (select auth.uid())
  );

-- The application records the uploader on insert and deletes only the matching row.
grant insert (uploaded_by) on public.lessons to authenticated;
grant delete on public.lessons to authenticated;
