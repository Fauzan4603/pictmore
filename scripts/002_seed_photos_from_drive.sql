-- Seed photos from Google Drive folder
-- https://drive.google.com/drive/folders/1OBdlbtPzRrfBEcnypqhiuhcL7QXHmkts

-- First, create a sample photographer user (if you want to test without logging in)
-- You can replace this with your actual user ID after you sign up

-- Insert sample photos from your Google Drive folder
-- Replace the google_drive_file_id with actual file IDs from your folder
-- To get file ID: right-click on image in Google Drive > Get link > the ID is in the URL

insert into public.photos (title, description, google_drive_file_id, thumbnail_url, price, photographer_id) values
  (
    'Photo 1',
    'Professional photo from collection',
    '1OBdlbtPzRrfBEcnypqhiuhcL7QXHmkts', -- Replace with actual file ID
    'https://drive.google.com/thumbnail?id=1OBdlbtPzRrfBEcnypqhiuhcL7QXHmkts&sz=w400',
    50000,
    null -- Will be set when photographer uploads
  );

-- Add more photos as needed
-- You can use this template for each photo in your folder:
-- (
--   'Photo Title',
--   'Photo Description',
--   'GOOGLE_DRIVE_FILE_ID_HERE',
--   'https://drive.google.com/thumbnail?id=GOOGLE_DRIVE_FILE_ID_HERE&sz=w400',
--   50000,
--   null
-- ),
