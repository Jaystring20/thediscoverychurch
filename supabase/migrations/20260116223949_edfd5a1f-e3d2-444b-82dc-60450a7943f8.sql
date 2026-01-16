-- Add audio_url and content_category columns to sermons table
ALTER TABLE public.sermons 
ADD COLUMN IF NOT EXISTS audio_url TEXT,
ADD COLUMN IF NOT EXISTS content_category TEXT DEFAULT 'sermon';

-- content_category can be 'sermon' (long-form for Worship page) or 'snippet' (short clips for Feed)

-- Add a comment describing the content_category values
COMMENT ON COLUMN public.sermons.content_category IS 'sermon = long-form content for Worship page, snippet = short clips under 20 min for Feed';

-- Add admin policies for sermon management
CREATE POLICY "Admins can insert sermons"
ON public.sermons FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update sermons"
ON public.sermons FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete sermons"
ON public.sermons FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));