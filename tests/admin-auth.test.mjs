import assert from "node:assert/strict";
import test, { after } from "node:test";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root,
  resolve: { alias: { "@": root } }, server: { middlewareMode: true, hmr: false } });
after(() => vite.close());
const auth = await vite.ssrLoadModule("/lib/admin-auth.ts");

const password = "correct horse battery";

test("only passwords of 12 or more characters count as set up", () => {
  assert.equal(auth.passwordConfigured(undefined), false);
  assert.equal(auth.passwordConfigured("short"), false);
  assert.equal(auth.passwordConfigured(password), true);
});

test("password check accepts only the exact password", async () => {
  assert.equal(await auth.passwordMatches(password, password), true);
  assert.equal(await auth.passwordMatches("correct horse batter", password), false);
  assert.equal(await auth.passwordMatches("", password), false);
});

test("session tokens verify, expire, and stop working when the password changes", async () => {
  const now = Date.UTC(2026, 11, 26);
  const token = await auth.createSessionToken(password, now);
  assert.equal(await auth.verifySessionToken(token, password, now + 1000), true);
  assert.equal(await auth.verifySessionToken(token, "a different password", now + 1000), false);
  const later = now + (auth.SESSION_DAYS * 24 * 60 * 60 * 1000) + 1;
  assert.equal(await auth.verifySessionToken(token, password, later), false);
  const [expires, signature] = token.split(".");
  assert.equal(await auth.verifySessionToken(`${Number(expires) + 99999}.${signature}`, password, now), false);
  assert.equal(await auth.verifySessionToken(`${token}.extra`, password, now), false);
  assert.equal(await auth.verifySessionToken(undefined, password, now), false);
});

test("cookies are read by name and set as secure, HTTP-only and same-site", async () => {
  assert.equal(auth.readCookie("a=1; eme_admin=abc.def; b=2", "eme_admin"), "abc.def");
  assert.equal(auth.readCookie(null, "eme_admin"), undefined);
  const cookie = auth.sessionCookie("t");
  for (const part of ["HttpOnly", "Secure", "SameSite=Strict", "Path=/"]) assert.match(cookie, new RegExp(part));
  assert.match(auth.clearedSessionCookie(), /Max-Age=0/);
});

test("request updates accept known statuses and cap notes", () => {
  assert.deepEqual(auth.parseRequestUpdate({ id: 3, status: "Contacted", notes: "  called back  " }), { id: 3, status: "Contacted", notes: "called back" });
  assert.equal(auth.parseRequestUpdate({ id: 3, status: "Done", notes: "x".repeat(5000) }).notes.length, auth.NOTES_LIMIT);
  assert.ok("error" in auth.parseRequestUpdate({ id: 3, status: "Lost" }));
  assert.ok("error" in auth.parseRequestUpdate({ id: "3", status: "New" }));
  assert.ok("error" in auth.parseRequestUpdate(null));
});

test("the admin page is kept out of search results and the password is never in the code", async () => {
  const page = await readFile(`${root}/app/admin/page.tsx`, "utf8");
  assert.match(page, /index: false/);
  const session = await readFile(`${root}/lib/admin-session.ts`, "utf8");
  assert.match(session, /ADMIN_PASSWORD/);
  assert.doesNotMatch(session, /ADMIN_PASSWORD\s*[:=]\s*["']/);
});
