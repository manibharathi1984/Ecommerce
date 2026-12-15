# GreenCart — Ecommerce Storefront

GreenCart is an English-language, India-focused ecommerce website with INR pricing and a third-party delivery model. The frontend remains vanilla HTML/CSS/JavaScript; Supabase provides authentication, PostgreSQL, row-level security and Edge Functions.

## Current implementation

- Responsive storefront, dynamic categories and products, search, filters, sorting and pagination.
- Supabase customer registration, sign-in, password recovery and editable customer profile.
- Persistent customer cart, wishlist and address book.
- Database-managed banners, homepage sections and product offers.
- PIN-based merchant delivery-zone lookup with indicative fee, minimum order and ETA.
- Transactional order creation with database price/stock validation, coupon/promotion discounts, inventory deduction and pending-payment status.
- Customer order history, order details and eligible cancellation with stock restoration.
- In-app order notifications and customer support tickets/conversations.
- Protected admin dashboard for categories, products, inventory, promotions/coupons, delivery zones, storefront content, order operations and support inbox.

## Important deployment status

The implementation is committed on `phase-2/supabase-backend`. The changes have not been merged into `main`, deployed or applied to a live Supabase project. Live authentication, database, RLS, Edge Function and end-to-end validation are pending owner credentials.

The public browser configuration template is `supabase-config.js`. Fill in only the Supabase Project URL and publishable/anon key. **Never put a service-role key in browser code or commit it.**

## Apply database migrations

Apply migrations in numeric order:

1. `0001_initial_schema.sql`
2. `0002_seed_initial_catalogue.sql`
3. `0003_merchandising_inventory.sql`
4. `0004_product_media_storage.sql`
5. `0005_delivery_zones.sql`
6. `0006_secure_checkout.sql`
7. `0007_customer_order_cancellation.sql`
8. `0008_admin_order_operations.sql`
9. `0009_inventory_admin.sql`
10. `0010_notifications_support.sql`
11. `0011_payment_ledger_foundation.sql`

Using the Supabase CLI:

```sh
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase functions deploy create-order
```

Enable email/password authentication and configure the site's allowed redirect URLs in Supabase Auth. Create the first admin role only through a trusted owner-controlled database/admin process; public signup never grants admin access.

## Run locally

Open `index.html` in a modern browser for the guest/demo storefront. For connected functionality, configure Supabase and serve the project over HTTP rather than opening a file URL. The Supabase Edge Function must be deployed for authenticated order placement.

## Admin pages

- `admin/index.html` — dashboard and recent order status operations
- `admin/categories.html` — category management
- `admin/products.html` — product catalogue and pricing
- `admin/inventory.html` — audited stock adjustments and ledger
- `admin/promotions.html` — promotions and coupon rules
- `admin/delivery-zones.html` — PIN coverage and indicative delivery rules
- `admin/content.html` — banners and homepage sections
- `admin/support.html` — customer support inbox

## External dependencies still required

- Supabase Project URL and public publishable/anon key.
- Merchant delivery PIN coverage, fees and delivery estimates.
- Third-party courier provider selection and API credentials before real rate quotes, bookings, labels or tracking.
- Payment provider selection and credentials only in final Phase 21. No payment gateway is activated in the current implementation.

## Validation

Run static checks from the repository root:

```sh
node scripts/smoke-check.mjs
```

See `docs/DEVELOPMENT_ROADMAP.md` and the phase reports in `docs/` for implementation and validation status.
