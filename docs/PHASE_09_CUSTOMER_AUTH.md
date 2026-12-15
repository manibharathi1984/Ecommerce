# Phase 09 — Customer Authentication

**Date:** 2026-12-15  
**Working branch:** `phase-2/supabase-backend`  
**Status:** Implementation committed; live Auth validation pending Supabase credentials and Auth settings.

## Delivered
- Added `auth.js` with Supabase email/password registration and sign-in.
- Registration collects full name and optional 10-digit phone metadata; the existing database trigger creates the corresponding profile row.
- Added sign-out and persistent-session restoration through Supabase Auth.
- Added password reset email flow and password update handling for the recovery callback.
- Account modal shows the signed-in email and a sign-out action when configured.
- Exposed the shared Supabase client from the category loader so storefront modules reuse the same browser client/session.
- Kept the Phase 1 local demo account behavior only when Supabase is not configured.

## Files changed
- `auth.js` — new customer auth module.
- `categories.js` — exposes shared Supabase client.
- `index.html` — loads auth module after shared client initialization.

## Security design
- Uses only the public publishable/anon key in browser configuration.
- Password handling is delegated to Supabase Auth; no password is stored in LocalStorage or application tables.
- Customer profile creation is performed by the existing auth.users trigger.
- Customer role remains database-controlled; signup metadata does not set the admin role.

## Validation and limitations
- JavaScript syntax compilation passed for `auth.js` and other storefront/admin scripts.
- Live sign-up, email confirmation, sign-in, session refresh, sign-out, recovery email delivery and password update were not tested because no Supabase project is connected.
- Supabase Auth email/password provider and redirect URLs must be enabled/configured in the owner project.
- Profile editing and account settings are Phase 10; persistent address/cart/wishlist/order integration follows in later phases.
