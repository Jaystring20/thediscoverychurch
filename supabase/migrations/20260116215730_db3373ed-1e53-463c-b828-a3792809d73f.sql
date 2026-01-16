-- Create resource_likes table
CREATE TABLE public.resource_likes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  resource_id UUID NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(resource_id, user_id)
);

-- Create resource_comments table
CREATE TABLE public.resource_comments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  resource_id UUID NOT NULL REFERENCES public.resources(id) ON DELETE CASCADE,
  author_id UUID NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add likes_count and comments_count to resources
ALTER TABLE public.resources 
ADD COLUMN likes_count INTEGER DEFAULT 0,
ADD COLUMN comments_count INTEGER DEFAULT 0;

-- Enable RLS
ALTER TABLE public.resource_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resource_comments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for resource_likes
CREATE POLICY "Resource likes are viewable by everyone"
ON public.resource_likes FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can like resources"
ON public.resource_likes FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike resources"
ON public.resource_likes FOR DELETE
USING (auth.uid() = user_id);

-- RLS Policies for resource_comments
CREATE POLICY "Resource comments are viewable by everyone"
ON public.resource_comments FOR SELECT
USING (true);

CREATE POLICY "Authenticated users can comment on resources"
ON public.resource_comments FOR INSERT
WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Users can update their own comments"
ON public.resource_comments FOR UPDATE
USING (auth.uid() = author_id);

CREATE POLICY "Users can delete their own comments"
ON public.resource_comments FOR DELETE
USING (auth.uid() = author_id);

-- Trigger for updated_at on comments
CREATE TRIGGER update_resource_comments_updated_at
BEFORE UPDATE ON public.resource_comments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes for performance
CREATE INDEX idx_resource_likes_resource_id ON public.resource_likes(resource_id);
CREATE INDEX idx_resource_likes_user_id ON public.resource_likes(user_id);
CREATE INDEX idx_resource_comments_resource_id ON public.resource_comments(resource_id);
CREATE INDEX idx_resource_comments_author_id ON public.resource_comments(author_id);