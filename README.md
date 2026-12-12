# Siddiqui Cloths — storefront front-end

Static HTML, CSS and JavaScript with GSAP animations. No build step: open `index.html` in a browser, or serve the folder with any static server.

## Pages
- `index.html` — home (hero slider, categories, new arrivals, edits, newsletter)
- `collection.html` — Ready to Wear listing (filters, sort, density, mobile filter sheet)
- `product.html` — Kashmiri Panel Three-Piece (gallery, colour variants, sizes, size guide, add to bag)

## Shared on every page
Header with mega menus (hover or click), Dupattas dropdown, currency and account dropdowns, search overlay with live suggestions, bag drawer (saved in localStorage), wishlist hearts, mobile sidebar with drill-down categories.

## Files
- `assets/css/style.css` — all styles; tokens at the top, responsive rules at the bottom (breakpoints 1180px and 900px)
- `assets/js/main.js` — all interactions
- `assets/js/vendor/` — GSAP 3 and ScrollTrigger (local copies, no CDN needed)
- `assets/fonts/` — Cormorant Garamond and Jost (SIL Open Font License), self-hosted
- `assets/img/` — logo, product photos, hero banners (desktop and `-mobile` versions)

## Sample content to replace
All prices and contact details are realistic samples so the site looks complete. Replace before launch:
- Prices — `PRICES` in the page HTML/cards and `price:` values in `assets/js/main.js` (cart totals and the free-delivery bar are calculated from them; threshold `FREE_AT = 5000`)
- WhatsApp `+92 300 0000000` / `wa.me/923000000000`, email `hello@siddiquicloths.pk`, address `Main Boulevard, Gulberg III, Lahore`, Instagram `@siddiquicloths`, `EST. 2015`
- Delivery 3–5 days, 7-day exchange, free delivery over PKR 5,000, sale "up to 40% off"
- Product details (SKU, fabric, care, model size) and the size-guide measurements on `product.html`
