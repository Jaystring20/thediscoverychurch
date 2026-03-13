
-- Fix recursive RLS on community_members by using a security definer function
CREATE OR REPLACE FUNCTION public.get_user_community_ids(_user_id uuid)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT community_id FROM public.community_members WHERE user_id = _user_id;
$$;

-- Drop the recursive policy
DROP POLICY "Users can view fellow community members" ON public.community_members;

-- Recreate using the security definer function
CREATE POLICY "Users can view fellow community members" ON public.community_members
  FOR SELECT TO authenticated
  USING (community_id IN (SELECT get_user_community_ids(auth.uid())));
