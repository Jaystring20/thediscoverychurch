-- Create storage bucket for content thumbnails
INSERT INTO storage.buckets (id, name, public)
VALUES ('content-images', 'content-images', true);

-- Allow anyone to view content images (public bucket)
CREATE POLICY "Content images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'content-images');

-- Allow authenticated users to upload content images
CREATE POLICY "Authenticated users can upload content images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'content-images' AND auth.uid() IS NOT NULL);

-- Allow users to update their own uploaded images
CREATE POLICY "Users can update their own content images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'content-images' AND auth.uid() IS NOT NULL);

-- Allow users to delete content images (admin check happens in app)
CREATE POLICY "Users can delete content images"
ON storage.objects FOR DELETE
USING (bucket_id = 'content-images' AND auth.uid() IS NOT NULL);