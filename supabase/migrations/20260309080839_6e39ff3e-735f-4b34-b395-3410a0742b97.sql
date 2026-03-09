
CREATE TABLE public.camp_room_checklists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.camp_dorm_rooms(id) ON DELETE CASCADE,
  submitted_by uuid NOT NULL REFERENCES public.camp_registrants(id) ON DELETE CASCADE,
  check_type text NOT NULL,
  lights_working boolean NOT NULL DEFAULT false,
  fans_working boolean NOT NULL DEFAULT false,
  beds_intact boolean NOT NULL DEFAULT false,
  bathroom_clean boolean NOT NULL DEFAULT false,
  windows_ok boolean NOT NULL DEFAULT false,
  floor_clean boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.camp_room_checklists ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit room checklist"
  ON public.camp_room_checklists FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view room checklists"
  ON public.camp_room_checklists FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage room checklists"
  ON public.camp_room_checklists FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));
