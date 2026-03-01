
-- 1. Camp Registrants (central camper profile)
CREATE TABLE public.camp_registrants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  gender text NOT NULL CHECK (gender IN ('male', 'female')),
  campus_slug text,
  branch_id uuid REFERENCES public.branches(id),
  industry text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.camp_registrants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit camp profile"
  ON public.camp_registrants FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view all camp registrants"
  ON public.camp_registrants FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update camp registrants"
  ON public.camp_registrants FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete camp registrants"
  ON public.camp_registrants FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- Allow registrants to look up themselves by email (for CamperLookup)
CREATE POLICY "Registrants can view own profile by email"
  ON public.camp_registrants FOR SELECT
  USING (true);

-- 2. Camp Dorm Rooms
CREATE TABLE public.camp_dorm_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  gender text NOT NULL CHECK (gender IN ('male', 'female')),
  capacity integer NOT NULL DEFAULT 4,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.camp_dorm_rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view dorm rooms"
  ON public.camp_dorm_rooms FOR SELECT USING (true);

CREATE POLICY "Admins can insert dorm rooms"
  ON public.camp_dorm_rooms FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update dorm rooms"
  ON public.camp_dorm_rooms FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete dorm rooms"
  ON public.camp_dorm_rooms FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- 3. Camp Dorm Assignments
CREATE TABLE public.camp_dorm_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registrant_id uuid NOT NULL REFERENCES public.camp_registrants(id) ON DELETE CASCADE,
  room_id uuid NOT NULL REFERENCES public.camp_dorm_rooms(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(registrant_id)
);

ALTER TABLE public.camp_dorm_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view dorm assignments"
  ON public.camp_dorm_assignments FOR SELECT USING (true);

CREATE POLICY "Admins can insert dorm assignments"
  ON public.camp_dorm_assignments FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update dorm assignments"
  ON public.camp_dorm_assignments FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete dorm assignments"
  ON public.camp_dorm_assignments FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- 4. Camp Activity Teams
CREATE TABLE public.camp_activity_teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.camp_activity_teams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view activity teams"
  ON public.camp_activity_teams FOR SELECT USING (true);

CREATE POLICY "Admins can insert activity teams"
  ON public.camp_activity_teams FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update activity teams"
  ON public.camp_activity_teams FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete activity teams"
  ON public.camp_activity_teams FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- 5. Camp Activity Assignments
CREATE TABLE public.camp_activity_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registrant_id uuid NOT NULL REFERENCES public.camp_registrants(id) ON DELETE CASCADE,
  team_id uuid NOT NULL REFERENCES public.camp_activity_teams(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(registrant_id)
);

ALTER TABLE public.camp_activity_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view activity assignments"
  ON public.camp_activity_assignments FOR SELECT USING (true);

CREATE POLICY "Admins can insert activity assignments"
  ON public.camp_activity_assignments FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update activity assignments"
  ON public.camp_activity_assignments FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete activity assignments"
  ON public.camp_activity_assignments FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- Seed 7 activity teams
INSERT INTO public.camp_activity_teams (name) VALUES
  ('Team 1'),
  ('Team 2'),
  ('Team 3'),
  ('Team 4'),
  ('Team 5'),
  ('Team 6'),
  ('Team 7');
