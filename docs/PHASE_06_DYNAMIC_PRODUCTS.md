# Phase 06 — Dynamic Product Catalogue

**Date:** 2026-12-15  
**Working branch:** `phase-2/supabase-backend`  
**Status:** Implementation committed; live integration validation pending Supabase credentials.

## Delivered
- Added `products.js` to load active product rows from Supabase, including related category names.
- Connected the storefront script after the category module so product records are available after page initialization.
- Added a stable string-ID path in `app.js` so database UUIDs work in product details, cart and wishlist interactions. Existing LocalStorage numeric IDs are normalized to strings on load.
- Added a product replacement hook used by the database catalogue loader.
- Added protected `admin/products.html` with Supabase Auth, explicit administrator profile-role check, product create/edit, category assignment, price in INR, pack/unit, image URL, description and publish/archive controls.
- Product prices are converted between database integer paise and storefront INR display.
- Product and category text is escaped before insertion into storefront HTML; product image URLs are protocol-checked before rendering.
- Existing product stock is read-only in the general product editor. Stock changes are reserved for the audited inventory workflow so the stock movement ledger cannot be silently bypassed. Opening stock can be entered when creating a product.

## Files changed
- `products.js` — new database-backed product loader.
- `admin/products.html` — new protected product management screen.
- `app.js` — stable string identifiers, database product replacement hook and safer dynamic rendering in product cards/cart/wishlist/detail.
- `index.html` — load the product module after Supabase configuration and category loader.
- `docs/DEVELOPMENT_ROADMAP.md` — progress checkpoint.

## Security design
- Public product reads rely on the existing active-product RLS policy.
- Admin page requires Supabase Auth and checks `profiles.role = 'admin'`.
- All product writes remain protected by the existing `public.is_admin()` RLS policy.
- No service-role key is used or committed.
- Client-side product values are for display only; checkout must re-read prices and stock on the trusted server.

## Validation and limitations
- JavaScript syntax compilation passed for `app.js`, `categories.js`, `products.js`, and inline scripts in both admin pages.
- Source-level field mappings were checked against the existing schema: `id`, `name`, `slug`, `description`, `image_url`, `price_paise`, `unit`, `stock_quantity`, `category_id`, and joined category name.
- Live Supabase reads/writes, Auth, RLS denial tests, browser UI interactions, image upload/storage and end-to-end checkout were not run because project credentials and a live database are not available.
- Product media currently accepts a remote HTTPS image URL; managed Storage upload is reserved for Phase 07.
- Product inventory adjustment/history is not implemented here; stock editing is intentionally restricted after product creation.

## Owner input still required
Provide the GreenCart Supabase Project URL and public publishable/anon key when available. Never provide a service-role key.
