
-- Increase max_members default to 1024 (WhatsApp group limit)
ALTER TABLE public.missional_communities ALTER COLUMN max_members SET DEFAULT 1024;

-- Add community_id to posts table for feed-community integration
ALTER TABLE public.posts ADD COLUMN community_id uuid REFERENCES public.missional_communities(id) ON DELETE SET NULL;
