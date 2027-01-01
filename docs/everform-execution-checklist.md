# EVERFORM execution checklist

Last updated: 2027-01-01

## Verified completed
- [x] Brand selected: EVERFORM; everyday home-organization niche.
- [x] Separate GitHub branch: `everform-starter`.
- [x] Separate Cloudflare Worker configured as `everform`; CALYX/JARVIS root config and Worker kept separate.
- [x] Storefront committed under `everform/`: 14 HTML pages plus CSS, cart JavaScript, robots.txt, and redirects (18 deployed assets total).
- [x] GitHub Actions deployment completed successfully.
- [x] Wrangler deployment log confirms all 18 static assets uploaded and Worker `everform` deployed.
- [x] Deployment URL recorded: https://everform.jamescalwork.workers.dev
- [x] Cart code reviewed: browser-local storage only; quantity controls and remove actions are implemented; checkout remains disabled.
- [x] Product pages disclose that illustrations are not product photos and that price/specifications/shipping are unconfirmed.
- [x] Shipping, returns, and terms pages clearly identify themselves as drafts; no orders are being accepted.
- [x] Supplier inquiry template and product-research notes are documented.
- [x] Operations workbook created separately with Product Research, Order Log, Expenses, and Launch Gates tabs.

## Static review completed
- [x] Extensionless route mappings exist for collection, three product pages, cart, contact, FAQ, shipping, returns, privacy, and terms.
- [x] Home, collection, product, cart, FAQ, policy, and contact page source reviewed.
- [x] Business desk page warns that it is public and that AI/Gmail/Sheets sync/calling are not connected.
- [x] Added a compact-phone navigation CSS adjustment in commit `5047aa91ad54ab559453422d81eafce1b4fd8a3d`; this change is committed but has not yet been deployed or browser-tested.
- [ ] Live HTTP/browser verification of every deployed route and mobile layout remains to be completed. A post-deploy GitHub Actions smoke-test step has been added for 14 live routes/assets; its first execution is pending. Deployment logs alone are not a full browser QA pass.

## Launch gates — still blocked
- [ ] Verify a supplier supports one-order-at-a-time US fulfillment without bulk inventory. Doba / SUNSHINE STORE LLC is a promising marketplace lead with public claims of US shipping, no MOQ and direct fulfilment, but exact cost is hidden and the claims/sample/returns have not been independently verified.
- [ ] Obtain written product specifications, exact landed cost, shipping cost, dispatch time, delivery estimate, tracking, packaging, and return/damage terms.
- [ ] Confirm product photo commercial-use permission.
- [x] Preliminary unit-economics sensitivity model documented in `docs/everform-unit-economics.md`; exact landed cost, actual processor fees, refunds/defects and cash-flow timing remain unknown.
- [ ] Set up a legitimate customer contact channel and final privacy, shipping, returns, and sales terms.
- [ ] Have a parent/guardian review any supplier agreements, purchases, and business/payment account requirements.
- [ ] Complete end-to-end checkout testing only after the above gates are met.

## Current operating status
The storefront is a public preview only. Cart contents stay in the visitor's browser. There is no checkout, payment processor, order intake, supplier connection, customer account, Gmail integration, Sheets sync, or AI phone assistant. Do not accept orders or advertise products as available until launch gates are satisfied.

## Current product candidate
Adjustable bamboo drawer dividers. Supplier listings remain research leads only; no supplier has been contacted or approved.
