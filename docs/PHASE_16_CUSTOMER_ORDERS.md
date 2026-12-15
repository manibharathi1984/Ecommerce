# Phase 16 — Customer Order Experience

**Status:** Implementation committed; live validation pending database deployment and project credentials.

## Delivered
- Added `orders.js` to load the signed-in customer's order history using the existing orders/order-items RLS policies.
- Added order details including item snapshots, delivery address snapshot, subtotal, discount, delivery fee, total, order status and payment status.
- Linked the global Orders action and authenticated account modal to the database-backed order history.
- Added a transactional `cancel_customer_order` database function in migration `0007_customer_order_cancellation.sql`.
- Cancellation is limited to the authenticated owner and orders still in `placed` + `pending` payment state.
- Successful cancellation restores product stock and writes stock movement ledger entries, updates the order to cancelled and releases coupon usage count.
- Cancellation is idempotently blocked after the order status changes; shipped/processed/paid orders cannot be cancelled through this self-service action.

## Validation
- JavaScript syntax compilation passed for the storefront, auth, checkout, order history and persistence modules.
- Inline storefront scripts passed syntax compilation.
- Migration source was reviewed against order, order-item, stock-movement and coupon schema; it has not been applied to a live database.
- Live order-history reads, RLS isolation, cancellation transaction, concurrent cancellation and inventory reconciliation tests await Supabase credentials.

## Notes
- Payment remains pending; no payment gateway or payment collection is implemented.
- Courier tracking is not available until the third-party courier integration phase.
