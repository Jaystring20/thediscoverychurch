CREATE TABLE public.community_whatsapp_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid NOT NULL REFERENCES public.missional_communities(id) ON DELETE CASCADE,
  name text NOT NULL,
  whatsapp_link text NOT NULL,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.community_whatsapp_groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view whatsapp groups" ON public.community_whatsapp_groups
  FOR SELECT TO public USING (true);

CREATE POLICY "Admins can manage whatsapp groups" ON public.community_whatsapp_groups
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));