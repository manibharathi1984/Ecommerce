import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const pages = [
  "index.html",
  "admin/index.html",
  "admin/categories.html",
  "admin/products.html",
  "admin/delivery-zones.html",
  "admin/inventory.html",
  "admin/promotions.html",
  "admin/content.html",
  "admin/support.html",
];

const failures = [];
const passed = [];
function check(ok, message) {
  (ok ? passed : failures).push(message);
}

for (const path of pages) {
  const html = readFileSync(resolve(process.cwd(), path), "utf8");
  check(/<html\\b[^>]*\\blang\\s*=\\s*["'][^"']+["']/i.test(html), `${path}: document language is declared`);
  check(/<meta\\b[^>]*name\\s*=\\s*["']viewport["']/i.test(html), `${path}: responsive viewport is declared`);
  check(/<title\\b[^>]*>\\s*[^<]+\\s*<\\/title>/i.test(html), `${path}: descriptive page title exists`);

  const images = [...html.matchAll(/<img\\b([^>]*)>/gi)];
  for (let i = 0; i < images.length; i++) {
    check(/\\balt\\s*=\\s*["'][^"']*["']/i.test(images[i][1]), `${path}: image ${i + 1} has an alt attribute`);
  }

  const ids = [...html.matchAll(/\\bid\\s*=\\s*["']([^"']+)["']/gi)].map(match => match[1]);
  const seen = new Set();
  for (const id of ids) {
    check(!seen.has(id), `${path}: id "${id}" is unique`);
    seen.add(id);
  }

  const blankLinks = [...html.matchAll(/<a\\b([^>]*target\\s*=\\s*["']_blank["'][^>]*)>/gi)];
  for (let i = 0; i < blankLinks.length; i++) {
    check(/\\brel\\s*=\\s*["'][^"']*\\bnoopener\\b[^"']*["']/i.test(blankLinks[i][1]),
      `${path}: target=_blank link ${i + 1} uses rel=noopener`);
  }
}

console.log(`GreenCart accessibility smoke checks: ${passed.length} passed, ${failures.length} failed.`);
for (const failure of failures) console.error("FAIL:", failure);
if (failures.length) process.exitCode = 1;
