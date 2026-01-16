-- Add explicit policy to deny anonymous/public SELECT access to event_registrations
-- This ensures that only admins can view registration data

CREATE POLICY "Deny public access to event_registrations"
ON public.event_registrations
FOR SELECT
USING (false);

-- Note: The existing "Admins can view all registrations" policy will still work
-- because it uses has_role(auth.uid(), 'admin') which returns true for admins