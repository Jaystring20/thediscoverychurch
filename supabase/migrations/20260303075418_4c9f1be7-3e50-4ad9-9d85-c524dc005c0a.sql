
-- Add new columns to camp_registrants
ALTER TABLE public.camp_registrants ADD COLUMN IF NOT EXISTS expectations text;
ALTER TABLE public.camp_registrants ADD COLUMN IF NOT EXISTS receipt_url text;

-- Create private storage bucket for payment receipts
INSERT INTO storage.buckets (id, name, public) VALUES ('camp-receipts', 'camp-receipts', false);

-- Anyone can upload receipts (no auth required)
CREATE POLICY "Anyone can upload camp receipts"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'camp-receipts');

-- Only admins can view/download receipts
CREATE POLICY "Admins can view camp receipts"
ON storage.objects FOR SELECT
USING (bucket_id = 'camp-receipts' AND public.has_role(auth.uid(), 'admin'));

-- Only admins can delete receipts
CREATE POLICY "Admins can delete camp receipts"
ON storage.objects FOR DELETE
USING (bucket_id = 'camp-receipts' AND public.has_role(auth.uid(), 'admin'));
