ALTER TABLE public.camp_dorm_rooms 
  ADD COLUMN is_reserved boolean NOT NULL DEFAULT false,
  ADD COLUMN label text;