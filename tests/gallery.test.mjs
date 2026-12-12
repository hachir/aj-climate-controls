import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

test("dashboard replaces retired panels while keeping service workflows", () => {
  const page = readFileSync("app/page.tsx", "utf8");
  assert.ok(!/Active alarms|Equipment status|#alarms|#equipment|id="(equipment|alarms)"/i.test(page));
  for (const id of ["gallery", "schedule", "work-orders"]) assert.ok(page.includes('id="' + id + '"'));
  assert.ok(page.includes("Work order equipment") && page.includes("Service visit equipment"));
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
