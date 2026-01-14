-- Create a public view for branches that excludes sensitive contact information
CREATE VIEW public.branches_public
WITH (security_invoker = on) AS
SELECT 
  id,
  name,
  slug,
  description,
  location,
  latitude,
  longitude,
  image_url,
  leader_name,
  pastor_name,
  pastor_image_url,
  pastor_bio,
  is_pilot,
  created_at,
  updated_at
FROM public.branches;

-- Drop the existing public SELECT policy
DROP POLICY IF EXISTS "Branches are viewable by everyone" ON public.branches;

-- Create a restrictive policy that only allows admins to directly query branches
CREATE POLICY "Only admins can directly access branches"
ON public.branches
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

-- Grant SELECT on the public view to authenticated and anon users
GRANT SELECT ON public.branches_public TO authenticated, anon;