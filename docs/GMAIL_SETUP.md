# CALYX Gmail setup

The Gmail feature is implemented in the CALYX Worker and UI. It uses Google OAuth; Google credentials and refresh tokens stay server-side. Refresh tokens are AES-GCM encrypted before storage in Cloudflare D1.

## What it supports

- Connect a Google account with OAuth.
- Search and list inbox messages (including unread and sent shortcuts).
- Open message text and ask CALYX to summarize it.
- Save a new message as a Gmail draft.
- Archive a message.
- It does not send email. Drafts remain drafts until you review and send them yourself.

## Cloudflare setup

1. Create a Cloudflare D1 database named `calyx-gmail`.
2. Replace `REPLACE_WITH_D1_DATABASE_ID` in `wrangler.jsonc` with that database's ID.
3. Apply the schema: `npx wrangler d1 execute calyx-gmail --remote --file=./migrations/0001_gmail.sql`
4. Add these Worker secrets (never put them in Vite variables or commit them): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GMAIL_TOKEN_KEY` (base64 encoding of exactly 32 random bytes).
5. Optional: set `GOOGLE_REDIRECT_URI` if your callback URL is not `https://YOUR-CALYX-HOST/api/gmail/callback`.

## Google OAuth setup

Create an OAuth client for a Web application and add the exact redirect URI: `https://YOUR-CALYX-HOST/api/gmail/callback`.

Enable the Gmail API and request the scopes used by CALYX: Gmail modify and Gmail compose, plus OpenID/email for account identification. Keep the OAuth consent screen in the appropriate testing/published state for the account. Google may require an adult-managed developer account or additional verification; do not bypass account or age requirements.

## Security notes

- OAuth refresh tokens are encrypted with AES-GCM using `GMAIL_TOKEN_KEY`.
- Gmail API routes require a browser session cookie marked HttpOnly, Secure and SameSite=Lax.
- The app only creates drafts; it has no send-email endpoint.
- Keep the Worker and repository private. Revoke CALYX's Google access from your Google Account security settings if you no longer want it connected.
- This first version is single-account and intended for one private CALYX owner. Do not expose the Worker to other users without adding per-user identity and authorization.
