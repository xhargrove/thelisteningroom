-- Raise gallery photo uploads from 10MB to 50MB.
-- Keep aligned with PHOTO_UPLOAD_MAX_BYTES in src/app/actions/admin-dashboard.ts.

update storage.buckets
set file_size_limit = 52428800
where id = 'photo-posts';
