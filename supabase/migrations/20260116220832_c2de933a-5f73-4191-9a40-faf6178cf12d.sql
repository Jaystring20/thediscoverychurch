-- Create storage bucket for media files (videos/audio)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('content-media', 'content-media', true, 104857600);

-- Allow anyone to view media files (public bucket)
CREATE POLICY "Content media is publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'content-media');

-- Allow authenticated users to upload media files
CREATE POLICY "Authenticated users can upload content media"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'content-media' AND auth.uid() IS NOT NULL);

-- Allow users to delete media files
CREATE POLICY "Users can delete content media"
ON storage.objects FOR DELETE
USING (bucket_id = 'content-media' AND auth.uid() IS NOT NULL);