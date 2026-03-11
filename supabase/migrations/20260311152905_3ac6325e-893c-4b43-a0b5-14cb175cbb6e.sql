
CREATE POLICY "Admins and coordinators can delete team members"
ON public.camp_team_members
FOR DELETE
TO public
USING (
  has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'camp_coordinator'::app_role)
);
