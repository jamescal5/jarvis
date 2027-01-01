# EVERFORM voice assistant foundation

Status: preparation only. No phone number, voice provider, AI model, Gmail inbox, or outbound calling is connected.

## Intended capabilities

- Answer inbound calls with a clearly disclosed automated voice assistant.
- Let the authorized owner call the assistant for a business briefing.
- Place outbound calls only to a pre-approved owner number, for an explicitly configured purpose and schedule.
- Escalate unknown customer questions to the approved support inbox once that inbox exists.
- Keep a human approval step for refunds, order changes, purchases, supplier commitments, and other business actions.

## Current safe behavior

The store is a preview and is not accepting orders. The assistant must say this plainly. It must not claim that an order exists, promise delivery dates, quote unverified product specifications or prices, invent return terms, or claim that it has contacted a person.

The current product and supplier research is preliminary. Product availability, final pricing, shipping charges, return handling, and supplier relationship are not verified. Do not treat marketplace listing claims as confirmed store policy.

## Proposed call flow

1. Provider receives an inbound call and forwards a signed webhook to a private Worker endpoint.
2. Worker validates the provider signature before processing the request.
3. Worker loads the approved knowledge base and applies the assistant's safety instructions.
4. Voice provider streams or exchanges speech with the model using a server-side credential.
5. Assistant answers only from approved facts; otherwise it offers the support route.
6. Outbound calls are disabled by default. An owner-only, server-side allowlist and explicit schedule/approval are required before enabling them.

## Privacy and security requirements

- Never put provider tokens, AI keys, phone numbers, or customer details in browser JavaScript, public files, GitHub commits, or logs.
- Store credentials only in server-side secret storage after an adult account owner has authorized the service.
- Validate webhook signatures and reject unsigned requests.
- Do not record calls by default. If recording or transcription is ever enabled, first review applicable consent and privacy requirements and clearly notify callers.
- Collect the minimum information necessary. Do not ask callers for full payment-card details, passwords, or verification codes.
- Rate-limit inbound requests and set provider spending limits.
- Outbound calls must go only to the owner number that the adult account owner has verified and approved. No marketing calls to customers.
- Provide a clear way to reach a human once a support inbox is configured.

## Configuration still required

- Adult-authorized voice provider account and number.
- Adult-authorized AI provider and model/API access, if using a hosted model.
- Server-side secrets and webhook signature validation.
- Approved owner phone number and outbound-call rules.
- Confirmed support email address and human escalation process.
- Final, verified product, shipping, and returns information.

## Testing plan before activation

- Unit-test approved answers and refusal/escalation behavior.
- Test invalid webhook signatures and malformed requests.
- Test that outbound calling is disabled when configuration is absent.
- Test that no secrets or caller data appear in logs.
- Run provider sandbox calls before enabling a live number.
- Confirm spending caps and adult account-owner approval before any paid use.

## Current milestone

The knowledge base and call behavior specification can be reviewed now. Real calls are intentionally unavailable until the required accounts, permissions, policies, and secrets are set up safely.
