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
- [x] Added compact-phone navigation CSS in commit `5047aa91ad54ab559453422d81eafce1b4fd8a3d`; a later successful deployment run (#5) passed the live CSS smoke check for the marker. Manual visual browser QA remains outstanding.
- [x] Post-deploy GitHub Actions smoke test passed for 16 live routes/assets, including the assistant knowledge JSON and deterministic assistant core; all returned HTTP 200 with non-empty content and key content markers were checked. Run #7 also passed after repairing the workflow file.
- [ ] Manual visual QA in a real desktop/mobile browser remains to be completed. Automated HTTP checks do not validate layout, tap targets, browser storage behavior, or checkout (which remains disabled).
- [x] Repaired the deployment workflow smoke-test indentation and assistant JSON assertion; successful run #7 verified deployment and all 16 route/asset checks.
- [x] Added Node built-in tests for assistant response categories, fallback behavior, input limits, normalization, immutable status, and disabled integration flags. Workflow run #8 passed the assistant tests, deployment, and live smoke tests.
- [x] Contact page warns that the inbox is not configured, advises visitors not to send personal/payment information, and confirms the preview store is not accepting orders.

## Launch gates — still blocked
- [ ] Verify a supplier supports one-order-at-a-time US fulfillment without bulk inventory. Doba / SUNSHINE STORE LLC is a promising marketplace lead with public claims of US shipping, no MOQ and direct fulfilment, but exact cost is hidden and the claims/sample/returns have not been independently verified.
- [ ] Obtain written product specifications, exact landed cost, shipping cost, dispatch time, delivery estimate, tracking, packaging, and return/damage terms.
- [ ] Confirm product photo commercial-use permission.
- [x] Preliminary unit-economics sensitivity model documented in `docs/everform-unit-economics.md`; exact landed cost, actual processor fees, refunds/defects and cash-flow timing remain unknown.
- [ ] Set up a legitimate customer contact channel and final privacy, shipping, returns, and sales terms. Five reply-template drafts were created in the connected Gmail mailbox, but Gmail's draft URLs point to a different account identity than the intended support address; profile/send-as verification failed, so do not publish the intended address yet. No filters, forwarding, website email delivery, or auto-replies are configured.
- [ ] Have a parent/guardian review any supplier agreements, purchases, and business/payment account requirements.
- [ ] Complete end-to-end checkout testing only after the above gates are met.

## Latest verified deployment
- [x] GitHub Actions run #8 (`53143048569`) completed successfully: assistant logic tests, Cloudflare deployment, and live route smoke tests all passed.
- [x] Contact-page safety copy was present in the branch for the successful run.

## Current operating status
The storefront is a public preview only. Cart contents stay in the visitor's browser. There is no checkout, payment processor, order intake, supplier connection, customer account, website-to-Gmail integration, Sheets sync, or AI phone assistant. Five Gmail reply-template drafts exist, but the active mailbox identity is not verified against the intended support address and no customer mail workflow is configured. Do not accept orders or advertise products as available until launch gates are satisfied.

## Current product candidate
Adjustable bamboo drawer dividers. Supplier listings remain research leads only; no supplier has been contacted or approved.
