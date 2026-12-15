# Phase 11 — Persistent Shopping Cart

**Status:** Implementation committed; live Supabase validation pending project credentials.

## Delivered
- Added `cart-sync.js` to persist authenticated customer cart rows in `public.cart_items`.
- Restores a customer's saved cart after session restoration or sign-in.
- Merges a guest cart with the authenticated cart, limited to active database products and current available stock.
- Syncs quantity changes and removals with a short debounce; removes stale remote rows.
- Clears the in-memory cart on sign-out to avoid exposing one customer's cart to another on a shared device.
- Uses the existing composite primary key and RLS policy; all operations are scoped to the signed-in user.
- Retains LocalStorage cart behavior for guest/demo mode when Supabase is not configured.

## Validation
- JavaScript syntax compilation passed for app, auth, product and cart-sync scripts.
- Existing schema confirms `cart_items(user_id, product_id, quantity)` and owner-only RLS.
- Live restore/upsert/delete, multi-user isolation, stock race and browser interaction tests are pending Supabase credentials.
- Secure stock and price validation at checkout remains Phase 15; client cart values are not authoritative.

## Files
- `cart-sync.js`, `app.js`, `index.html`.
