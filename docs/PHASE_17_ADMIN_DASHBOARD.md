# Phase 17 — Admin Dashboard and Operations

**Status:** Implementation committed; live validation pending database deployment and admin account setup.

## Delivered
- Added `admin/index.html` as a protected admin operations dashboard.
- Admin authentication checks the signed-in user's database-controlled `profiles.role`; non-admin users are signed out and denied access.
- Dashboard shows customer, product, order and pending-payment counts.
- Recent orders show order number, timestamp, current status, payment state and total.
- Added validated status transition controls backed by migration `0008_admin_order_operations.sql`.
- Admin status function enforces allowed order-state transitions and blocks cancellation of paid orders until a refund workflow exists.
- Admin cancellation of an unpaid order restores stock, writes inventory ledger rows and releases coupon usage count.
- Added quick links to category, product and delivery-zone management pages.

## Validation
- Inline JavaScript syntax compilation passed for the dashboard and all existing admin pages.
- Dashboard queries were checked against existing tables and admin RLS policies.
- Migration and RPC source reviewed; not applied to a live database.
- Live admin login, counts, status updates, RLS enforcement and cancellation stock reconciliation await Supabase credentials and an admin account.

## Limitations
- No payment/refund action is exposed; payment gateway work remains Phase 21.
- No courier booking/tracking action is exposed; provider integration remains Phase 19.
