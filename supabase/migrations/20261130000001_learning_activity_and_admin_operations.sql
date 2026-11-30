-- eAcharya: formative game progress, course assignment and admin audit.
-- Review against the remote Supabase migration history and back up the database
-- before applying. This file has not been run against the production project.

-- ---------------------------------------------------------------------------
-- Student practice attempts. These scores are formative (not graded assessment
-- results); the game UI is not a trusted test environment.
-- ---------------------------------------------------------------------------
create table if not exists public.activity_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete restrict,
  game_key text not null check (game_key in ('flag_challenge', 'geo_detective')),
  mode text not null default 'practice' check (mode in ('practice', 'challenge')),
  score integer not null default 0 check (score >= 0),
  max_score integer not null check (max_score > 0 and score <= max_score),
  correct_count integer not null default 0 check (correct_count >= 0),
  question_count integer not null check (question_count > 0 and correct_count <= question_count),
  level_number smallint check (level_number between 1 and 4),
  duration_seconds integer not null default 0 check (duration_seconds between 0 and 86400),
  completed boolean not null default true,
  created_at timestamptz not null default now(),
  constraint activity_attempts_game_bounds check (
    (game_key = 'flag_challenge' and question_count = 8 and max_score = 800 and level_number is not null and level_number between 1 and 4 and score = correct_count * 100)
    or
    (game_key = 'geo_detective' and question_count = 14 and max_score = 1630 and level_number is null)
  )
);

create index if not exists activity_attempts_student_created_idx
  on public.activity_attempts (student_id, created_at desc);
create index if not exists activity_attempts_game_created_idx
  on public.activity_attempts (game_key, created_at desc);

alter table public.activity_attempts enable row level security;
revoke all on public.activity_attempts from public, anon;
grant select, insert on public.activity_attempts to authenticated;

drop policy if exists "activity attempts: student reads own" on public.activity_attempts;
create policy "activity attempts: student reads own"
  on public.activity_attempts for select to authenticated
  using (student_id = (select auth.uid()) and public.current_user_role() = 'student');

drop policy if exists "activity attempts: student inserts own" on public.activity_attempts;
create policy "activity attempts: student inserts own"
  on public.activity_attempts for insert to authenticated
  with check (student_id = (select auth.uid()) and public.current_user_role() = 'student');

drop policy if exists "activity attempts: admin reads all" on public.activity_attempts;
create policy "activity attempts: admin reads all"
  on public.activity_attempts for select to authenticated
  using (public.is_admin());

-- Teachers may inspect practice attempts only for students enrolled in a course
-- assigned to that teacher through courses.created_by. Admins can inspect all.
create or replace function public.get_teacher_game_attempts(p_limit integer default 50)
returns table (
  id uuid,
  student_id uuid,
  student_name text,
  game_key text,
  mode text,
  score integer,
  max_score integer,
  correct_count integer,
  question_count integer,
  level_number smallint,
  duration_seconds integer,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_role public.user_role := public.current_user_role();
begin
  if v_uid is null or v_role is null or v_role not in ('teacher', 'admin') then
    raise exception 'Teacher or administrator access required' using errcode = '42501';
  end if;

  return query
  select
    a.id,
    a.student_id,
    coalesce(nullif(btrim(p.full_name), ''), 'Student')::text,
    a.game_key,
    a.mode,
    a.score,
    a.max_score,
    a.correct_count,
    a.question_count,
    a.level_number,
    a.duration_seconds,
    a.created_at
  from public.activity_attempts a
  join public.profiles p on p.id = a.student_id and p.role = 'student'
  where v_role = 'admin'
     or exists (
       select 1
       from public.enrollments e
       join public.courses c on c.id = e.course_id
       where e.user_id = a.student_id
         and c.created_by = v_uid
     )
  order by a.created_at desc
  limit greatest(1, least(coalesce(p_limit, 50), 200));
end;
$$;
revoke all on function public.get_teacher_game_attempts(integer) from public, anon;
grant execute on function public.get_teacher_game_attempts(integer) to authenticated;

-- ---------------------------------------------------------------------------
-- Admin audit trail. Direct client writes are not permitted; database triggers
-- write focused records when course assignment/status or role changes occur.
-- ---------------------------------------------------------------------------
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete restrict,
  entity_type text not null check (entity_type in ('course', 'profile')),
  entity_id uuid not null,
  action text not null check (action in ('insert', 'update', 'delete', 'role_change')),
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_logs_created_idx
  on public.admin_audit_logs (created_at desc);
create index if not exists admin_audit_logs_entity_idx
  on public.admin_audit_logs (entity_type, entity_id, created_at desc);

alter table public.admin_audit_logs enable row level security;
revoke all on public.admin_audit_logs from public, anon;
grant select on public.admin_audit_logs to authenticated;
drop policy if exists "admin audit logs: admins read" on public.admin_audit_logs;
create policy "admin audit logs: admins read"
  on public.admin_audit_logs for select to authenticated
  using (public.is_admin());

create or replace function public.audit_course_admin_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_before jsonb;
  v_after jsonb;
  v_id uuid;
  v_action text;
begin
  if tg_op = 'DELETE' then
    v_id := old.id;
    v_action := 'delete';
    v_before := jsonb_build_object('title', old.title, 'status', old.status, 'created_by', old.created_by, 'class_id', old.class_id, 'subject_id', old.subject_id);
    v_after := null;
  elsif tg_op = 'INSERT' then
    v_id := new.id;
    v_action := 'insert';
    v_before := null;
    v_after := jsonb_build_object('title', new.title, 'status', new.status, 'created_by', new.created_by, 'class_id', new.class_id, 'subject_id', new.subject_id);
  else
    if old.status is not distinct from new.status and old.created_by is not distinct from new.created_by then
      return new;
    end if;
    v_id := new.id;
    v_action := 'update';
    v_before := jsonb_build_object('title', old.title, 'status', old.status, 'created_by', old.created_by, 'class_id', old.class_id, 'subject_id', old.subject_id);
    v_after := jsonb_build_object('title', new.title, 'status', new.status, 'created_by', new.created_by, 'class_id', new.class_id, 'subject_id', new.subject_id);
  end if;

  insert into public.admin_audit_logs(actor_id, entity_type, entity_id, action, before_data, after_data)
  values ((select auth.uid()), 'course', v_id, v_action, v_before, v_after);

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
revoke all on function public.audit_course_admin_changes() from public, anon, authenticated;

drop trigger if exists courses_admin_audit on public.courses;
create trigger courses_admin_audit
  after insert or update or delete on public.courses
  for each row execute function public.audit_course_admin_changes();

create or replace function public.audit_profile_role_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.role is distinct from new.role then
    insert into public.admin_audit_logs(actor_id, entity_type, entity_id, action, before_data, after_data)
    values (
      (select auth.uid()), 'profile', new.id, 'role_change',
      jsonb_build_object('role', old.role, 'full_name', old.full_name),
      jsonb_build_object('role', new.role, 'full_name', new.full_name)
    );
  end if;
  return new;
end;
$$;
revoke all on function public.audit_profile_role_changes() from public, anon, authenticated;

drop trigger if exists profiles_role_audit on public.profiles;
create trigger profiles_role_audit
  after update of role on public.profiles
  for each row execute function public.audit_profile_role_changes();

-- An assigned course lead must be a teacher. Null remains allowed for an
-- unassigned draft; admins may also remain the creator of legacy courses.
create or replace function public.validate_course_lead_teacher()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role public.user_role;
begin
  if new.created_by is null then return new; end if;
  select p.role into v_role from public.profiles p where p.id = new.created_by;
  if v_role not in ('teacher', 'admin') or v_role is null then
    raise exception 'Course lead must be an active teacher or administrator' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.validate_course_lead_teacher() from public, anon, authenticated;
drop trigger if exists courses_validate_lead_teacher on public.courses;
create trigger courses_validate_lead_teacher
  before insert or update of created_by on public.courses
  for each row execute function public.validate_course_lead_teacher();
