-- Fix event_rsvps: restrict to own RSVPs only
DROP POLICY IF EXISTS "RSVPs are viewable by everyone" ON public.event_rsvps;

-- Users can only view their own RSVPs
CREATE POLICY "Users can view their own RSVPs" 
ON public.event_rsvps 
FOR SELECT 
TO authenticated
USING (auth.uid() = user_id);

-- Allow event creators to see attendees (using security definer function)
CREATE OR REPLACE FUNCTION public.get_event_rsvp_count(event_uuid uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COUNT(*)::integer FROM public.event_rsvps WHERE event_id = event_uuid;
$$;