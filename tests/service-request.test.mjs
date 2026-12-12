import assert from "node:assert/strict";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root,
  resolve: { alias: { "@": root } }, server: { middlewareMode: true, hmr: false } });
after(() => vite.close());
const { validateServiceRequest, formatReference, requestEmailBody, serviceOptions, urgencyOptions } =
  await vite.ssrLoadModule("/lib/service-request.ts");

const valid = {
  name: "  Dana   Lee ",
  company: "",
  email: "Dana@Example.com",
  phone: "(801) 555 0100",
  location: "Ogden, UT",
  service: serviceOptions[2],
  urgency: urgencyOptions[1],
  message: "Three MS/TP devices dropped offline after a panel swap.",
};

test("a complete request is cleaned and accepted", () => {
  const result = validateServiceRequest(valid);
  assert.equal(result.ok, true);
  assert.equal(result.spam, false);
  assert.equal(result.value.name, "Dana Lee");
  assert.equal(result.value.email, "dana@example.com");
});

test("missing or invalid fields return a message for each field", () => {
  const result = validateServiceRequest({ name: "D", email: "not-an-email", phone: "call me", service: "Painting", urgency: "Yesterday", message: "help" });
  assert.equal(result.ok, false);
  assert.deepEqual(Object.keys(result.errors).sort(), ["email", "location", "message", "name", "phone", "service", "urgency"]);
});

test("urgency defaults to routine and long text is capped", () => {
  const result = validateServiceRequest({ ...valid, urgency: "", message: "x".repeat(5000) });
  assert.equal(result.ok, true);
  assert.equal(result.value.urgency, urgencyOptions[0]);
  assert.equal(result.value.message.length, 2000);
});

test("a filled hidden field is flagged as spam", () => {
  const result = validateServiceRequest({ ...valid, website: "http://spam.example" });
  assert.equal(result.ok, true);
  assert.equal(result.spam, true);
});

test("references and email copies are readable", () => {
  assert.equal(formatReference(7), "AJE-0007");
  const result = validateServiceRequest(valid);
  const body = requestEmailBody(result.value, "AJE-0007");
  assert.match(body, /^Reference: AJE-0007\nName: Dana Lee\nEmail: dana@example.com\nPhone:/);
  assert.doesNotMatch(body, /Company:/);
  assert.match(body, /\n\nThree MS\/TP devices/);
});
