-- Read-only, aggregate teaching analytics for the video workspace.
-- This migration adds one RPC only. It does not alter or delete existing rows.
-- Analytics are based on the existing lesson_progress playback-position records.
-- No student names, IDs, notes or individual progress rows are returned.

create or replace function public.get_teacher_unit_video_analytics(p_unit_id uuid)
returns table (
  lesson_id uuid,
  started_count bigint,
  completed_count bigint,
  last_viewed_at timestamptz,
  average_saved_position_seconds numeric
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null
     or public.current_user_role() not in ('teacher', 'admin') then
    raise exception 'Teacher access required' using errcode = '42501';
  end if;

  return query
  select
    l.id,
    count(lp.user_id)::bigint,
    count(lp.user_id) filter (where lp.status = 'completed')::bigint,
    max(lp.last_accessed_at),
    round(avg(lp.position_seconds)::numeric, 0)
  from public.lessons l
  left join public.lesson_progress lp on lp.lesson_id = l.id
  where l.unit_id = p_unit_id
  group by l.id
  order by l.id;
end;
$$;

revoke all on function public.get_teacher_unit_video_analytics(uuid) from public, anon;
grant execute on function public.get_teacher_unit_video_analytics(uuid) to authenticated;
