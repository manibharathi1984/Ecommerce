# Phase 18 — Inventory, Pricing and Promotions

**Status:** Repository implementation committed; live validation pending Supabase credentials and migration deployment.

## Delivered
- Added migration `0009_inventory_admin.sql` with an atomic admin-only stock adjustment RPC.
- Inventory adjustments lock the product row, prevent negative stock, update the product quantity and append a stock movement ledger record in one transaction.
- Added `admin/inventory.html` with low-stock indicators, adjustment reasons and recent movement history.
- Removed direct stock editing from the product admin form; stock changes must use the audited inventory workflow.
- Existing product admin retains product price editing.
- Added `admin/promotions.html` for creating, editing, activating and disabling product/category/global promotions and coupon codes.
- Promotion and coupon values are stored as integer paise for fixed amounts and integer percentages for percentage discounts.
- Updated the trusted checkout function in migration `0006_secure_checkout.sql` to apply the best eligible active promotion per cart line, then apply a coupon to the post-promotion subtotal.
- Promotion matching supports product, category or global rules, time windows, minimum order and maximum discount.
- Product cards display an Offer indicator when an active promotion targets that product/category.
- Added admin dashboard navigation to inventory and promotions/coupons.

## Validation
- JavaScript syntax compilation passed for storefront, checkout, product catalogue and admin pages.
- SQL source reviewed against existing product, stock movement, promotion and coupon schema.
- No migrations have been applied to a live database; no stock adjustment, coupon redemption or promotional checkout has been executed against production data.
- Live RLS, stock concurrency, coupon limits, promotion stacking and end-to-end checkout tests await Supabase credentials.

## Rules
- Fixed promotion discounts are treated as a per-unit INR amount stored in paise.
- For each product line, only the single best matching promotion is applied; multiple promotions are not stacked.
- Coupon discount is applied after product promotions.
- Payment collection remains disabled until Phase 21.
