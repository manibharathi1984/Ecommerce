# Phase 05 — Dynamic Category Catalogue

**Date:** 2026-12-15  
**Working branch:** `phase-2/supabase-backend`  
**Status:** Implementation committed; live integration validation pending Supabase credentials.

## Delivered
- Added `supabase-config.js` as a public browser configuration template. It accepts only the Supabase project URL and publishable/anon key; it explicitly warns against placing a service-role key in the browser.
- Loaded Supabase JS v2 from the storefront and added a dedicated `categories.js` runtime module.
- Storefront category tiles, filter chips and category dropdown now render from active database category rows when Supabase is configured.
- Kept a five-category demo fallback so the existing storefront remains usable before credentials are configured.
- Added `admin/categories.html`, a protected category management screen with email/password Supabase Auth, profile-role verification, create/edit, sort-order updates and archive/publish actions.
- Admin category writes use the existing `categories` table RLS policies. The UI does not offer destructive hard-delete; archiving preserves product references.
- Category labels and descriptions from the database are inserted using DOM text nodes/textContent rather than interpolated into HTML.

## Files changed
- `supabase-config.js` — new public runtime config template.
- `categories.js` — new database-backed storefront category renderer.
- `admin/categories.html` — new protected category management screen.
- `index.html` — category grid mount point and script loading order.
- `docs/DEVELOPMENT_ROADMAP.md` — phase status and remaining validation.

## Security design
- Public category reads are limited by the existing active-category RLS policy.
- Admin page requires a Supabase Auth session and checks the signed-in user's `profiles.role` equals `admin`.
- Insert/update/archive operations remain subject to the database's `public.is_admin()` RLS policy; hiding controls is not treated as authorization.
- No service-role key or private credential was added.

## Validation and limitations
- Source-level implementation and script wiring were reviewed against the existing schema fields (`id`, `name`, `slug`, `description`, `sort_order`, `is_active`).
- Live login, category reads/writes, RLS denial tests, browser interaction tests and migration application were not run because no Supabase project URL or public key has been supplied and no live database is connected.
- The demo fallback is intentionally retained until Supabase is configured. Therefore this phase is implementation-ready, not production-verified or marked fully complete.

## Owner input still required
Provide the GreenCart Supabase Project URL and public publishable/anon key when available. Never provide a service-role key.
