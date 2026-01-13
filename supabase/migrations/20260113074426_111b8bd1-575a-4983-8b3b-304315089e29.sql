-- ============================================
-- Fix missional_communities RLS policies
-- ============================================

-- 1. Drop the existing overly permissive INSERT policy
DROP POLICY IF EXISTS "Authenticated users can create communities" ON missional_communities;

-- 2. Create a more restrictive INSERT policy
-- Users can only create communities where they set themselves as leader
-- and the community is associated with their own branch
CREATE POLICY "Users can create communities as leader in their branch" 
ON missional_communities 
FOR INSERT 
TO authenticated
WITH CHECK (
  leader_id = auth.uid() 
  AND (
    branch_id IN (SELECT p.branch_id FROM profiles p WHERE p.id = auth.uid())
    OR has_role(auth.uid(), 'admin')
  )
);

-- 3. Add UPDATE policy for leaders and admins
CREATE POLICY "Leaders can update their communities" 
ON missional_communities 
FOR UPDATE 
TO authenticated
USING (
  leader_id = auth.uid() 
  OR has_role(auth.uid(), 'admin')
)
WITH CHECK (
  leader_id = auth.uid() 
  OR has_role(auth.uid(), 'admin')
);

-- 4. Add DELETE policy for leaders and admins
CREATE POLICY "Leaders can delete their communities" 
ON missional_communities 
FOR DELETE 
TO authenticated
USING (
  leader_id = auth.uid() 
  OR has_role(auth.uid(), 'admin')
);