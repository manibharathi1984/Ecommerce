# Phase 21 — Payment Gateway (Final Phase)

**Status:** Provider-neutral payment ledger groundwork committed. Gateway integration is intentionally waiting for the owner's provider choice and sandbox credentials.

## Completed groundwork
- Added migration `0011_payment_ledger_foundation.sql`.
- Added a private payment-attempt ledger linked to customer orders.
- Added provider/order/payment reference uniqueness and per-customer idempotency keys.
- Added INR amount/currency validation and payment lifecycle statuses.
- Added a webhook event ledger with provider event deduplication, SHA-256 payload hashes and processing status.
- Added customer/admin read-only RLS policies. Browser clients cannot create, update or delete payment attempts or webhook events.
- Existing order payment fields remain pending by default. This migration does not mark any order as paid and does not activate checkout payments.

## Required before provider integration
1. Owner selects the payment gateway (for example Razorpay, Cashfree or PayU).
2. Merchant account is approved and sandbox access is available.
3. Sandbox key ID/client ID and secret are configured as Supabase Edge Function secrets — never in browser code, Git commits or chat.
4. Webhook signing secret and provider event types are configured.
5. Success/failure return URLs and refund/cancellation rules are confirmed.

## Security requirements for the provider adapter
- Create payment sessions only in a server-side Edge Function after verifying the authenticated customer owns the pending order.
- Derive amount and currency from the database order, never from browser-submitted totals.
- Verify webhook signatures against the exact raw request body before processing.
- Deduplicate webhook events by provider and provider event ID.
- Make capture/failure/refund transitions idempotent and reconcile provider state with the order.
- Never store card number, CVV, UPI PIN, net-banking password or other payment credentials.
- Do not mark an order paid from the browser return URL; only a verified provider webhook/server-to-server confirmation may do so.

## Not yet done
- No provider SDK/API calls, payment session creation, webhook endpoint, capture, refund or settlement reconciliation are active.
- No gateway credentials have been supplied or deployed.
- No real or sandbox payment has been attempted.
