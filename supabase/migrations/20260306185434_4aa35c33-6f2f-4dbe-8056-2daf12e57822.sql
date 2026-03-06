ALTER TABLE public.camp_dorm_rooms
  ADD COLUMN leader_id uuid REFERENCES public.camp_registrants(id) ON DELETE SET NULL;