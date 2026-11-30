-- Assessment resources and student written-work attachments.
-- ADDITIVE ONLY: creates one private bucket and two new metadata tables/policies.
-- Existing assessments, questions, attempts, answers, marks and submissions are untouched.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'assessment-files',
  'assessment-files',
  false,
  20971520,
  array['application/pdf','image/jpeg','image/png','image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 20971520,
  allowed_mime_types = array['application/pdf','image/jpeg','image/png','image/webp'];

create table if not exists public.assessment_attachments (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  uploaded_by uuid references public.profiles(id) on delete set null,
  storage_path text not null unique,
  file_name text not null check (char_length(file_name) between 1 and 255),
  mime_type text not null check (mime_type in ('application/pdf','image/jpeg','image/png','image/webp')),
  size_bytes integer not null check (size_bytes between 1 and 20971520),
  created_at timestamptz not null default now()
);
create index if not exists assessment_attachments_assessment_idx
  on public.assessment_attachments(assessment_id, created_at);

create table if not exists public.attempt_answer_attachments (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.assessment_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  uploaded_by uuid references public.profiles(id) on delete set null,
  storage_path text not null unique,
  file_name text not null check (char_length(file_name) between 1 and 255),
  mime_type text not null check (mime_type in ('application/pdf','image/jpeg','image/png','image/webp')),
  size_bytes integer not null check (size_bytes between 1 and 20971520),
  created_at timestamptz not null default now()
);
create index if not exists attempt_answer_attachments_attempt_question_idx
  on public.attempt_answer_attachments(attempt_id, question_id, created_at);

-- Enforce the five-file per-question limit in the database as well as in the UI.
-- Locking the attempt row prevents two simultaneous uploads from both passing the count check.
create or replace function public.enforce_attempt_answer_attachment_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform 1 from public.assessment_attempts t where t.id = new.attempt_id for update;
  if (select count(*) from public.attempt_answer_attachments aa
      where aa.attempt_id = new.attempt_id and aa.question_id = new.question_id) >= 5 then
    raise exception 'A maximum of five files is allowed for each written question.';
  end if;
  return new;
end;
$$;
revoke all on function public.enforce_attempt_answer_attachment_limit() from public, anon, authenticated;
drop trigger if exists enforce_attempt_answer_attachment_limit on public.attempt_answer_attachments;
create trigger enforce_attempt_answer_attachment_limit
  before insert on public.attempt_answer_attachments
  for each row execute function public.enforce_attempt_answer_attachment_limit();

alter table public.assessment_attachments enable row level security;
alter table public.attempt_answer_attachments enable row level security;

grant select, insert, delete on public.assessment_attachments to authenticated;
grant select, insert, delete on public.attempt_answer_attachments to authenticated;

-- Assessment prompt files: teachers can manage their own course's draft files; enrolled students
-- can read them after publication; admins can inspect all files.
drop policy if exists "assessment attachments: read authorized" on public.assessment_attachments;
create policy "assessment attachments: read authorized"
  on public.assessment_attachments for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.assessments a join public.courses c on c.id = a.course_id
      where a.id = assessment_attachments.assessment_id
        and c.created_by = (select auth.uid())
        and public.current_user_role() = 'teacher'
    )
    or public.is_assessment_open(assessment_attachments.assessment_id)
  );

drop policy if exists "assessment attachments: teacher upload draft" on public.assessment_attachments;
create policy "assessment attachments: teacher upload draft"
  on public.assessment_attachments for insert to authenticated
  with check (
    public.current_user_role() = 'teacher'
    and uploaded_by = (select auth.uid())
    and exists (
      select 1 from public.assessments a join public.courses c on c.id = a.course_id
      where a.id = assessment_attachments.assessment_id
        and a.status = 'draft' and c.created_by = (select auth.uid())
    )
  );

drop policy if exists "assessment attachments: teacher remove draft own files" on public.assessment_attachments;
create policy "assessment attachments: teacher remove draft own files"
  on public.assessment_attachments for delete to authenticated
  using (
    public.current_user_role() = 'teacher'
    and uploaded_by = (select auth.uid())
    and exists (
      select 1 from public.assessments a join public.courses c on c.id = a.course_id
      where a.id = assessment_attachments.assessment_id
        and a.status = 'draft' and c.created_by = (select auth.uid())
    )
  );

-- Student upload authorization is exposed as a boolean SECURITY DEFINER helper because Phase C2
-- intentionally removed direct student SELECT access to `questions`. No question content is returned.
create or replace function public.can_upload_assessment_answer_file(p_attempt uuid, p_question uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_attempt public.assessment_attempts%rowtype;
begin
  if (select auth.uid()) is null or public.current_user_role() is distinct from 'student' then
    return false;
  end if;
  select * into v_attempt from public.assessment_attempts t
    where t.id = p_attempt and t.user_id = (select auth.uid());
  if not found or v_attempt.status <> 'in_progress' then return false; end if;
  if v_attempt.expires_at is not null and v_attempt.expires_at <= clock_timestamp() then return false; end if;
  if not public.is_enrolled_in_assessment(v_attempt.assessment_id)
     or not public.is_assessment_open(v_attempt.assessment_id) then return false; end if;
  return exists (
    select 1 from public.questions q
    where q.id = p_question and q.assessment_id = v_attempt.assessment_id
      and q.question_type in ('short_answer','descriptive')
  );
end;
$$;
revoke all on function public.can_upload_assessment_answer_file(uuid, uuid) from public, anon;
grant execute on function public.can_upload_assessment_answer_file(uuid, uuid) to authenticated;


-- Student response files: owner can manage while the attempt is open. Course owner teacher and
-- admins can read only after submission, so grading files are not exposed prematurely.
drop policy if exists "attempt answer attachments: read owner teacher admin" on public.attempt_answer_attachments;
create policy "attempt answer attachments: read owner teacher admin"
  on public.attempt_answer_attachments for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.assessment_attempts t
      where t.id = attempt_answer_attachments.attempt_id
        and t.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.assessment_attempts t
      join public.assessments a on a.id = t.assessment_id
      join public.courses c on c.id = a.course_id
      where t.id = attempt_answer_attachments.attempt_id
        and t.status = 'submitted'
        and c.created_by = (select auth.uid())
        and public.current_user_role() = 'teacher'
    )
  );

drop policy if exists "attempt answer attachments: student upload own open attempt" on public.attempt_answer_attachments;
create policy "attempt answer attachments: student upload own open attempt"
  on public.attempt_answer_attachments for insert to authenticated
  with check (
    public.current_user_role() = 'student'
    and uploaded_by = (select auth.uid())
    and public.can_upload_assessment_answer_file(
      attempt_answer_attachments.attempt_id,
      attempt_answer_attachments.question_id
    )
  );

drop policy if exists "attempt answer attachments: student remove own open attempt" on public.attempt_answer_attachments;
create policy "attempt answer attachments: student remove own open attempt"
  on public.attempt_answer_attachments for delete to authenticated
  using (
    uploaded_by = (select auth.uid())
    and public.can_upload_assessment_answer_file(
      attempt_answer_attachments.attempt_id,
      attempt_answer_attachments.question_id
    )
  );

-- Storage object access is tied to a metadata row for reads. The metadata table's RLS above
-- determines which role can actually obtain a signed URL.
drop policy if exists "assessment files: read linked authorized files" on storage.objects;
create policy "assessment files: read linked authorized files"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'assessment-files'
    and (
      exists (select 1 from public.assessment_attachments aa where aa.storage_path = storage.objects.name)
      or exists (select 1 from public.attempt_answer_attachments af where af.storage_path = storage.objects.name)
    )
  );

drop policy if exists "assessment files: teacher upload prompt files" on storage.objects;
create policy "assessment files: teacher upload prompt files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'assessment-files'
    and (storage.foldername(name))[1] = 'prompts'
    and public.current_user_role() = 'teacher'
    and exists (
      select 1 from public.assessments a join public.courses c on c.id = a.course_id
      where a.id = ((storage.foldername(name))[2])::uuid
        and a.status = 'draft' and c.created_by = (select auth.uid())
    )
  );

drop policy if exists "assessment files: student upload response files" on storage.objects;
create policy "assessment files: student upload response files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'assessment-files'
    and (storage.foldername(name))[1] = 'answers'
    and public.current_user_role() = 'student'
    and public.can_upload_assessment_answer_file(
      ((storage.foldername(name))[2])::uuid,
      ((storage.foldername(name))[3])::uuid
    )
  );

drop policy if exists "assessment files: teacher remove own prompt files" on storage.objects;
create policy "assessment files: teacher remove own prompt files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'assessment-files'
    and (storage.foldername(name))[1] = 'prompts'
    and public.current_user_role() = 'teacher'
    and exists (
      select 1 from public.assessments a join public.courses c on c.id = a.course_id
      where a.id = ((storage.foldername(name))[2])::uuid
        and a.status = 'draft' and c.created_by = (select auth.uid())
    )
  );

drop policy if exists "assessment files: student remove own response files" on storage.objects;
create policy "assessment files: student remove own response files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'assessment-files'
    and (storage.foldername(name))[1] = 'answers'
    and public.current_user_role() = 'student'
    and public.can_upload_assessment_answer_file(
      ((storage.foldername(name))[2])::uuid,
      ((storage.foldername(name))[3])::uuid
    )
  );

comment on table public.assessment_attachments is
  'Private teacher-provided PDF/image resources attached to an assessment. Additive assessment feature.';
comment on table public.attempt_answer_attachments is
  'Private PDF/image files uploaded by a student as written work for a short/descriptive assessment question.';
