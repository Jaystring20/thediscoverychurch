
-- Create pending_camp_coordinators table
CREATE TABLE public.pending_camp_coordinators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  assigned_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.pending_camp_coordinators ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage pending coordinators" ON public.pending_camp_coordinators
  FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- camp_registrants
DROP POLICY IF EXISTS "Admins can view all camp registrants" ON public.camp_registrants;
CREATE POLICY "Admins and coordinators can view camp registrants" ON public.camp_registrants
  FOR SELECT USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

DROP POLICY IF EXISTS "Admins can update camp registrants" ON public.camp_registrants;
CREATE POLICY "Admins and coordinators can update camp registrants" ON public.camp_registrants
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

DROP POLICY IF EXISTS "Admins can delete camp registrants" ON public.camp_registrants;
CREATE POLICY "Admins and coordinators can delete camp registrants" ON public.camp_registrants
  FOR DELETE USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

-- camp_dorm_rooms
DROP POLICY IF EXISTS "Admins can insert dorm rooms" ON public.camp_dorm_rooms;
CREATE POLICY "Admins and coordinators can insert dorm rooms" ON public.camp_dorm_rooms
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

DROP POLICY IF EXISTS "Admins can update dorm rooms" ON public.camp_dorm_rooms;
CREATE POLICY "Admins and coordinators can update dorm rooms" ON public.camp_dorm_rooms
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

DROP POLICY IF EXISTS "Admins can delete dorm rooms" ON public.camp_dorm_rooms;
CREATE POLICY "Admins and coordinators can delete dorm rooms" ON public.camp_dorm_rooms
  FOR DELETE USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

-- camp_dorm_assignments
DROP POLICY IF EXISTS "Admins can insert dorm assignments" ON public.camp_dorm_assignments;
CREATE POLICY "Admins and coordinators can insert dorm assignments" ON public.camp_dorm_assignments
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

DROP POLICY IF EXISTS "Admins can update dorm assignments" ON public.camp_dorm_assignments;
CREATE POLICY "Admins and coordinators can update dorm assignments" ON public.camp_dorm_assignments
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

DROP POLICY IF EXISTS "Admins can delete dorm assignments" ON public.camp_dorm_assignments;
CREATE POLICY "Admins and coordinators can delete dorm assignments" ON public.camp_dorm_assignments
  FOR DELETE USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

-- camp_activity_teams
DROP POLICY IF EXISTS "Admins can insert activity teams" ON public.camp_activity_teams;
CREATE POLICY "Admins and coordinators can insert activity teams" ON public.camp_activity_teams
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

DROP POLICY IF EXISTS "Admins can update activity teams" ON public.camp_activity_teams;
CREATE POLICY "Admins and coordinators can update activity teams" ON public.camp_activity_teams
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

DROP POLICY IF EXISTS "Admins can delete activity teams" ON public.camp_activity_teams;
CREATE POLICY "Admins and coordinators can delete activity teams" ON public.camp_activity_teams
  FOR DELETE USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

-- camp_activity_assignments
DROP POLICY IF EXISTS "Admins can insert activity assignments" ON public.camp_activity_assignments;
CREATE POLICY "Admins and coordinators can insert activity assignments" ON public.camp_activity_assignments
  FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

DROP POLICY IF EXISTS "Admins can update activity assignments" ON public.camp_activity_assignments;
CREATE POLICY "Admins and coordinators can update activity assignments" ON public.camp_activity_assignments
  FOR UPDATE USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

DROP POLICY IF EXISTS "Admins can delete activity assignments" ON public.camp_activity_assignments;
CREATE POLICY "Admins and coordinators can delete activity assignments" ON public.camp_activity_assignments
  FOR DELETE USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'camp_coordinator'));

-- Update handle_new_user trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url, branch_id)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url',
    (NEW.raw_user_meta_data ->> 'branch_id')::uuid
  );
  -- Assign default member role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'member');
  
  -- Check if this email has a pending camp coordinator assignment
  IF EXISTS (SELECT 1 FROM public.pending_camp_coordinators WHERE email = NEW.email) THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'camp_coordinator');
    DELETE FROM public.pending_camp_coordinators WHERE email = NEW.email;
  END IF;
  
  RETURN NEW;
END;
$function$;
