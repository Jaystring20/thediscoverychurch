-- Add thankyou_email_sent column to event_registrations
ALTER TABLE public.event_registrations 
ADD COLUMN thankyou_email_sent boolean DEFAULT false;