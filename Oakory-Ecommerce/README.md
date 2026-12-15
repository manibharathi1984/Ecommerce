# Oakory E-Commerce — Starter Project

A responsive, front-end e-commerce storefront built with plain HTML, CSS and JavaScript.

## Included
- Responsive storefront layout (desktop and mobile)
- Product listing with category filters and sorting
- Product cards with quick add-to-bag
- Shopping cart with quantity controls and subtotal
- Wishlist
- LocalStorage persistence for cart and wishlist
- Basic product search
- Newsletter interaction (front-end demo only)
- Checkout placeholder — payment gateway intentionally not connected

## Run locally
1. Extract the ZIP.
2. Open `index.html` in Chrome, Edge or Firefox.
3. For a local development server, open the folder in VS Code and run Live Server.

No build tools or package installation are required.

## Project structure
```text
Oakory-Ecommerce/
├── index.html
├── styles.css
├── app.js
└── README.md
```

## Important notes
- This is Phase 1: a working storefront UI prototype with browser-side cart and wishlist.
- Product data and cart state are demo data stored in the browser.
- It does not yet include backend APIs, database, authentication, inventory management, order processing, admin dashboard, shipping integration, or production security.
- Payment gateway is intentionally left unconnected until the provider and credentials are supplied.
- Product photos are loaded from Unsplash and therefore require an internet connection. Replace these URLs with your own licensed product images before production.

## Suggested next phases
1. Backend API and database
2. Customer registration, login and account
3. Admin dashboard and product/category management
4. Orders, inventory and shipping workflow
5. Payment gateway integration (after provider selection)
6. Security, validation, testing and deployment