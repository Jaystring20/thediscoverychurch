DROP POLICY "Users can create communities as leader in their branch" ON public.missional_communities;

CREATE POLICY "Users can create communities" ON public.missional_communities
  FOR INSERT TO authenticated
  WITH CHECK (
    has_role(auth.uid(), 'admin'::app_role)
    OR
    (leader_id = auth.uid() AND branch_id IN (SELECT p.branch_id FROM profiles p WHERE p.id = auth.uid()))
  );