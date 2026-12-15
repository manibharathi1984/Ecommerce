# GreenCart Dynamic Catalogue Standard

## Product principle
Categories, products, prices, stock, images, descriptions, visibility and ordering are business data. They must be managed from the database/admin experience, not maintained as hard-coded HTML options or JavaScript arrays.

## Dynamic category requirements
- Load active categories from `public.categories` at runtime.
- Build the homepage category cards, category dropdown and filter chips from the same database response.
- Do not hard-code category names, category counts, category order or category-specific UI branches.
- Admin users can create, rename, edit descriptions/images, reorder, activate/deactivate and delete categories (deletion must respect product references).
- Customer storefront only displays active categories.
- Empty, loading and error states must be explicit and accessible.

## Dynamic product requirements
- Load active products from `public.products` with their category relationship.
- Product cards, detail views, search, sort, filters, price display, stock labels and availability all use database records.
- Admin users can create, edit, publish/unpublish and archive products; update price, unit, stock, category, description and image.
- Use stable UUID product IDs from PostgreSQL; never rely on array positions or manually assigned numeric IDs.
- Prices are stored as integer paise and formatted as INR only at the UI boundary.
- Never trust client-submitted price or stock for checkout. A trusted server-side checkout function must re-read and validate both.
- Pagination or bounded queries must be used as catalogue size grows; avoid assuming a fixed product count.

## Data and security
- Supabase PostgreSQL is the source of truth when configured.
- RLS remains enabled. Public users can read active catalogue rows; only authorized admins can write catalogue data.
- Admin role assignment must happen through a trusted server-side process, never from a public signup form.
- Seed migrations provide starter content only. They are not a source-code category list and can be edited/removed through the admin workflow.
- Customer cart, wishlist, addresses and orders must be scoped to the authenticated user.
- Product/category content must be rendered safely; escape untrusted text and validate image URLs.

## Definition of done
- Adding a category in admin automatically makes it appear in all relevant storefront category controls without a code change or redeploy.
- Editing/deactivating a category updates the storefront from database state.
- Adding/editing/deactivating a product updates listing, search, filters and detail view from database state.
- No fixed category/product arrays or manually duplicated category options remain in production storefront code.
- Tests cover loading, empty results, API failures, inactive rows, admin permissions and customer read-only access.

## Current implementation status
The database schema already supports editable categories/products and enforces admin-only writes with RLS. The starter catalogue migration inserts initial records only. The Phase 1 storefront still contains hard-coded demo catalogue data and must be refactored to consume Supabase before this dynamic-catalogue requirement is considered complete. Live integration and verification require the GreenCart Supabase project URL and public anon/publishable key.
