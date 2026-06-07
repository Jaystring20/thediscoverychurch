-- Add registration_url to events table for external registration links
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS registration_url text;

-- Grant access
GRANT SELECT, INSERT, UPDATE ON public.events TO authenticated;
GRANT ALL ON public.events TO service_role;
