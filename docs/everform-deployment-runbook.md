# EVERFORM deployment runbook

## Current architecture
- Repository: `jamescal5/jarvis`
- Branch: `everform-starter`
- Static asset directory: `./everform`
- Cloudflare Worker: `everform`
- Live URL returned by Wrangler: https://everform.jamescalwork.workers.dev
- Separate deployment workflow: `.github/workflows/deploy-everform.yml`
- Separate config: `wrangler.everform.jsonc`
- Do not modify the CALYX/JARVIS root Worker or root Wrangler config as part of EVERFORM work.

## Deployment status
The latest recorded GitHub Actions deployment completed successfully. Wrangler reported:
- 18 static assets uploaded.
- Worker `everform` uploaded.
- Worker triggers deployed.
- Version ID: `3a0f4d8d-c253-4e15-9872-5b3d7363ac17`.

The deployment log is the evidence for deployment. It is not a substitute for testing every route in a real browser.

## Site contents
The `everform/` folder contains 14 HTML pages, `styles.css`, `cart.js`, `robots.txt`, and `_redirects`. The redirects provide extensionless URLs for the collection, product pages, cart, contact, FAQ, and policy pages.

## Safe operating status
- Checkout is disabled.
- The cart is a browser-local preview only; it does not create an order.
- Product prices, specifications, photos, supplier fulfillment, and delivery estimates are not confirmed.
- Shipping, returns, and terms are drafts, not active promises.
- Contact page transparently says the business inbox is not configured.
- The business desk page is public; do not put private business data there.
- AI, Gmail, spreadsheet sync, and calling are not connected.

## Before enabling sales
1. Verify single-order US fulfillment in writing with a supplier.
2. Confirm product specifications, current inventory, landed cost, shipping, dispatch/delivery estimates, tracking, packaging, and returns/damage handling.
3. Confirm permission to use product images.
4. Calculate margin after payment fees, shipping, refunds, and defects; review cash-flow timing.
5. Establish a monitored customer contact channel.
6. Finalize sales, shipping, returns, and privacy terms.
7. Have a parent/guardian review supplier agreements, purchases, and business/payment account eligibility where required.
8. Implement a compliant payment/checkout system and test it end to end before accepting orders.

## Deploy command
From the repository root, using an appropriately authorized Cloudflare account:
```sh
npx wrangler deploy --config wrangler.everform.jsonc
```

Never paste API tokens or passwords into source files, commits, or chat. Keep Cloudflare secrets in the authorized secret store.
