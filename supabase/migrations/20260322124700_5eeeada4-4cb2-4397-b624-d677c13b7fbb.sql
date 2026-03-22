
CREATE TABLE public.camp_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registrant_id uuid REFERENCES public.camp_registrants(id) ON DELETE CASCADE NOT NULL,
  overall_rating integer NOT NULL,
  accommodation_rating integer,
  food_rating integer,
  sessions_rating integer,
  activities_rating integer,
  would_attend_again text,
  favorite_part text,
  improvements text,
  additional_comments text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT unique_feedback_per_registrant UNIQUE (registrant_id)
);

CREATE OR REPLACE FUNCTION public.validate_camp_feedback_ratings()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.overall_rating < 1 OR NEW.overall_rating > 5 THEN
    RAISE EXCEPTION 'overall_rating must be between 1 and 5';
  END IF;
  IF NEW.accommodation_rating IS NOT NULL AND (NEW.accommodation_rating < 1 OR NEW.accommodation_rating > 5) THEN
    RAISE EXCEPTION 'accommodation_rating must be between 1 and 5';
  END IF;
  IF NEW.food_rating IS NOT NULL AND (NEW.food_rating < 1 OR NEW.food_rating > 5) THEN
    RAISE EXCEPTION 'food_rating must be between 1 and 5';
  END IF;
  IF NEW.sessions_rating IS NOT NULL AND (NEW.sessions_rating < 1 OR NEW.sessions_rating > 5) THEN
    RAISE EXCEPTION 'sessions_rating must be between 1 and 5';
  END IF;
  IF NEW.activities_rating IS NOT NULL AND (NEW.activities_rating < 1 OR NEW.activities_rating > 5) THEN
    RAISE EXCEPTION 'activities_rating must be between 1 and 5';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_camp_feedback_ratings_trigger
  BEFORE INSERT OR UPDATE ON public.camp_feedback
  FOR EACH ROW EXECUTE FUNCTION public.validate_camp_feedback_ratings();

ALTER TABLE public.camp_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit feedback" ON public.camp_feedback FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view feedback" ON public.camp_feedback FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete feedback" ON public.camp_feedback FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));
