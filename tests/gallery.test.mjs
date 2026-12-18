import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

test("customer homepage has its sections and no operations dashboard", () => {
  const page = readFileSync("app/page.tsx", "utf8");
  for (const id of ["services", "about", "equipment", "request", "contact"]) assert.ok(page.includes('id="' + id + '"'), id);
  assert.ok(!/work-orders|Work order|Active alarms|api\/dashboard/i.test(page));
});

test("hero trade rail scrolls from the keyboard on phones", () => {
  const page = readFileSync("app/page.tsx", "utf8");
  const track = page.match(/<div className=\{styles\.railTrack\}[^>]*>/)?.[0] ?? "";
  assert.match(track, /role="region"/);
  assert.match(track, /aria-label="What we work on"/);
  assert.match(track, /tabIndex=\{0\}/);
  const css = readFileSync("components/site/site.module.css", "utf8");
  assert.match(css, /\.rail:has\(> \.railTrack:focus-visible\) \{[^}]*outline: 2px solid/);
});

test("gallery includes each local image once across ten categories", async () => {
  const { categories, autoplayDirection } = await import("../lib/gallery.ts");
  const images = categories.flatMap(c => c.images.map(([name]) => name + ".webp"));
  assert.equal(categories.length, 10);
  assert.equal(images.length, 42);
  assert.equal(new Set(images).size, images.length);
  assert.deepEqual(images.sort(), readdirSync("public/gallery").sort());
  categories.forEach(({ images }, i) => {
    assert.ok(images.length && images.every(([, caption]) => caption.length));
    assert.equal(autoplayDirection(i), i % 2 ? "previous" : "next");
  });
});
