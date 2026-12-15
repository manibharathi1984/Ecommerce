# Phase 20A — Accessibility and Quality Guardrails

**Status:** Implemented; CI validation pending at commit time.  
**Scope:** Static accessibility and document-quality checks for the storefront and admin pages.

## Coverage

The new `scripts/accessibility-smoke-check.mjs` validates all nine static HTML entry points:

- `index.html`
- `admin/index.html`
- `admin/categories.html`
- `admin/products.html`
- `admin/delivery-zones.html`
- `admin/inventory.html`
- `admin/promotions.html`
- `admin/content.html`
- `admin/support.html`

Checks include:
- Declared document language.
- Responsive viewport metadata.
- Non-empty document title.
- An `alt` attribute on every static image.
- Unique static element IDs.
- `rel="noopener"` on links opening a new tab.

The checks run in the existing single GitHub Actions workflow, `website-ci.yml`, after the existing JavaScript/repository smoke checks.

## Initial source audit

Before adding the automated guard, all nine pages were inspected. All declared language, viewport and title metadata; the two static storefront images had alt attributes; no duplicate static IDs were found.

## Limitations

These are source-level smoke checks, not a full WCAG conformance audit. They do not measure contrast, keyboard interaction, screen-reader announcements, dynamically generated content or real browser behavior. Those require browser-based staging validation.

## External dependencies

No Supabase credentials, courier credentials, payment provider or production access are needed for this phase. No payment gateway was added or activated.
