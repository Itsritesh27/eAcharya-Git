-- Correct the Class 11/12 placement of two existing Economics courses.
-- Non-destructive: preserves course IDs, slugs, chapters/units, lessons, videos,
-- resources, assessments, enrolments, submissions and teacher ownership.
-- Only updates the course title and class_id for the two existing course rows.

DO $$
DECLARE
  class_11_id uuid;
  class_12_id uuid;
BEGIN
  SELECT id INTO class_11_id FROM public.classes WHERE grade = 11 LIMIT 1;
  SELECT id INTO class_12_id FROM public.classes WHERE grade = 12 LIMIT 1;

  IF class_11_id IS NULL OR class_12_id IS NULL THEN
    RAISE EXCEPTION 'Classes 11 and 12 must exist before correcting Economics course allocation';
  END IF;

  -- Introductory Microeconomics belongs under Class 11.
  UPDATE public.courses
  SET title = 'Class 11 Economics: Introductory Microeconomics',
      class_id = class_11_id,
      updated_at = now()
  WHERE slug = 'class-12-introductory-microeconomics';

  -- Indian Economic Development belongs under Class 12.
  UPDATE public.courses
  SET title = 'Class 12 Economics: Indian Economic Development',
      class_id = class_12_id,
      updated_at = now()
  WHERE slug = 'class-11-indian-economic-development';
END $$;

-- Refresh the public curriculum cache after the metadata correction.
SELECT pg_notify('pgrst', 'reload schema');
