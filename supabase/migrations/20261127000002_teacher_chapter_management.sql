-- Allow every authenticated teacher to remove empty chapters from any course.
-- Populated chapters are intentionally protected so existing lessons/resources are never cascaded away.
DROP POLICY IF EXISTS "units: teachers delete empty chapters" ON public.units;
CREATE POLICY "units: teachers delete empty chapters"
  ON public.units FOR DELETE TO authenticated
  USING (
    public.current_user_role() = 'teacher'
    AND NOT EXISTS (
      SELECT 1 FROM public.lessons l WHERE l.unit_id = units.id
    )
  );
