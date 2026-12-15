# Phase 14 — Delivery Serviceability and Charge Rules

**Status:** Repository implementation committed; live validation pending Supabase credentials and merchant delivery-zone data.

## Delivered
- Added migration `0005_delivery_zones.sql` with PIN-based delivery configuration:
  - six-digit Indian PIN code
  - serviceable / not-serviceable flag
  - delivery fee in integer paise
  - minimum order amount in paise
  - estimated delivery day range
  - notes and active/inactive state
- Added RLS: public users can read active delivery zones; only admins can create, update or disable zones.
- Added `admin/delivery-zones.html` for protected admin management of delivery PIN codes, fees, minimum order and estimated days.
- Added a checkout PIN lookup button and automatic PIN fill when a saved address is selected.
- Added `delivery.js` to query active delivery rules and show an indicative serviceability/fee/ETA result.
- Explicitly labels the result as a merchant-configured estimate. It does not claim to query or book a third-party courier.
- No courier API or payment gateway was integrated.

## Validation
- JavaScript syntax compilation passed for storefront, authentication, cart, wishlist, address and delivery modules.
- Inline scripts in storefront and admin delivery-zone page passed syntax compilation.
- Migration source was fetched and reviewed; it has not been applied to a live Supabase database.
- Live PIN lookup, RLS tests, admin CRUD and browser interaction tests await Supabase credentials and actual delivery-zone records.

## Owner inputs
- Supabase Project URL and public publishable/anon key are still required for live verification.
- Merchant PIN coverage and delivery fee/ETA values must be entered by the store owner or imported from an approved courier service later.
- Third-party courier provider integration remains in Phase 19.
