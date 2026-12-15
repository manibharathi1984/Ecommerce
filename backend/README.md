# GreenCart — Supabase Backend

Supabase Auth and PostgreSQL are the source of truth for connected GreenCart workflows. Browser code uses only the public publishable/anon key. Admin and transactional operations are protected by RLS and database functions.

## Stack
- Supabase Auth: customer sessions, email/password and password recovery
- Supabase PostgreSQL: catalogue, profiles, addresses, cart, wishlist, orders, inventory, delivery rules and support
- Row Level Security: customer ownership and admin access
- Supabase Edge Functions: authenticated order placement
- INR money values: integer paise

## Migrations

Apply in numeric order:

1. `0001_initial_schema.sql` — profiles, addresses, categories, products, carts, wishlists, orders, order items, triggers and base RLS.
2. `0002_seed_initial_catalogue.sql` — editable starter categories and products.
3. `0003_merchandising_inventory.sql` — banners, homepage sections, promotions, coupons and stock movement ledger.
4. `0004_product_media_storage.sql` — product image Storage bucket and policies.
5. `0005_delivery_zones.sql` — merchant-managed PIN coverage, delivery fee, minimum order and ETA.
6. `0006_secure_checkout.sql` — transactional order creation, stock deduction, promotions/coupons and pending-payment order.
7. `0007_customer_order_cancellation.sql` — eligible customer cancellation and stock/coupon restoration.
8. `0008_admin_order_operations.sql` — guarded admin order status transitions.
9. `0009_inventory_admin.sql` — atomic audited stock adjustments.
10. `0010_notifications_support.sql` — in-app notifications and customer support tickets/messages.

Commands:

```sh
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase functions deploy create-order
```

No migration or Edge Function has yet been deployed to a live Supabase project. Configure the Project URL and public publishable/anon key in the root `supabase-config.js`. Never place a service-role key in browser code.

## Main data model
- `profiles`: Auth-linked profile; role is database-controlled.
- `addresses`: customer-owned delivery addresses with six-digit Indian PIN.
- `categories`, `products`: dynamic catalogue, pricing and stock.
- `cart_items`, `wishlist_items`: customer-owned persistent shopping state.
- `orders`, `order_items`: order records and immutable item snapshots.
- `delivery_zones`: merchant-configured PIN coverage and delivery estimates.
- `promotions`, `coupons`: active date-window discounts and usage limits.
- `stock_movements`: append-only inventory adjustment ledger.
- `store_banners`, `home_sections`: admin-managed storefront content.
- `notifications`: private in-app customer notifications.
- `support_tickets`, `support_messages`: customer/admin support conversations.

## Security rules
- Public users read only active catalogue/content and active delivery rules.
- Customer rows are scoped to `auth.uid()`; admins use the database-controlled `public.is_admin()` helper.
- Customer signup never grants admin role.
- Order creation derives the user from the JWT and re-reads product prices, stock, coupons, promotions and delivery rules inside a transaction.
- Client-supplied prices, stock, delivery fees and totals are not authoritative.
- Stock changes are performed through admin RPCs and recorded in the stock ledger.
- Coupon records are not publicly enumerable; redemption is transactional.
- Payment status starts as `pending`. No payment gateway is active.
- Delivery-zone lookup is a merchant estimate, not a third-party courier rate or booking.
- Do not expose a service-role key in website assets.

## Owner dependencies
- Supabase Project URL and public publishable/anon key.
- Supabase Auth email/password and redirect configuration.
- First admin role must be assigned through a trusted owner-controlled process.
- Merchant PIN coverage and delivery rule data.
- Courier provider selection and credentials before real courier integration.
- Payment provider selection and credentials only in Phase 21.
