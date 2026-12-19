import assert from "node:assert/strict";
import test, { after } from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("..", import.meta.url));
const vite = await createServer({ appType: "custom", configFile: false, root,
  resolve: { alias: { "@": root } }, server: { middlewareMode: true, hmr: false } });
after(() => vite.close());
const { localBusinessJsonLd, serializeJsonLd } = await vite.ssrLoadModule("/lib/structured-data.ts");
const { company, services } = await vite.ssrLoadModule("/lib/site-content.ts");

test("the office address still reads as one line on the page", () => {
  assert.equal(company.address, "4608 S 3500 W, West Haven, UT 84401");
});

test("local business data uses the company's own contact facts", () => {
  const data = localBusinessJsonLd;
  assert.equal(data["@context"], "https://schema.org");
  assert.deepEqual(data["@type"], ["Plumber", "HVACBusiness"]);
  assert.equal(data.name, "EME Mechanical");
  assert.equal(data.alternateName, "AJ EME");
  assert.equal(data.telephone, "+18017462828");
  assert.equal(data.email, "aj@emeutah.com");
  assert.deepEqual(data.address, {
    "@type": "PostalAddress",
    streetAddress: "4608 S 3500 W",
    addressLocality: "West Haven",
    addressRegion: "UT",
    postalCode: "84401",
    addressCountry: "US",
  });
  assert.equal(data.areaServed.name, "Wasatch Front, Utah");
});

test("services are listed in company priority order with no prices", () => {
  const offers = localBusinessJsonLd.hasOfferCatalog.itemListElement;
  assert.deepEqual(offers.map((offer) => offer.itemOffered.name), services.map((service) => service.title));
  assert.equal(offers[0].itemOffered.name, "Plumbing");
  assert.equal(offers[1].itemOffered.name, "Ductwork");
  for (const offer of offers) assert.equal("price" in offer, false);
});

test("no invented claims such as ratings, hours or founding year", () => {
  for (const key of ["aggregateRating", "review", "openingHours", "foundingDate", "priceRange", "award"]) {
    assert.equal(key in localBusinessJsonLd, false, key);
  }
});

test("serialized JSON cannot close the script tag early", () => {
  const json = serializeJsonLd({ note: "</script><script>alert(1)</script>" });
  assert.doesNotMatch(json, /</);
  assert.deepEqual(JSON.parse(json), { note: "</script><script>alert(1)</script>" });
});
