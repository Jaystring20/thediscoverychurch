
-- Create camp_teams table
CREATE TABLE public.camp_teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  max_members integer NOT NULL DEFAULT 8,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.camp_teams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view camp teams" ON public.camp_teams FOR SELECT USING (true);
CREATE POLICY "Admins can manage camp teams" ON public.camp_teams FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update camp teams" ON public.camp_teams FOR UPDATE USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete camp teams" ON public.camp_teams FOR DELETE USING (has_role(auth.uid(), 'admin'));

-- Create camp_team_members table
CREATE TABLE public.camp_team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES public.camp_teams(id) ON DELETE CASCADE,
  name text NOT NULL,
  branch_id uuid NOT NULL REFERENCES public.branches(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.camp_team_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view team members" ON public.camp_team_members FOR SELECT USING (true);
CREATE POLICY "Anyone can join a team" ON public.camp_team_members FOR INSERT WITH CHECK (true);

-- Seed 12 teams with themed names
INSERT INTO public.camp_teams (name) VALUES
  ('Team Alpha'), ('Team Beta'), ('Team Gamma'), ('Team Delta'),
  ('Team Epsilon'), ('Team Zeta'), ('Team Eta'), ('Team Theta'),
  ('Team Iota'), ('Team Kappa'), ('Team Lambda'), ('Team Omega');
