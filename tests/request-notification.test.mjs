import assert from "node:assert/strict";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root,
  resolve: { alias: { "@": root } }, server: { middlewareMode: true, hmr: false } });
after(() => vite.close());
const { buildNotification, sendNotification, DEFAULT_FROM } = await vite.ssrLoadModule("/lib/request-notification.ts");
const { SUPPORT_EMAIL } = await vite.ssrLoadModule("/lib/support.ts");

const request = {
  name: "Dana Lee",
  company: "",
  email: "dana@example.com",
  phone: "(801) 555 0100",
  location: "Ogden, UT",
  service: "Building controls",
  urgency: "This week",
  message: "Panel <b>dead</b> & alarms\nafter storm.",
};

test("the email goes to EME Mechanical and replies go to the customer", () => {
  const email = buildNotification(request, "AJE-0007");
  assert.deepEqual(email.to, [SUPPORT_EMAIL]);
  assert.equal(email.from, DEFAULT_FROM);
  assert.equal(email.reply_to, "dana@example.com");
  assert.match(email.subject, /AJE-0007/);
  assert.doesNotMatch(email.subject, /[\r\n]/);
  assert.match(email.text, /Ogden, UT/);
});

test("settings override the recipient and sender", () => {
  const email = buildNotification(request, "AJE-0007", { NOTIFY_EMAIL: "office@example.com", EMAIL_FROM: "Site <site@example.com>" });
  assert.deepEqual(email.to, ["office@example.com"]);
  assert.equal(email.from, "Site <site@example.com>");
});

test("customer text is escaped in the HTML email", () => {
  const { html } = buildNotification(request, "AJE-0007");
  assert.match(html, /Panel &lt;b&gt;dead&lt;\/b&gt; &amp; alarms/);
  assert.doesNotMatch(html, /<b>dead/);
  assert.doesNotMatch(html, /Company/);
});

test("without an API key nothing is sent", async () => {
  let called = false;
  const result = await sendNotification(request, "AJE-0007", {}, async () => { called = true; });
  assert.equal(result.sent, false);
  assert.equal(called, false);
});

test("the key is sent to Resend as a bearer token", async () => {
  let seen;
  const result = await sendNotification(request, "AJE-0007", { RESEND_API_KEY: "re_test" }, async (url, init) => {
    seen = { url, init };
    return new Response("{}", { status: 200 });
  });
  assert.deepEqual(result, { sent: true });
  assert.equal(seen.url, "https://api.resend.com/emails");
  assert.equal(seen.init.headers.authorization, "Bearer re_test");
  assert.equal(JSON.parse(seen.init.body).reply_to, "dana@example.com");
});

test("a Resend error or network failure is reported, not thrown", async () => {
  const rejected = await sendNotification(request, "AJE-0007", { RESEND_API_KEY: "re_test" },
    async () => new Response("domain not verified", { status: 403 }));
  assert.equal(rejected.sent, false);
  assert.match(rejected.reason, /403/);
  const offline = await sendNotification(request, "AJE-0007", { RESEND_API_KEY: "re_test" },
    async () => { throw new Error("network down"); });
  assert.deepEqual(offline, { sent: false, reason: "network down" });
});
