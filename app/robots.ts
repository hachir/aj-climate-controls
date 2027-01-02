import type { MetadataRoute } from "next";
import { company } from "@/lib/site-content";

// Served at /robots.txt. Lets search engines crawl the public site and points them to the
// sitemap. /api/ only holds the request form and staff endpoints, so it is not crawled.
// The staff page is left out on purpose so this public file does not advertise it; the page
// already tells search engines not to index it.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: new URL("/sitemap.xml", company.siteUrl).href,
  };
}
