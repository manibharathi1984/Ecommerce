# GreenCart Release Validation Plan

This plan must be run against a dedicated Supabase staging project before production deployment. Do not use real customer data for test runs.

## Environment and configuration
- [ ] Configure the staging Supabase Project URL and publishable/anon key in `supabase-config.js`.
- [ ] Confirm no service-role key appears in browser assets, Git history or client requests.
- [ ] Apply migrations 0001–0010 in order.
- [ ] Deploy the `create-order` Edge Function.
- [ ] Enable email/password Auth and configure allowed redirect URLs.
- [ ] Create an admin account and assign the admin role through a trusted owner-controlled process.
- [ ] Configure test PIN delivery zones and non-production products/coupons/promotions.

## Customer journeys
- [ ] Register, confirm email, sign in, restore session, sign out and reset password.
- [ ] Verify profile reads/updates are limited to the signed-in customer.
- [ ] Add products, update quantities, remove products and verify cart restores after sign-in.
- [ ] Verify cart data does not cross between two customer accounts on the same browser.
- [ ] Add/remove wishlist items and verify account isolation.
- [ ] Add/edit/delete addresses, set a default and verify address isolation.
- [ ] Check valid/invalid/unconfigured PINs and minimum order rules.
- [ ] Verify search, category/price filters, sort, pagination and dynamic homepage content.
- [ ] Place an order and verify database price/stock is authoritative, order items are snapshots, stock is decremented and payment remains pending.
- [ ] Verify coupon expiry, usage limits, minimum spend and promotion stacking rules (only best promotion per line).
- [ ] Cancel an eligible pending order and verify stock and coupon usage are restored exactly once.
- [ ] Verify order status notifications and notification read state.
- [ ] Create a support ticket, exchange replies and verify only the owner/admin can read it.

## Admin journeys
- [ ] Verify non-admin accounts cannot access any admin page or admin RPC.
- [ ] Create/edit/archive categories and products.
- [ ] Upload and display product media.
- [ ] Adjust stock and verify every adjustment has one ledger entry; reject negative stock.
- [ ] Create/disable product, category and global promotions.
- [ ] Create/disable coupons and test discount/usage constraints.
- [ ] Configure serviceable and non-serviceable PIN codes.
- [ ] Create/reorder/disable banners and homepage sections.
- [ ] Progress orders through only permitted state transitions.
- [ ] Verify paid orders cannot be cancelled without a refund workflow.
- [ ] Reply to support tickets and change status/priority.

## Security, reliability and quality
- [ ] Test RLS using two separate customer accounts and one admin account.
- [ ] Test invalid UUIDs, malformed payloads, oversized notes/messages and unauthorized RPC calls.
- [ ] Test concurrent checkout for the same product and verify stock never becomes negative.
- [ ] Test concurrent coupon redemption at its usage limit.
- [ ] Test duplicate submit/retry behavior and add idempotency if required by the selected payment/courier workflow.
- [ ] Check responsive layout at phone, tablet and desktop widths.
- [ ] Check keyboard navigation, focus states, labels, contrast and screen-reader announcements.
- [ ] Check loading, empty, offline and server-error states.
- [ ] Run `node scripts/smoke-check.mjs` from the repository root.
- [ ] Review browser console, network requests, database logs and Edge Function logs.

## External integrations
- [ ] After courier provider selection, test sandbox PIN serviceability, rates, booking, labels, cancellation and tracking webhooks.
- [ ] Do not test or enable live payment until Phase 21 is explicitly started and approved.
