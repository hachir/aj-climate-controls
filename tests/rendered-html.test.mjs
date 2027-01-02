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
    // Search engines find the sitemap from robots.txt. The API is not crawled, and the
    // staff page is not named in this public file.
    const robots = await worker.fetch("/robots.txt");
    assert.equal(robots.status, 200, "robots.txt is served");
    assert.match(robots.headers.get("content-type") ?? "", /^text\/plain\b/i, "robots.txt type");
    const robotsText = await robots.text();
    assert.match(robotsText, /^User-Agent: \*$/m, "robots.txt applies to all crawlers");
    assert.match(robotsText, /^Disallow: \/api\/$/m, "robots.txt keeps crawlers out of the API");
    assert.match(robotsText, /^Sitemap: https:\/\/aj-climate-controls\.ha1991ha\.workers\.dev\/sitemap\.xml$/m, "robots.txt names the sitemap");
    assert.doesNotMatch(robotsText, /admin/i, "robots.txt does not advertise the staff page");
    assert.doesNotMatch(robotsText, /^Disallow: \/$/m, "robots.txt does not block the whole site");

    // The sitemap lists the homepage, the tools page and every tool page, and each one loads.
    const sitemap = await worker.fetch("/sitemap.xml");
    assert.equal(sitemap.status, 200, "sitemap.xml is served");
    assert.match(sitemap.headers.get("content-type") ?? "", /^application\/xml\b/i, "sitemap.xml type");
    const sitemapUrls = [...(await sitemap.text()).matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1]);
    const site = "https://aj-climate-controls.ha1991ha.workers.dev";
    assert.deepEqual(sitemapUrls.slice(0, 2), [`${site}/`, `${site}/tools`], "sitemap starts with the homepage and tools page");
    assert.equal(sitemapUrls.length, 11, "sitemap lists the homepage, tools page and 9 tool pages");
    assert.equal(new Set(sitemapUrls).size, sitemapUrls.length, "sitemap has no duplicates");
    for (const url of sitemapUrls) {
      assert.ok(url.startsWith(`${site}/`), `sitemap URL is absolute: ${url}`);
      assert.doesNotMatch(url, /#|\/admin|\/api\//, `sitemap URL is a public page: ${url}`);
      const page = await worker.fetch(url.slice(site.length), { headers: { accept: "text/html" } });
      assert.equal(page.status, 200, `sitemap page loads: ${url}`);
    }

    const shareImage = await worker.fetch("/og-image.jpg");
    assert.equal(shareImage.status, 200, "share image is served");
    assert.match(shareImage.headers.get("content-type") ?? "", /^image\/jpeg\b/i, "share image type");
  } finally {
    await worker.stop();
  }
});
