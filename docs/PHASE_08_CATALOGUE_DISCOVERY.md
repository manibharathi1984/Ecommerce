# Phase 08 — Catalogue Browsing and Discovery

**Date:** 2026-12-15  
**Working branch:** `phase-2/supabase-backend`  
**Status:** Implementation committed; live query validation pending Supabase credentials.

## Delivered
- Replaced the full-catalogue client fetch with a database query using exact count and a 12-item page size.
- Added server-side product-name search.
- Added server-side category filtering using the selected category's database ID.
- Added server-side price ranges (under ₹100, ₹100–₹200, above ₹200).
- Added server-side sorting by price ascending/descending, name, or newest catalogue record.
- Added Previous/Next pagination controls with page count and disabled boundary states.
- Added a loading label and query error message.
- Search, category, price and sort controls trigger database queries when Supabase is configured. Demo mode continues to use the starter in-memory catalogue.
- Product rendering continues to support UUID identifiers and safe text/image handling added in Phase 06.

## Files changed
- `products.js` — server-side search/filter/sort/pagination.
- `index.html` — pagination mount point.

## Validation and limitations
- JavaScript syntax compilation passed for storefront scripts and inline scripts in both admin pages.
- Query fields and filters were checked against the current schema.
- Live PostgREST query behavior, count accuracy, pagination boundaries, RLS visibility, search performance and browser interaction tests were not run because no Supabase project is connected.
- Search currently matches product names; richer synonym/full-text search and indexed query tuning can be added after observing the real catalogue and query plans.

## Owner input still required
Provide the GreenCart Supabase Project URL and public publishable/anon key to run live query and RLS tests. Never provide a service-role key.
