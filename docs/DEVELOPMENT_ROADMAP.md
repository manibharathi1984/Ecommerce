# GreenCart Development Roadmap

**Project:** GreenCart  
**Market:** India  
**Storefront language:** English  
**Currency:** INR  
**Delivery model:** Third-party courier integration  
**Payment gateway:** Deferred to the final phase (Phase 21)  
**Working branch:** `phase-2/supabase-backend`  
**Base branch:** `main`

## Delivery rules
- Work sequentially in small, independently reviewable phases. Do not request routine continue/approval confirmations between phases.
- Preserve the existing plain HTML/CSS/JavaScript storefront; do not introduce a framework or bundler without a documented need.
- Production categories, products, prices, stock, images, banners, offers, coupons and homepage sections must be database-driven and admin-manageable. Starter seed rows are editable data, not hard-coded production content.
- Use Supabase with Row Level Security. Never expose a service-role key in browser code.
- Validate price, stock, address serviceability, discounts and order totals in trusted server-side code.
- Do not integrate or activate a payment gateway until Phase 21.
- Do not merge into `main`, publish/deploy, or spend money without explicit authorization.

## Phase plan
| Phase | Scope | Completion outcome |
|---|---|---|
| 01 | Existing project audit and baseline | Document existing architecture, data flows, risks and baseline checks. |
| 02 | Supabase project connection and configuration | Connect with project URL and public key; keep secrets out of the client. |
| 03 | Core database schema and migrations | Apply and verify profiles, categories, products, addresses, carts, wishlists and orders. |
| 04 | Database security and role policies | Verify RLS, customer ownership, public reads and trusted admin-role assignment. |
| 05 | Dynamic category catalogue | Runtime database categories and protected admin CRUD/reordering. Implementation committed; live validation pending credentials. |
| 06 | Dynamic product catalogue | Runtime products and protected admin create/edit/publish/archive workflows. Implementation committed; live validation pending credentials. |
| 07 | Product media and storage | Secure uploads and Storage policies implemented; live validation pending credentials. |
| 08 | Catalogue browsing and discovery | Database-backed search, filters, sorting and pagination implemented; live validation pending credentials. |
| 09 | Customer authentication | Registration, login, logout, sessions and password recovery implemented; live validation pending credentials. |
| 10 | Customer profile and account settings | Profile editing with ownership checks implemented; live validation pending credentials. |
| 11 | Persistent shopping cart | Per-customer cart persistence and session restore implemented; live validation pending credentials. |
| 12 | Wishlist | Per-customer wishlist persistence and session restore implemented; live validation pending credentials. |
| 13 | Address book and Indian PIN validation | Per-customer address CRUD, default address and six-digit PIN validation implemented; live validation pending credentials. |
| 14 | Delivery serviceability and charge rules | PIN rules, fees, minimum order and indicative ETA lookup implemented; live validation pending configuration. |
| 15 | Secure checkout and order creation | Transactional price/stock/coupon/delivery validation and pending-payment order creation implemented; live deployment validation pending credentials. |
| 16 | Customer order experience | Authenticated order history/details and pending-order cancellation with stock restore implemented; live validation pending credentials. |
| 17 | Admin dashboard and operations | Protected metrics dashboard, catalogue links and validated order status workflow implemented; live validation pending credentials. |
| 18 | Inventory, pricing and promotions | Audited stock adjustments, low-stock view, product pricing, promotion/coupon admin and checkout discounts implemented; live validation pending credentials. |
| 19 | Storefront content and third-party courier | Admin-managed banners/home sections implemented; courier provider integration blocked pending provider selection and credentials. |
| 20 | Notifications, support and release validation | In-app notifications, support ticket workflows, static smoke checks, accessibility quality guardrails, CI workflow and release test plan implemented; live validation pending credentials. |
| 21 | Payment gateway (final phase) | Provider-neutral payment ledger foundation committed; gateway API/webhook integration waits for owner provider selection and sandbox credentials. |

## Execution mode and blockers
Continuous phase-by-phase execution is authorized. If an owner-only credential, provider choice, account access or real-world verification is missing, record the exact blocker and continue independent work without fabricating test results or external integrations. Return to the blocked dependency when supplied.

## Phase completion checklist
A phase is complete only when implementation, relevant validation, security/authorization checks, loading/empty/error states, a branch commit and a concise evidence report are complete. Unavailable external dependencies must be identified honestly.

## Current status — 2026-12-15
- **Phase 01: Complete.** Read-only architecture audit is recorded in `docs/PHASE_01_PROJECT_AUDIT.md`.
- **Phase 02: Blocked for live connection.** The GreenCart Supabase project URL and public publishable/anon key have not been supplied. No live project is connected.
- **Phase 03/04: Repository groundwork prepared, not live-verified.** Core schema and RLS are in `0001_initial_schema.sql`; starter records are in `0002_seed_initial_catalogue.sql`. Merchandising/inventory groundwork is in `0003_merchandising_inventory.sql`. These migrations have not been applied to a live database.
- **Phase 05 implementation: Ready for live validation.** Storefront category tiles, filter chips and dropdown now load active rows from Supabase when configured; `admin/categories.html` provides protected category CRUD/reordering/archive. See `docs/PHASE_05_DYNAMIC_CATEGORIES.md`. No live auth/RLS/browser tests were possible without project credentials.
- **Phase 06 implementation: Ready for live validation.** Storefront products load from Supabase when configured; product IDs support database UUIDs; protected `admin/products.html` provides create/edit/publish/archive. See `docs/PHASE_06_DYNAMIC_PRODUCTS.md`. No live Auth/RLS/browser test was possible without project credentials.
- **Phase 07 implementation: Ready for live validation.** Product image Storage bucket, public-read/admin-write policies and admin upload UI are committed. See `docs/PHASE_07_PRODUCT_MEDIA.md`. Migration 0004 has not been applied to a live project.
- **Phase 08 implementation: Ready for live validation.** Database-backed product search, category/price filters, sorting, loading/error states and 12-item pagination are committed. See `docs/PHASE_08_CATALOGUE_DISCOVERY.md`. No live query/RLS/browser tests were possible without credentials.
- **Phase 09 implementation: Ready for live validation.** Supabase email/password sign-up, sign-in, session restoration, sign-out and password recovery are implemented. See `docs/PHASE_09_CUSTOMER_AUTH.md`. Live email/Auth tests await project credentials and Auth configuration.
- **Phase 10 implementation: Ready for live validation.** Authenticated customers can load and update their own name and phone profile fields. See `docs/PHASE_10_CUSTOMER_PROFILE.md`. Live RLS tests await credentials.
- **Runtime configuration approach added.** The classic-script storefront now loads Supabase JS v2 and reads the public URL/key from `supabase-config.js`; the Vite-only example remains reference material and is not loaded by the storefront.
- **Phase 11 implementation: Ready for live validation.** Authenticated cart restore/merge/sync and sign-out isolation are implemented. See `docs/PHASE_11_PERSISTENT_CART.md`.
- **Phase 12 implementation: Ready for live validation.** Authenticated wishlist restore/merge/sync and sign-out isolation are implemented. See `docs/PHASE_12_PERSISTENT_WISHLIST.md`.
- **Phase 13 implementation: Ready for live validation.** Authenticated address CRUD, default selection, guest import and sign-out isolation are implemented. See `docs/PHASE_13_CUSTOMER_ADDRESSES.md`.
- **Phase 14 implementation: Ready for live validation.** Admin-managed PIN delivery zones, indicative fee/minimum-order/ETA and checkout lookup are implemented. See `docs/PHASE_14_DELIVERY_SERVICEABILITY.md`. This is not a courier API quote or booking.
- **Phase 15 implementation: Ready for deployment and live validation.** Transactional order creation, stock deduction, coupon usage and payment-pending order records are implemented. See `docs/PHASE_15_SECURE_CHECKOUT.md`. Edge Function and SQL migration have not been deployed to a live project.
- **Phase 16 implementation: Ready for live validation.** Customer order history, details and eligible cancellation with stock/coupon restoration are implemented. See `docs/PHASE_16_CUSTOMER_ORDERS.md`. Migration 0007 has not been applied to a live database.
- **Phase 17 implementation: Ready for live validation.** Protected admin overview, recent orders and guarded order status transitions are implemented. See `docs/PHASE_17_ADMIN_DASHBOARD.md`. Migration 0008 has not been applied to a live database.
- **Phase 18 implementation: Ready for live validation.** Audited stock adjustments, promotion/coupon administration and transactional promotion/coupon discount calculation are implemented. See `docs/PHASE_18_INVENTORY_PROMOTIONS.md`. Migration 0009 and checkout migration updates have not been applied to a live database.
- **Phase 19 content implementation: Ready for live validation.** Database-managed banners and homepage sections are implemented. See `docs/PHASE_19_STOREFRONT_COURIER.md`.
- **Courier integration: Blocked.** Owner must select a third-party courier provider and provide its API credentials/webhook configuration before real bookings or tracking can be implemented.
- **Phase 20 implementation: Ready for staging validation.** In-app order/support notifications, customer/admin support workflows, static smoke checks and release validation plan are committed. See `docs/PHASE_20_NOTIFICATIONS_SUPPORT_RELEASE.md`. Migration 0010 has not been applied to a live database; duplicate CI workflow removed so only `website-ci.yml` remains.
- **Phase 20A quality guardrails: Implemented; CI run pending.** Added `scripts/accessibility-smoke-check.mjs` for language, viewport, title, image alt, unique IDs and safe new-tab links across the storefront and eight admin pages; wired it into the existing single CI workflow. GitHub Actions run #46 passed. See `docs/PHASE_20A_ACCESSIBILITY_QUALITY.md`. This is a static source check, not a full WCAG audit.
- **Phase 21 groundwork: Complete; provider integration blocked.** Payment-attempt and webhook-event ledgers with idempotency and read-only RLS are committed in migration `0011_payment_ledger_foundation.sql`. No payment gateway is active. See `docs/PHASE_21_PAYMENT_GATEWAY.md`.
- **Courier API: Pending provider choice and credentials.**

## Owner inputs required when reached
- Supabase project URL and public publishable/anon key (never send a service-role key).
- Third-party courier provider choice and API credentials before courier integration.
- Payment provider choice and credentials only in Phase 21.
