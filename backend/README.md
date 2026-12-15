# GreenCart — Backend Foundation

GreenCart uses Supabase Auth and PostgreSQL as the shared source of truth. The browser uses only the public publishable/anon key; privileged operations belong in trusted server-side functions.

## Stack
- Supabase Auth for customer identity and sessions
- Supabase PostgreSQL for catalogue, customer data, carts, wishlists and orders
- Row Level Security (RLS) for customer ownership and admin authorization
- INR values stored as integer paise

## Migrations
Apply in order with the Supabase CLI after linking the GreenCart project:

1. `supabase/migrations/0001_initial_schema.sql` — profiles, addresses, categories, products, carts, wishlists, orders, order items, triggers and base RLS.
2. `supabase/migrations/0002_seed_initial_catalogue.sql` — five starter categories and twelve starter products. This is editable starter data, not a production hard-coded catalogue.
3. `supabase/migrations/0003_merchandising_inventory.sql` — database-managed banners, homepage sections, promotions, coupon definitions and an append-only stock movement ledger.
4. `supabase/migrations/0004_product_media_storage.sql` — public-read product image bucket with admin-only object writes.

Commands:
```sh
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

No migration has yet been applied to a live Supabase project. The project URL and public publishable/anon key are still required to connect the storefront. Never put the service-role key in browser code or commit it.

## Database model
- `profiles`: customer profile linked to `auth.users`; role changes are protected.
- `addresses`: multiple customer delivery addresses with six-digit Indian PIN validation.
- `categories`, `products`: dynamic catalogue and current stock.
- `store_banners`, `home_sections`: admin-managed storefront content.
- `promotions`, `coupons`: promotion definitions; coupon validation/redemption must be trusted-server-side.
- `stock_movements`: admin-readable inventory adjustment ledger.
- `cart_items`, `wishlist_items`: customer-specific shopping state.
- `orders`, `order_items`: order records and immutable item snapshots.

## Security rules
- Public users can read only active catalogue/content rows where applicable.
- Only authorized admins can create or modify catalogue, banners, homepage sections, promotions, coupons and stock ledger entries.
- Customer data is scoped to the authenticated owner.
- Coupon rows are not publicly enumerable. A trusted checkout function must validate and redeem coupons.
- A trusted checkout function must re-read current product prices and stock, validate delivery serviceability, calculate totals and create orders transactionally.
- Do not accept client-submitted totals or stock as authoritative.
- Do not expose a Supabase service-role key in the website.
- The Phase 1 LocalStorage demo is not production authentication or shared storage.

## Current integration blocker
The current storefront is plain HTML/CSS/JavaScript and has no package manager or bundler. The example client file using `import.meta.env` is bundler-specific and must not be loaded directly by the existing classic-script page. Before wiring the browser client, use a configuration approach compatible with the existing runtime and supply the Supabase project URL plus public publishable/anon key. No credentials are committed.

## Payment and delivery
- Payment gateway integration is intentionally deferred to Phase 21, the final phase.
- Third-party courier integration remains pending provider selection and API credentials.
