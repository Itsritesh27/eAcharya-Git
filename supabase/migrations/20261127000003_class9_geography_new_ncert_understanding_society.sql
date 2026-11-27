-- Class 9 Geography: New NCERT Understanding Society: India and Beyond
-- Replaces the two specifically named draft placeholder courses with one new published course.
-- IMPORTANT: Deleting these draft courses cascades to their dependent chapters, lessons,
-- lesson content/resources, and other rows whose foreign keys use ON DELETE CASCADE.
-- No published course is eligible for deletion in this migration.

begin;

do $$
declare
  v_class_id uuid;
  v_subject_id uuid;
  v_course_id uuid;
begin
  select id into v_class_id
  from public.classes
  where grade = 9
  limit 1;

  if v_class_id is null then
    raise exception 'Class 9 was not found in public.classes. No course changes were made.';
  end if;

  select id into v_subject_id
  from public.subjects
  where lower(slug) = 'geography' or lower(name) = 'geography'
  order by case when lower(slug) = 'geography' then 0 else 1 end
  limit 1;

  if v_subject_id is null then
    raise exception 'Geography subject was not found in public.subjects. No course changes were made.';
  end if;

  -- Delete only the two requested courses, and only while their status is draft.
  delete from public.courses c
  where c.status = 'draft'
    and lower(regexp_replace(trim(c.title), '\s+', ' ', 'g')) in (
      'new ncert',
      'understanding society- india and beyond (part 1- part2)',
      'understanding society - india and beyond (part 1- part2)',
      'understanding society: india and beyond (part 1- part 2)'
    );

  -- Create the replacement course as published. Re-running this migration updates the
  -- same course instead of creating a duplicate.
  insert into public.courses (
    title, slug, description, class_id, subject_id, status
  ) values (
    'Class 9 Geography: New NCERT – Understanding Society: India and Beyond (Geography)',
    'class-9-geography-new-ncert-understanding-society-india-and-beyond',
    'Class 9 Geography course based on the Geography chapters from the NCERT textbook Understanding Society: India and Beyond, Parts 1 and 2.',
    v_class_id,
    v_subject_id,
    'published'
  )
  on conflict (slug) do update set
    title = excluded.title,
    description = excluded.description,
    class_id = excluded.class_id,
    subject_id = excluded.subject_id,
    status = 'published',
    updated_at = now()
  returning id into v_course_id;

  -- Keep the four requested chapters in the exact Part 1 / Part 2 order.
  -- Update any of these four positions if this migration is re-run.
  -- Use UPDATE + INSERT rather than ON CONFLICT because the existing
  -- (course_id, position) unique constraint is DEFERRABLE in this schema.
  update public.units as u
  set title = v.title,
      description = ''
  from (values
    ('Part 1 — Chapter 2: Shaping of the Earth''s Surface', 0),
    ('Part 1 — Chapter 3: Atmosphere and Climate', 1),
    ('Part 2 — Chapter 1: Oceans and Life', 2),
    ('Part 2 — Chapter 2: Life on Earth', 3)
  ) as v(title, position)
  where u.course_id = v_course_id
    and u.position = v.position;

  insert into public.units (course_id, title, description, position)
  select v_course_id, v.title, '', v.position
  from (values
    ('Part 1 — Chapter 2: Shaping of the Earth''s Surface', 0),
    ('Part 1 — Chapter 3: Atmosphere and Climate', 1),
    ('Part 2 — Chapter 1: Oceans and Life', 2),
    ('Part 2 — Chapter 2: Life on Earth', 3)
  ) as v(title, position)
  where not exists (
    select 1 from public.units u
    where u.course_id = v_course_id and u.position = v.position
  );
end;
$$;

commit;
