# EVERFORM deployment runbook

## Current architecture
- Repository: `jamescal5/jarvis`
- Branch: `everform-starter`
- Static asset directory configured in `wrangler.everform.jsonc`: `./everform`
- Worker name in config: `everform`
- CALYX/JARVIS production Worker and root configuration must remain untouched.

## Before deployment
1. Put the reviewed multi-page storefront contents from the deployment ZIP directly into the repository's `everform/` directory. The ZIP contents should be extracted into that folder, not nested as `everform/everform/`.
2. Preserve `wrangler.everform.jsonc` and the existing root files.
3. Check that `everform/index.html`, `everform/styles.css`, `everform/cart.js`, all supporting HTML pages, `everform/robots.txt`, and `everform/_redirects` are present.
4. Run a local static check for broken internal links and JavaScript syntax before deploying.
5. Confirm the Worker name `everform` is separate from any existing CALYX/JARVIS Worker.

## Deploy command
From the repository root, with Wrangler installed and the appropriate Cloudflare account authorized:

```sh
npx wrangler deploy --config wrangler.everform.jsonc
```

This command is a documented deployment step, not evidence that a deployment has already occurred. Do not run it against the CALYX config.

## After deployment
- Open the exact URL returned by Wrangler.
- Verify the home page and each product, FAQ, policy, cart, and contact route.
- Check desktop and mobile layouts.
- Confirm cart interactions work and that checkout remains disabled.
- Check browser console and network errors.
- Confirm the deployed Worker is named `everform`, not `jarvis`.

## Credentials and permissions
Cloudflare authorization must be handled by the account owner or an appropriately authorized adult. Never place Cloudflare API tokens, passwords, or other secrets in this repository, a source file, or chat. If using GitHub Actions later, store secrets only in GitHub's encrypted repository/environment secrets after adult review.

## Known current blocker
The repository branch still has the original one-page preview at `everform/index.html`; the reviewed multi-page ZIP has not yet been unpacked into that folder. The current execution environment can validate the ZIP locally but the connected GitHub file-write tools do not provide a direct binary ZIP upload/unpack operation. The next implementation step is to transfer the ZIP's individual files into `everform/`, then run the checks above.
