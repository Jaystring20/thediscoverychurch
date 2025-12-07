-- Add explicit DENY policy for anonymous users on profiles table
CREATE POLICY "Deny anonymous access to profiles" 
ON public.profiles 
FOR SELECT 
TO anon
USING (false);

-- Fix community_members: restrict to authenticated users only
DROP POLICY IF EXISTS "Community members are viewable by everyone" ON public.community_members;

-- Users can view their own memberships
CREATE POLICY "Users can view their own memberships" 
ON public.community_members 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

-- Users can also see members of communities they belong to
CREATE POLICY "Users can view fellow community members" 
ON public.community_members 
FOR SELECT 
TO authenticated
USING (
  community_id IN (
    SELECT cm.community_id 
    FROM public.community_members cm 
    WHERE cm.user_id = auth.uid()
  )
);

-- Block anonymous access to community_members
CREATE POLICY "Deny anonymous access to community_members" 
ON public.community_members 
FOR SELECT 
TO anon
USING (false);