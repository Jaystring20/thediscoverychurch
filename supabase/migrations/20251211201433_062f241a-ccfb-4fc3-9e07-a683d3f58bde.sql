-- Add pastor information columns to branches table
ALTER TABLE public.branches 
  ADD COLUMN IF NOT EXISTS pastor_name text,
  ADD COLUMN IF NOT EXISTS pastor_image_url text,
  ADD COLUMN IF NOT EXISTS pastor_bio text;

-- Add category column to missional_communities table
ALTER TABLE public.missional_communities
  ADD COLUMN IF NOT EXISTS category text DEFAULT 'general';

-- Create index for category filtering
CREATE INDEX IF NOT EXISTS idx_missional_communities_category ON public.missional_communities(category);

-- Update Lagos branch with Pastor Elijah's details
UPDATE public.branches 
SET 
  pastor_name = 'Pastor Elijah Ayodele Samuel',
  pastor_bio = 'Passionate about authentic worship and transforming lives through the power of the Gospel.'
WHERE slug = 'lagos';

-- Update Ring Road
UPDATE public.branches
SET 
  pastor_name = 'Akinpelu Mayowa',
  pastor_bio = 'Leading the Ring Road community with dedication and vision.'
WHERE slug = 'ring-road';

-- Update Bodija
UPDATE public.branches
SET 
  pastor_name = 'Oyebamiji Sam',
  pastor_bio = 'Shepherding the Bodija community with heart and purpose.'
WHERE slug = 'bodija';

-- Update Ago-Iwoye
UPDATE public.branches
SET 
  pastor_name = 'Jibudu Oluwaseyi',
  pastor_bio = 'Guiding the Ago-Iwoye community towards spiritual growth and impact.'
WHERE slug = 'ago-iwoye';

-- Update Ekiti
UPDATE public.branches
SET 
  pastor_name = 'Pastor Femi Adelusi',
  pastor_bio = 'Leading the Ekiti community with wisdom and compassion.'
WHERE slug = 'ekiti';

-- Update UI
UPDATE public.branches
SET 
  pastor_name = 'Pastor Israel',
  pastor_bio = 'Nurturing the UI campus community for kingdom advancement.'
WHERE slug = 'ui';