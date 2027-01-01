# EVERFORM execution checklist

Last updated: 2027-01-01

## Verified completed
- [x] Brand selected: EVERFORM.
- [x] Niche selected: everyday home organization.
- [x] Starter storefront ZIP reviewed; 14 HTML pages and supporting CSS/JS are present.
- [x] Cart rendering fix applied in the reviewed ZIP.
- [x] Deployment ZIP prepared with extensionless route redirects.
- [x] Deployment ZIP integrity checked: 18 files, 14 HTML pages, no unresolved local links in static scan.
- [x] Confirmed Cloudflare Workers Static Assets supports `_redirects` files in the configured assets directory.
- [x] Added supplier verification questions and a second supplier research lead to project documentation.
- [x] Added a separate Cloudflare deployment runbook with explicit separation from CALYX/JARVIS.
- [x] Operations workbook created with Product Research, Order Log, Expenses, and Launch Gates tabs.
- [x] Separate Cloudflare config exists at `wrangler.everform.jsonc`.
- [x] Separate branch `everform-starter` exists; CALYX/JARVIS main branch and Worker have not been changed.

## In progress / not verified
- [ ] Commit the reviewed multi-page storefront files into `everform-starter`.
- [ ] Validate all pages and extensionless routes in the deployed Worker.
- [ ] Deploy EVERFORM to a separate Cloudflare Worker and verify the live URL.
- [ ] Verify supplier single-order dropshipping, US shipping cost, handling time, tracking, returns, damaged-item policy, and inventory.
- [ ] Calculate unit economics including product, shipping, fees, refunds, and cash-flow timing.
- [ ] Finalize product images, product copy, contact details, shipping/returns/FAQ/legal copy.
- [ ] Confirm adult-supported business and payment account eligibility where required.
- [ ] Complete end-to-end test before enabling checkout.

## Current product candidate
Adjustable bamboo drawer dividers. Supplier listings are research leads only, not approved fulfillment partners. Do not publish a selling price until landed cost and fulfillment terms are verified.

## Safety / launch gates
- Checkout stays disabled until fulfillment and payment arrangements are verified.
- Do not place supplier orders, enter contracts, or open restricted business/payment accounts without required parent/guardian involvement.
- Do not put private keys, passwords, API tokens, or customer personal data in this repository.

## Exact continuation point
The current branch head after this execution is `837698d42ecc04c4485d5af9742673d432c60b12`. The four project documents were fetched back from GitHub to verify they exist. The next code task is to add the reviewed ZIP's actual site files under `everform/` (not just the original one-page preview), then test before deployment. The ZIP is locally verified, but transferring its individual files into the GitHub folder is not supported by the currently connected file-write path in this session. Cloudflare deployment is not available through the connected tools in this session.
