# Phase 12 — Persistent Wishlist

**Status:** Implementation committed; live Supabase validation pending project credentials.

## Delivered
- Added `wishlist-sync.js` to persist authenticated wishlist product IDs in `public.wishlist_items`.
- Restores saved items at session start/sign-in and merges valid guest wishlist items.
- Syncs additions and removals with a debounce and removes stale rows.
- Only active catalogue products are imported during account merge.
- Clears the in-memory wishlist on sign-out to prevent cross-account leakage.
- Reuses the existing owner-scoped wishlist RLS policy; guests continue using LocalStorage.

## Validation
- JavaScript syntax compilation passed for storefront, auth and wishlist scripts.
- Existing schema confirms a composite owner/product key and owner-only RLS.
- Live cross-account isolation and browser tests await Supabase credentials.

## Files
- `wishlist-sync.js`, `app.js`, `index.html`.
