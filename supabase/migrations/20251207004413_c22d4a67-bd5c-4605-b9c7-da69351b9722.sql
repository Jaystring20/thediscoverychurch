-- Drop the security definer view and recreate as regular view with RLS bypass via function instead
DROP VIEW IF EXISTS public.public_profiles;

-- Create a regular view (not security definer)
CREATE VIEW public.public_profiles 
WITH (security_invoker = true) AS
SELECT id, full_name, avatar_url, branch_id
FROM public.profiles;

-- Grant access to authenticated users
GRANT SELECT ON public.public_profiles TO authenticated;