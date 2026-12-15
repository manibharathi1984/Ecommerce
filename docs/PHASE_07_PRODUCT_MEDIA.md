# Phase 07 — Product Media and Storage

**Date:** 2026-12-15  
**Working branch:** `phase-2/supabase-backend`  
**Status:** Implementation committed; live Storage validation pending Supabase credentials.

## Delivered
- Added `supabase/migrations/0004_product_media_storage.sql`.
- Creates the public-read `product-images` Supabase Storage bucket with a 5 MB object limit and allowed MIME types: JPEG, PNG, WebP and AVIF.
- Adds Storage object policies allowing public reads and restricting upload, replacement and deletion to authenticated admins via `public.is_admin()`.
- Updated `admin/products.html` with product image upload. Upload paths are namespaced by product UUID and use generated filenames rather than trusting the user's filename.
- The admin UI validates image MIME type and size before upload, uploads with the authenticated Supabase client, then saves the resulting public URL to `products.image_url`.
- Retains the remote HTTPS image URL field as an optional fallback/source.

## Files changed
- `supabase/migrations/0004_product_media_storage.sql` — Storage bucket and RLS policies.
- `admin/products.html` — protected image upload flow.

## Security and operational notes
- No service-role key is used in the browser.
- The bucket is public-read because storefront visitors need to display product photos; write operations remain admin-only.
- The database migration must be applied before the upload UI can work.
- Replacing an image currently leaves the old Storage object in place; safe orphan cleanup can be added as a later maintenance task. It does not affect the product's active image URL.

## Validation and limitations
- Inline admin JavaScript syntax compilation passed after the upload changes.
- Source-level MIME, size, object-path, bucket and RLS policy mappings were reviewed.
- Live upload/download, public URL, unauthorized write denial, bucket creation and browser preview tests were not run because Supabase credentials and a live project are unavailable.
