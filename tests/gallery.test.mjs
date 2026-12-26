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

test("hero photo slideshow can be paused and played", () => {
  const slider = readFileSync("components/site/hero-slider.tsx", "utf8");
  assert.match(slider, /aria-label=\{playing \? "Pause slideshow" : "Play slideshow"\}/);
  // The toggle comes before the photos, so it is the first stop in tab order.
  assert.ok(slider.indexOf("data-slideshow-toggle") < slider.indexOf("styles.slideTrack"));
  // Photos only rotate when playing and not held by hover or focus; reduced motion starts paused.
  assert.match(slider, /const playing = choice \? choice === "play" : !reducedMotion;/);
  assert.match(slider, /const rotating = playing && !paused;/);
  assert.match(slider, /if \(!rotating\) return;/);
  const css = readFileSync("components/site/site.module.css", "utf8");
  assert.match(css, /\.slideToggle:focus-visible \{[^}]*outline: 2px solid/);
});

test("hero photo dots keep their 24px tap area", () => {
  const css = readFileSync("components/site/site.module.css", "utf8");
  const button = css.match(/\.slideDots button \{[^}]*\}/)?.[0] ?? "";
  assert.match(button, /height: 4px;/);
  // Clipping the button's overflow would cut the taller hit area back to the 4px bar.
  assert.doesNotMatch(button, /overflow:/);
  assert.match(css, /\.slideDots button::before \{[^}]*inset: -10px 0;/);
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
