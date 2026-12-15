# GreenCart — Phase 1 Storefront

A responsive English-language grocery storefront for an India-wide shopping experience.

## Phase 1 features
- Responsive GreenCart storefront for desktop and mobile
- Product catalogue with categories, search, price filters and sorting
- Product detail view, stock indicators and add-to-cart
- Cart quantity controls, subtotal and wishlist
- Browser-persisted demo customer profile and delivery addresses
- Checkout preview with PIN-code field and demo coupon (FRESH10)
- Local demo order history
- INR pricing and customer-facing order/account panels

## Important implementation status
This phase is a **front-end prototype**. Data is stored in the visitor's browser using LocalStorage and is not shared between devices or customers. Demo account creation is not secure authentication. Demo orders are not transmitted to a store, courier or payment provider.

## Not connected yet
- Production backend, API and shared database
- Secure customer/admin authentication and roles
- Real product/catalogue and inventory management
- Third-party courier serviceability, rate calculation, booking and tracking APIs
- Email/SMS/WhatsApp notifications
- Live coupon validation and production order management
- Payment gateway (intentionally deferred to the final phase)

## Next phases
1. Backend and database with secure authentication.
2. Admin dashboard for products, categories, stock, customers and orders.
3. Third-party delivery integration for India, selected after credentials/provider account are available.
4. Security, accessibility, performance and end-to-end testing.
5. Android app using the same production APIs.
6. Payment gateway integration last.

## Run locally
Open `index.html` in a modern browser. Product photos and web fonts require an internet connection.
