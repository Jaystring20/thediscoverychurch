-- Allow unauthenticated users to read branches via the public directory (e.g. signup branch selector)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public'
      AND tablename='branches'
      AND policyname='Only admins can directly access branches'
  ) THEN
    EXECUTE 'DROP POLICY "Only admins can directly access branches" ON public.branches';
  END IF;
END $$;

-- Public read access (rows) for branch directory
CREATE POLICY "Public can view branch directory"
ON public.branches
FOR SELECT
TO anon, authenticated
USING (true);

-- Prevent exposing contact_email to anon/authenticated via direct table queries
-- (branches_public view already excludes it)
REVOKE SELECT (contact_email) ON public.branches FROM anon, authenticated;
