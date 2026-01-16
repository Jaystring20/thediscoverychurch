-- Create function to increment resource view count
CREATE OR REPLACE FUNCTION public.increment_resource_view(resource_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.resources 
  SET view_count = COALESCE(view_count, 0) + 1 
  WHERE id = resource_id;
$$;