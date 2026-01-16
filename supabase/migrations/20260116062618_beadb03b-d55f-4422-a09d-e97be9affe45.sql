-- Create event_registrations table to store registrant data
CREATE TABLE public.event_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  age_range TEXT,
  career_stage TEXT,
  industry TEXT,
  attending_days TEXT[],
  interests TEXT[],
  heard_from TEXT,
  event_name TEXT,
  reminder_sent_7d BOOLEAN DEFAULT false,
  reminder_sent_3d BOOLEAN DEFAULT false,
  reminder_sent_1d BOOLEAN DEFAULT false,
  confirmation_sent BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

-- Public can insert (for registration form)
CREATE POLICY "Anyone can register for events"
ON public.event_registrations
FOR INSERT
WITH CHECK (true);

-- Only admins can view all registrations
CREATE POLICY "Admins can view all registrations"
ON public.event_registrations
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can update registrations (for reminder flags)
CREATE POLICY "Admins can update registrations"
ON public.event_registrations
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create index for email lookups and reminder queries
CREATE INDEX idx_event_registrations_email ON public.event_registrations(email);
CREATE INDEX idx_event_registrations_reminders ON public.event_registrations(reminder_sent_7d, reminder_sent_3d, reminder_sent_1d);

-- Add trigger for updated_at
CREATE TRIGGER update_event_registrations_updated_at
BEFORE UPDATE ON public.event_registrations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();