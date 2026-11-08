-- V1 follow-up assignments: each follow-up case has one named leader.
-- Admins manage all cases. A leader sees and closes only the cases assigned to them,
-- and can read the contact details (phone, name) of those people only.

CREATE TABLE public.follow_up_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  visitor_id uuid REFERENCES public.visitors(id) ON DELETE CASCADE,
  assigned_to uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Exactly one of a member or a visitor per case.
  CHECK ((profile_id IS NULL) <> (visitor_id IS NULL))
);

CREATE TABLE public.follow_up_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.follow_up_cases(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('assigned', 'reassigned')),
  from_user uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  to_user uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX follow_up_cases_assigned_to_idx ON public.follow_up_cases (assigned_to);
CREATE INDEX follow_up_events_case_id_idx ON public.follow_up_events (case_id);

ALTER TABLE public.follow_up_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_up_events ENABLE ROW LEVEL SECURITY;

-- Admins: full access.
CREATE POLICY "Admins manage follow-up cases"
  ON public.follow_up_cases FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'branch_admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'branch_admin'::app_role));

CREATE POLICY "Admins manage follow-up events"
  ON public.follow_up_events FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'branch_admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'branch_admin'::app_role));

-- Leaders: see and update only their own cases. The WITH CHECK keeps the case
-- assigned to the leader, so a leader cannot hand a case to someone else.
CREATE POLICY "Leaders see their own follow-up cases"
  ON public.follow_up_cases FOR SELECT TO authenticated
  USING (assigned_to = auth.uid());

CREATE POLICY "Leaders close their own follow-up cases"
  ON public.follow_up_cases FOR UPDATE TO authenticated
  USING (assigned_to = auth.uid())
  WITH CHECK (assigned_to = auth.uid());

CREATE POLICY "Leaders see events on their own cases"
  ON public.follow_up_events FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.follow_up_cases c
    WHERE c.id = follow_up_events.case_id AND c.assigned_to = auth.uid()
  ));

-- Leaders can read the contact details of the people assigned to them, and nobody else's.
CREATE POLICY "Leaders read profiles of their assigned people"
  ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.follow_up_cases c
    WHERE c.profile_id = profiles.id AND c.assigned_to = auth.uid()
  ));

CREATE POLICY "Leaders read visitors assigned to them"
  ON public.visitors FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.follow_up_cases c
    WHERE c.visitor_id = visitors.id AND c.assigned_to = auth.uid()
  ));
