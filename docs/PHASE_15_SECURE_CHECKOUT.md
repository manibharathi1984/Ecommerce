# Phase 15 — Secure Checkout and Order Creation

**Status:** Transactional implementation committed; deployment and live validation pending Supabase project access.

## Delivered
- Added migration `0006_secure_checkout.sql`.
- Added authenticated `public.place_order(address_id, coupon_code, customer_note)` database function using a transaction and the caller's authenticated user ID.
- The function validates ownership of the saved address, active/serviceable delivery PIN, delivery minimum order value, non-empty cart, active products, current database prices, quantities and available stock.
- Locks cart and product rows before calculating totals; rejects a cart changed during checkout.
- Validates coupon active dates, minimum order, usage limit, percentage/fixed discount and maximum discount; increments usage only in the same transaction.
- Creates the order and immutable item price/name/unit snapshots, deducts stock, records delivery fee and leaves payment status as `pending`.
- Deletes the customer's cart only after successful order creation. Transaction rollback protects stock, coupon usage, order rows and cart on failure.
- Added `supabase/functions/create-order/index.ts`, which verifies the bearer session and invokes the trusted database function using the user's JWT. No service-role key is embedded.
- Added `checkout.js` to submit authenticated checkout to the Edge Function and show the generated order number and total.
- Payment collection and gateway integration remain disabled by design.

## Validation
- JavaScript syntax compilation passed for storefront, cart, wishlist, address, delivery, authentication and checkout modules.
- Inline scripts in storefront and admin delivery-zone page passed syntax compilation.
- SQL migration and Edge Function source were fetched and reviewed; no live deployment was possible.
- Live SQL execution, Edge Function deployment, concurrency/stock tests, coupon tests, RLS tests and end-to-end order placement await Supabase credentials.
- Existing local demo checkout remains available only when Supabase is not configured; it is not a production order flow.

## Security notes
- Browser-submitted price, stock, discount, delivery fee and totals are never trusted by the transactional order function.
- The database derives the customer identity from `auth.uid()` and validates address ownership.
- Payment status is always initialized to `pending`; this phase does not charge customers.
