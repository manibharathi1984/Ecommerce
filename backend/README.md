# GreenCart — Phase 2 Backend Foundation

Phase 2 starts the transition from the Phase 1 browser-only prototype to a shared, secure backend.

## Stack
- Supabase Auth for customer identity and sessions
- Supabase PostgreSQL for shared catalogue, customer data, carts, wishlists and orders
- Row Level Security (RLS) on every application table
- INR values stored as integer paise to avoid floating-point currency errors

## Repository status
- Phase 1 storefront remains unchanged.
- `supabase/migrations/0001_initial_schema.sql` defines the database schema and security policies.
- `supabase/migrations/0002_seed_initial_catalogue.sql` seeds the five storefront categories and the twelve Phase 1 sample products.
- `backend/supabase-client.example.js` shows the browser client configuration.
- `.env.example` documents the public browser configuration keys.
- No Supabase project credentials are committed.
- Payment gateway integration is intentionally deferred to the final phase.
- Courier API integration is not enabled until a provider account and credentials are selected.

## Supabase setup
1. Create a Supabase project for GreenCart.
2. Install the Supabase CLI and authenticate:
   ```sh
   npm install --global supabase
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   ```
3. Apply both migrations in order:
   ```sh
   supabase db push
   ```
   The first migration creates the schema and RLS policies. The second inserts the initial catalogue. It is safe to re-run because it upserts by stable slugs.
4. In Supabase Authentication settings, enable email/password sign-in and configure the production site URL plus allowed redirect URLs.
5. Copy the project URL and anon/publishable key into your deployment environment. Never put the service-role key in browser code.
6. Create the first administrator through a trusted server-side process; do not allow customers to set their own role. The admin role is stored in the protected profile record.

## Database model
- `profiles`: customer profile linked to `auth.users`
- `addresses`: multiple customer delivery addresses
- `categories`, `products`: catalogue and stock
- `cart_items`, `wishlist_items`: customer-specific shopping state
- `orders`, `order_items`: order records and immutable item snapshots

## Security notes
- RLS restricts customer records to their owner.
- Active products/categories are publicly readable; catalogue writes require admin access.
- Customer-facing policies do not allow direct order creation or payment-status changes. A trusted Edge Function/API must validate prices and stock, calculate totals, check delivery availability, and create orders transactionally.
- Do not expose a Supabase service-role key in the website.
- The Phase 1 LocalStorage demo is not production authentication or shared storage.

## Next implementation steps
1. Provision the Supabase project and add its URL/public key to deployment settings.
2. Add the auth UI and replace browser-only profile/address/cart/wishlist/order storage with Supabase calls.
3. Implement a trusted checkout Edge Function with stock reservation and order creation.
4. Add admin catalogue/order management and courier provider adapter.
5. Run security, migration, accessibility and end-to-end tests.

## Payment gateway
Explicitly deferred until the final phase, as requested.
