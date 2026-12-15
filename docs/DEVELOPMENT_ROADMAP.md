# GreenCart Development Roadmap

**Project:** GreenCart  
**Market:** India  
**Storefront language:** English  
**Currency:** INR  
**Delivery model:** Third-party courier integration  
**Payment gateway:** Deferred to the final phase  
**Working branch:** `phase-2/supabase-backend`  
**Base branch:** `main`

## Delivery rules

- Work in small, independently reviewable phases. Avoid combining unrelated features into a large phase.
- Complete implementation, validation, and a concise completion report for each phase before starting the next.
- Keep the existing storefront working; do not replace its architecture without a documented reason.
- Production categories, products, prices, stock, images, banners, offers, and home-page sections must be database-driven and admin-manageable. Do not use hard-coded production catalogues or fallback demo arrays.
- Use Supabase with Row Level Security. Never expose a service-role key in browser code.
- Validate price, stock, address serviceability, discounts, and order totals on a trusted server-side function.
- Do not integrate or activate a payment gateway until Phase 21.
- Do not merge into `main` unless the project owner explicitly approves it.

## Phase plan

| Phase | Scope | Completion outcome |
|---|---|---|
| 01 | Existing project audit and baseline | Document current HTML/CSS/JS structure, dependencies, data flows, risks, and baseline checks. |
| 02 | Supabase project connection and configuration | Connect using the project URL and publishable/anon key; keep secrets out of the client. |
| 03 | Core database schema and migrations | Apply and verify profiles, categories, products, addresses, cart, wishlist, orders, and order-item schema. |
| 04 | Database security and role policies | Verify RLS, customer ownership, public catalogue reads, and trusted admin-role assignment. |
| 05 | Dynamic category catalogue | Load categories from the database; implement admin create, edit, reorder, activate/deactivate, and safe deletion. |
| 06 | Dynamic product catalogue | Load products from the database; implement admin create, edit, publish/unpublish, archive, and product detail data. |
| 07 | Product media and storage | Add secure image upload, storage policies, image ordering, replacement, and deletion. |
| 08 | Catalogue browsing and discovery | Implement database-backed search, category filters, sorting, pagination, and empty/error/loading states. |
| 09 | Customer authentication | Implement registration, login, logout, session handling, password recovery, and profile basics. |
| 10 | Customer profile and account settings | Add editable customer details and account-management flows with ownership checks. |
| 11 | Persistent shopping cart | Store cart items per customer; validate current product availability and prices when displaying the cart. |
| 12 | Wishlist | Add persistent wishlist operations and synchronize them with the customer account. |
| 13 | Address book and Indian PIN validation | Add multiple addresses, default-address handling, and six-digit PIN validation. |
| 14 | Delivery serviceability and charge rules | Add PIN-code serviceability checks, delivery charges, delivery estimates, and configurable rules. |
| 15 | Secure checkout and order creation | Add trusted server-side price/stock revalidation and create pending-payment orders without a live gateway. |
| 16 | Customer order experience | Add order history, order details, cancellation rules, and customer-visible order status. |
| 17 | Admin dashboard and operations | Add protected admin overview and manageable customer, order, category, and product workflows. |
| 18 | Inventory, pricing, and promotions | Add stock adjustments/history, low-stock indicators, dynamic pricing, coupons, offers, and promotion rules. |
| 19 | Storefront content and third-party courier | Make banners/home sections configurable; integrate the selected courier provider's shipment and tracking APIs. |
| 20 | Notifications, support, and release validation | Add appropriate order notifications/support entry points; run end-to-end, security, accessibility, and performance checks. |
| 21 | Payment gateway (final phase) | Select and integrate the approved India-supported gateway; verify success, failure, pending, webhook, refund, and reconciliation flows. |

## Execution mode

- The project owner has authorized continuous execution across all 21 phases; do not request a separate continue/approval after each phase.
- Work sequentially on the working branch, completing and validating each phase before moving to the next whenever its dependencies are available.
- Do not pause for routine progress confirmations. Maintain phase status and evidence in this roadmap and phase reports.
- If a phase requires owner-only credentials, provider selection, account access, legal/business decisions, or a real-world verification that is unavailable, record the exact blocker, continue with independent work that does not depend on it, and return to the blocked integration when the input becomes available.
- Never fabricate credentials, provider accounts, test results, production readiness, or successful external transactions.
- Do not merge into `main`, publish/deploy, spend money, or activate live payment processing without the required explicit authorization.

## Phase completion checklist

A phase is complete only when:

1. Its scope is implemented without breaking previously completed features.
2. Relevant automated/manual checks pass and the result is recorded.
3. Security and authorization are checked for any data or admin operation it introduces.
4. Loading, empty, error, and success states are handled where applicable.
5. The change is committed to the working branch and summarized with changed files and test evidence.
6. Any external dependency or owner action still pending is clearly identified.

## Current status (latest execution checkpoint)

- Phase 01: **Complete** — read-only storefront architecture audit recorded in `docs/PHASE_01_PROJECT_AUDIT.md`. No application behavior was changed. Live Supabase connection and runtime/browser testing remain pending because no project credentials or deployed environment are available.
- Phase 02/03 groundwork: A Supabase schema migration, starter catalogue seed, client configuration example, and backend setup notes have been added on the working branch. This is preparatory work only; no Supabase project has been connected and no migration has been applied to a live project.
- Phase 02 is currently blocked for live connection by the missing Supabase project URL and publishable/anon key. The existing frontend is plain HTML/CSS/JavaScript with no package manager or bundler, so the current Vite-prefixed environment example must be reconciled with the actual runtime before wiring the browser client; do not introduce a build system without a documented need.
- Continuous execution across all phases is authorized. Routine per-phase approval prompts are not required; owner-only external inputs remain blockers.
- Dynamic catalogue: Not yet implemented in the storefront. The existing Phase 1 browser UI still contains demo catalogue data and must be refactored.
- Payment gateway: Not started by design; reserved for Phase 21.

## External inputs required

- Supabase project URL and publishable/anon key to connect the frontend. Never provide a service-role key in chat or browser code.
- Courier provider choice and API credentials before the courier integration phase.
- Payment provider choice and credentials only when Phase 21 is reached.
