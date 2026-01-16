-- Create resources table for all content types
CREATE TABLE public.resources (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  content_type TEXT NOT NULL DEFAULT 'article',
  content_body TEXT,
  media_url TEXT,
  thumbnail_url TEXT,
  external_link TEXT,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  category TEXT,
  tags TEXT[],
  duration_minutes INTEGER,
  is_featured BOOLEAN DEFAULT false,
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Published resources are viewable by everyone"
ON public.resources FOR SELECT
USING (is_published = true);

CREATE POLICY "Admins can view all resources"
ON public.resources FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Authenticated users can create resources"
ON public.resources FOR INSERT
WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their own resources"
ON public.resources FOR UPDATE
USING (auth.uid() = author_id);

CREATE POLICY "Admins can update all resources"
ON public.resources FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete resources"
ON public.resources FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add timestamp trigger
CREATE TRIGGER update_resources_updated_at
BEFORE UPDATE ON public.resources
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create index for faster queries
CREATE INDEX idx_resources_content_type ON public.resources(content_type);
CREATE INDEX idx_resources_is_published ON public.resources(is_published);
CREATE INDEX idx_resources_published_at ON public.resources(published_at DESC);