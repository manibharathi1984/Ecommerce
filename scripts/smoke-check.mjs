import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import vm from "node:vm";

const root = process.cwd();
const failures = [];
const checked = [];
function check(condition, message) {
  if (condition) checked.push(message);
  else failures.push(message);
}
function read(path) {
  const full = resolve(root, path);
  check(existsSync(full), `Required file exists: ${path}`);
  return existsSync(full) ? readFileSync(full, "utf8") : "";
}
function syntax(source, label) {
  try { new vm.Script(source, { filename: label }); checked.push(`JavaScript syntax: ${label}`); }
  catch (error) { failures.push(`JavaScript syntax: ${label}: ${error.message}`); }
}

const storefront = read("index.html");
const adminPages = [
  "admin/index.html",
  "admin/categories.html",
  "admin/products.html",
  "admin/delivery-zones.html",
  "admin/inventory.html",
  "admin/promotions.html",
  "admin/content.html",
  "admin/support.html",
];
const jsFiles = [
  "app.js","categories.js","products.js","auth.js","cart-sync.js",
  "wishlist-sync.js","address-sync.js","delivery.js","checkout.js",
  "orders.js","storefront-content.js","support.js","notifications.js",
];
for (const path of jsFiles) syntax(read(path), path);

for (const htmlPath of ["index.html", ...adminPages]) {
  const html = htmlPath === "index.html" ? storefront : read(htmlPath);
  for (const match of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = match[1] || "";
    const body = match[2] || "";
    if (!/\bsrc\s*=/.test(attrs) && body.trim()) syntax(body, `${htmlPath} inline script`);
    const src = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
    if (src && !/^https?:|^data:/i.test(src)) {
      const target = resolve(dirname(resolve(root, htmlPath)), src);
      check(existsSync(target), `${htmlPath} references existing local script: ${src}`);
    }
  }
}

for (const migration of [
  "0001_initial_schema.sql","0002_seed_initial_catalogue.sql",
  "0003_merchandising_inventory.sql","0004_product_media_storage.sql",
  "0005_delivery_zones.sql","0006_secure_checkout.sql",
  "0007_customer_order_cancellation.sql","0008_admin_order_operations.sql",
  "0009_inventory_admin.sql","0010_notifications_support.sql","0011_payment_ledger_foundation.sql",
  "0012_function_privilege_hardening.sql","0013_public_policy_hardening.sql","0014_revoke_public_admin_predicate.sql",
]) read(`supabase/migrations/${migration}`);

const config = read("supabase-config.js");
check(!/service[_-]?role\s*:\s*["'][^"']{12,}/i.test(config), "No populated service-role key in browser config");
check(/url:\s*"https:\/\/[a-z0-9-]+\.supabase\.co"/.test(config) && /publishableKey:\s*"sb_publishable_[^"]+"/.test(config), "Public Supabase project URL and publishable key are configured");
check(!/razorpay|payu|cashfree|stripe/i.test(storefront), "No payment gateway is activated in the storefront");

console.log(`GreenCart static checks: ${checked.length} passed, ${failures.length} failed.`);
for (const failure of failures) console.error("FAIL:", failure);
if (failures.length) process.exitCode = 1;
