
CREATE TABLE public.camp_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registrant_id uuid NOT NULL REFERENCES public.camp_registrants(id) ON DELETE CASCADE,
  checked_in_at timestamptz DEFAULT now(),
  checked_out_at timestamptz,
  checked_in_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(registrant_id)
);

ALTER TABLE public.camp_checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins and coordinators can manage checkins"
  ON public.camp_checkins FOR ALL TO public
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'camp_coordinator'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'camp_coordinator'::app_role));

CREATE POLICY "Anyone can view checkins"
  ON public.camp_checkins FOR SELECT TO public USING (true);
