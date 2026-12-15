# Phase 01 — Existing Project Audit

**Project:** GreenCart  
**Audited ref:** `phase-2/supabase-backend`  
**Audit date:** 2026-12-15  
**Scope:** Read-only audit of the existing storefront and backend groundwork. No application behavior was changed in this phase.

## 1. Repository and application baseline

| Area | Observed state |
|---|---|
| Storefront entry | `index.html` |
| Application logic | `app.js` |
| Styling | `styles.css` |
| Runtime architecture | Plain HTML, CSS, and browser JavaScript |
| Script loading | One local script, `app.js`; no module/bundler setup observed in the HTML |
| Package/build setup | No `package.json` was found in the inspected root files; no frontend build/test command is documented |
| Backend groundwork | Supabase SQL migrations, example client setup, environment example, backend README |
| Language / currency | English UI and INR/₹ formatting |
| Current data persistence | Browser LocalStorage |
| Production backend connection | Not connected |
| Payment gateway | Not connected, intentionally deferred |

The current frontend should be migrated incrementally in its existing plain-JavaScript architecture unless a later technical decision documents why a build system is needed. Do not assume a Vite/React application exists.

## 2. Existing storefront features observed

- Responsive grocery storefront with header navigation, hero, category section, product section, promotional section, information strip, and footer.
- Product cards and product detail modal/panel.
- Search, category selection, price filtering, and sorting controls.
- Cart drawer with quantity increment/decrement, subtotal, and stock-limit checks.
- Wishlist and cart counters.
- Demo account/profile form, address form, order history, and checkout preview.
- Six-digit PIN and ten-digit phone input validation in the browser.
- Demo coupon `FRESH10` with a client-side 10% calculation.
- INR display formatting.
- External Google Fonts and Unsplash images.

These are prototype behaviors only. The presence of a UI or browser-side validation does not mean the corresponding production service exists.

## 3. Confirmed static catalogue and browser-only data

### Hard-coded catalogue

- `app.js` contains a literal array of **12 product objects**.
- The product records contain numeric IDs, category names, prices, units, stock quantities, descriptions, and image URLs.
- The category values found in those records are Fruits, Vegetables, Dairy, Pantry, and Snacks.
- `index.html` also hard-codes the five category tiles, category dropdown options, and filter buttons.
- Category names and product values therefore currently require code edits to change in the storefront. This does not meet the approved dynamic-catalogue requirement.

### LocalStorage keys observed

- `greencart-cart`
- `greencart-wish`
- `greencart-orders`
- `greencart-profile`
- `greencart-addresses`

The app persists these values in the current browser only. This is not cross-device customer data storage or secure authentication.

### Checkout limitations

- Checkout saves a demo order locally in the browser.
- Coupon discount is calculated client-side.
- PIN validation checks format only; it does not check courier serviceability.
- Delivery is displayed as an estimate/placeholder; no courier API is called.
- No payment transaction is created.
- The UI itself labels the flow as a preview and says no courier booking or payment is made.

## 4. Technical risks and refactor requirements

1. **Static product/category coupling:** product IDs and category strings are referenced throughout rendering, cart, wishlist, and order snapshot logic. Replace these assumptions carefully with stable database UUIDs and joined category data.
2. **Browser storage is not authoritative:** cart, wishlist, addresses, profile, and orders must move to authenticated database-backed services in their respective phases.
3. **Client-side totals are untrusted:** prices, stock, coupons, delivery charges, and order totals must be recalculated by trusted server-side code at checkout.
4. **No authentication boundary:** the demo profile form is not a login system. Admin/customer permissions must be enforced by Supabase Auth and RLS, not by hiding UI controls.
5. **Dynamic content safety:** the current UI builds HTML strings and assigns them to `innerHTML`. Database-sourced names/descriptions and user-provided content must be escaped or rendered using safe DOM APIs; audit every insertion during data integration.
6. **External media dependency:** product and promotional images currently use external Unsplash URLs. Production media should be managed through an approved storage/media workflow with validation and fallback handling.
7. **Accessibility/interaction review:** dialogs, focus management, keyboard navigation, form feedback, and responsive behavior need dedicated validation during the relevant feature phases.
8. **No automated test harness observed:** add targeted checks as the app gains testable modules; until then, maintain a repeatable browser smoke-test checklist.
9. **No build pipeline observed:** establish only the minimum tooling needed for the selected implementation; do not introduce a framework or bundler without a clear need.

## 5. Existing Supabase groundwork reviewed

The working branch contains:
- `supabase/migrations/0001_initial_schema.sql`
- `supabase/migrations/0002_seed_initial_catalogue.sql`
- `backend/README.md`
- `backend/supabase-client.example.js`
- `.env.example`

This is preparatory repository work only. No live Supabase project has been connected, and no migration has been applied to a live database. The sample seed is starter database content; it must not become a permanent hard-coded production catalogue.

The browser must use only the Supabase project URL and publishable/anon key. A service-role key must never be placed in browser code or committed to the repository.

## 6. Baseline validation and limitations

- Source files were retrieved and inspected from the working branch.
- Static inspection confirmed the 12-record product array, five hard-coded categories, five LocalStorage persistence keys, and absence of Supabase client calls or network `fetch()` calls in the current `app.js`.
- The repository's inspected root files do not provide a package manifest or documented automated test/build command.
- No browser runtime, production database, or deployed environment was available through this audit; therefore no claim is made that an end-to-end build or live checkout test passed.

## 7. Phase 01 exit criteria

| Check | Result |
|---|---|
| Existing frontend architecture documented | Complete |
| Existing user-facing prototype features documented | Complete |
| Hard-coded catalogue locations identified | Complete |
| Browser-only persistence and checkout limitations identified | Complete |
| Security and migration risks recorded | Complete |
| Live Supabase connection | Pending owner project credentials |
| Automated/browser smoke tests | To be introduced and run in implementation phases |

## 8. Recommended implementation order after audit

Proceed in the small-phase order in `docs/DEVELOPMENT_ROADMAP.md`. Preserve the current visual storefront while replacing one data boundary at a time. First connect and validate the Supabase foundation, then make categories and products database-driven before moving customer-specific state to authenticated persistence. Keep payment gateway work reserved for the final phase.
