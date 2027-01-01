// EVERFORM deterministic voice-assistant core.
// This is a safe fallback layer, not an AI model or phone integration.
const RESPONSES = Object.freeze({
  ordering: "EVERFORM is currently a preview store and is not accepting orders. Checkout is not available yet.",
  shipping: "Shipping estimates have not been confirmed, so I cannot promise a delivery date.",
  returns: "Our returns information is still being finalized. I cannot promise a return window or refund outcome.",
  product: "Some product details are still being verified. Please check back after the listing is finalized.",
  support: "Our support inbox is not connected yet, so I cannot promise that a message has been sent or received.",
  fallback: "I don't have verified information about that yet. I don't want to guess. Please check back when EVERFORM support is available."
});

const RULES = [
  { key: "ordering", terms: ["order", "buy", "purchase", "checkout", "place an order"] },
  { key: "shipping", terms: ["ship", "shipping", "delivery", "deliver", "tracking", "when will"] },
  { key: "returns", terms: ["return", "refund", "exchange", "send it back"] },
  { key: "product", terms: ["size", "material", "dimensions", "product", "bamboo", "divider", "stock", "available"] },
  { key: "support", terms: ["email", "contact", "human", "person", "support", "call me back"] }
];

export function getApprovedReply(input) {
  if (typeof input !== "string" || input.trim().length === 0) return RESPONSES.fallback;
  const text = input.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  if (text.length > 500) return RESPONSES.fallback;
  for (const rule of RULES) {
    if (rule.terms.some(term => text.includes(term))) return RESPONSES[rule.key];
  }
  return RESPONSES.fallback;
}

export function getAssistantStatus() {
  return Object.freeze({
    mode: "deterministic-preview",
    phoneConnected: false,
    aiConnected: false,
    gmailConnected: false,
    outboundCallingEnabled: false,
    storeAcceptingOrders: false
  });
}
