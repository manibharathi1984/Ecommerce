# Phase 20 — Notifications, Support and Release Validation

**Status:** Repository implementation committed; live validation pending Supabase deployment and credentials.

## Delivered
- Added database notification trigger for customer-facing support-team replies.
- Added migration `0010_notifications_support.sql`:
  - private per-customer in-app notifications
  - support tickets and message threads
  - owner/admin row-level access
  - customer ticket creation and reply RPCs
  - admin ticket status/priority RPC
  - notification read-state RPC
  - order-created, order-status and payment-status notification trigger
- Added `notifications.js` with an unread badge and notification centre.
- Added `support.js` with customer ticket creation, conversation history and replies.
- Added `admin/support.html` for support inbox, admin replies and ticket status/priority management.
- Added account and footer entry points for customer support and a notification action in the header.
- Added `scripts/smoke-check.mjs` to validate required files, local script references, JavaScript syntax, migration presence, public config template and payment-gateway deferral.
- Added `tests/RELEASE_VALIDATION_PLAN.md` covering customer/admin journeys, RLS, concurrency, accessibility and external integrations.
- Kept a single workflow, `.github/workflows/website-ci.yml`, to run static smoke checks on pushes and pull requests.
- Updated the README with current implementation, migration order, setup instructions and external blockers.

## Validation
- Syntax compilation passed for customer support, notifications, authentication, order, storefront and admin scripts during implementation.
- Inline scripts in admin support/dashboard and storefront passed syntax compilation.
- GitHub Actions run **#4** completed successfully: job `static-checks` passed, including the `node scripts/smoke-check.mjs` step. A later equivalent duplicate workflow was removed so the repository keeps one CI workflow.
- Migration 0010 has not been applied to a live database. Notification delivery, support RLS, admin workflows and end-to-end journeys await Supabase credentials.

## Limitations
- Notifications are in-app only; email/SMS/WhatsApp provider delivery is not configured.
- Courier API integration remains blocked pending provider selection and credentials.
- Payment gateway remains intentionally deferred to Phase 21.
