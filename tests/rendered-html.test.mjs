import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { unstable_dev } from "wrangler";

test("production Worker renders the homepage and HVAC tools", async () => {
  // cloudflare: modules need workerd rather than Node's ESM loader.
  // Production pages do not emit development-only preview metadata.
  const worker = await unstable_dev(fileURLToPath(new URL("../dist/server/index.js", import.meta.url)), {
    config: fileURLToPath(new URL("../dist/server/wrangler.json", import.meta.url)),
    local: true, port: 0, inspectorPort: 0, persist: false, logLevel: "error",
    experimental: { disableExperimentalWarning: true, disableDevRegistry: true, watch: false },
  });
  try {
    for (const [route, expected] of [
      ["/", /Request service/],
      ["/tools", /href="\/tools\/voltage-troubleshooter"/],
      ["/tools/voltage-troubleshooter", /0–10 VDC Output Troubleshooting Tool/],
      ["/tools/signal-converter", /Control Signal Converter/],
      ["/tools/bacnet-mstp", /BACnet MS\/TP Checkout Tool/],
      ["/tools/vfd-checkout", /VFD Checkout Tool/],
      ["/tools/rtu-ahu-checkout", /RTU\/AHU Checkout Tool/],
      ["/tools/fire-alarm-shutdown", /Fire Alarm Shutdown Checkout Tool/],
      ["/tools/boiler-ignition-checkout", /Boiler Ignition Checkout Tool/],
      ["/tools/boiler-flow-checkout", /Boiler Flow Checkout Tool/],
      ["/tools/hydronic-terminal-checkout", /Hydronic Terminal Checkout Tool/],
    ]) {
      const response = await worker.fetch(route, { headers: { accept: "text/html" } });
      assert.equal(response.status, 200, route);
      assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
      const html = await response.text();
      assert.match(html, expected, route);
      assert.match(html, /Chat for Help/, `global help launcher on ${route}`);
      // The logo link's spoken name must contain its visible name and tagline (WCAG 2.5.3).
      const logoLink = html.match(/<a\b[^>]*\baria-label="EME Mechanical, Plumbing, ductwork &amp; controls, home"[^>]*>/)?.[0] ?? "";
      assert.match(logoLink, /\bhref="\/"/, `logo link name on ${route}`);
      assert.doesNotMatch(html, /aria-label="EME Mechanical home"/, `logo link name on ${route}`);
      // Link previews in texts, email and social apps: every page shares the brand
      // image at an absolute URL and previews with its own page title.
      const meta = (attr, key) => html.match(new RegExp(`<meta ${attr}="${key}" content="([^"]*)"`))?.[1];
      assert.equal(meta("property", "og:image"), "https://aj-climate-controls.ha1991ha.workers.dev/og-image.jpg", `share image on ${route}`);
      assert.equal(meta("property", "og:image:width"), "1200", `share image size on ${route}`);
      assert.equal(meta("property", "og:title"), html.match(/<title>([^<]*)<\/title>/)?.[1], `share title on ${route}`);
      assert.equal(meta("property", "og:site_name"), "EME Mechanical", `share site name on ${route}`);
      assert.equal(meta("name", "twitter:card"), "summary_large_image", `share card on ${route}`);
      if (route.startsWith("/tools/")) {
        // Each tool page names itself in the browser tab and search results.
        const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
        assert.match(title, expected, `page title on ${route}`);
        assert.match(title, / \| EME Mechanical$/, `page title on ${route}`);
        assert.doesNotMatch(html, /<meta name="description" content="EME Mechanical installs/, `tool description on ${route}`);
      }
      if (route === "/") {
        const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
        assert.ok(jsonLd, "homepage local business structured data");
        const data = JSON.parse(jsonLd[1]);
        assert.equal(data.name, "EME Mechanical");
        assert.equal(data.address.postalCode, "84401");
        assert.match(html, /aria-label="Pause slideshow"/, "hero slideshow pause control");
      }
    }
    // An old or mistyped link gets a branded page with a way back, and still a 404 status
    // so search engines drop it.
    for (const route of ["/no-such-page", "/tools/no-such-tool"]) {
      const missing = await worker.fetch(route, { headers: { accept: "text/html" } });
      assert.equal(missing.status, 404, `not found status on ${route}`);
      assert.match(missing.headers.get("content-type") ?? "", /^text\/html\b/i, `not found type on ${route}`);
      const html = await missing.text();
      assert.match(html, /<h1[^>]*>Page not found<\/h1>/, `not found heading on ${route}`);
      assert.match(html, /<meta (?=[^>]*\bname="robots")(?=[^>]*\bcontent="noindex)[^>]*>/, `not found is not indexed on ${route}`);
      for (const href of ["/", "/#request", "/tools", "tel:+18017462828"]) {
        assert.match(html, new RegExp(`<main[\\s\\S]*href="${href.replace(/[+/]/g, "\\$&")}"[\\s\\S]*</main>`), `${href} link on ${route}`);
      }
      assert.match(html, /Chat for Help/, `global help launcher on ${route}`);
    }
    const shareImage = await worker.fetch("/og-image.jpg");
    assert.equal(shareImage.status, 200, "share image is served");
    assert.match(shareImage.headers.get("content-type") ?? "", /^image\/jpeg\b/i, "share image type");
  } finally {
    await worker.stop();
  }
});
