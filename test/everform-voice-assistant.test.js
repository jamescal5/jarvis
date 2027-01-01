import test from "node:test";
import assert from "node:assert/strict";
import { getApprovedReply, getAssistantStatus } from "../everform/voice-assistant-core.js";

test("returns approved ordering response", () => {
  assert.match(getApprovedReply("Can I place an order?"), /not accepting orders/i);
});

test("returns approved shipping response", () => {
  assert.match(getApprovedReply("When will it ship?"), /not been confirmed/i);
});

test("returns approved returns response", () => {
  assert.match(getApprovedReply("Can I get a refund?"), /still being finalized/i);
});

test("returns approved product response", () => {
  assert.match(getApprovedReply("What are the bamboo divider dimensions?"), /still being verified/i);
});

test("returns approved support response", () => {
  assert.match(getApprovedReply("Can a human call me back?"), /inbox is not connected/i);
});

test("uses fallback for unknown, empty, non-string, and oversized input", () => {
  const fallback = getApprovedReply("Tell me a joke");
  assert.equal(getApprovedReply(""), fallback);
  assert.equal(getApprovedReply(null), fallback);
  assert.equal(getApprovedReply("x".repeat(501)), fallback);
});

test("status never claims live integrations or order intake", () => {
  assert.deepEqual(getAssistantStatus(), {
    mode: "deterministic-preview",
    phoneConnected: false,
    aiConnected: false,
    gmailConnected: false,
    outboundCallingEnabled: false,
    storeAcceptingOrders: false
  });
});

test("normalizes case and punctuation before matching", () => {
  assert.match(getApprovedReply("ORDER STATUS?!"), /not accepting orders/i);
  assert.match(getApprovedReply("BAMBOO dimensions??"), /still being verified/i);
});

test("does not expose enabled integrations in its status object", () => {
  const status = getAssistantStatus();
  for (const key of ["phoneConnected", "aiConnected", "gmailConnected", "outboundCallingEnabled", "storeAcceptingOrders"]) {
    assert.equal(status[key], false, key + " must remain disabled in preview mode");
  }
});

test("status object is immutable", () => {
  assert.equal(Object.isFrozen(getAssistantStatus()), true);
});
