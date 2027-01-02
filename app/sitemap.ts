import type { MetadataRoute } from "next";
import { company } from "@/lib/site-content";
import { toolDirectory } from "@/lib/tool-directory";

// Served at /sitemap.xml: the public pages search engines should find. Tool pages come from
// the tool directory, so a new tool is listed as soon as it is added there. The staff page,
// the API and in-page links such as #field-calculators are left out on purpose.
export default function sitemap(): MetadataRoute.Sitemap {
  const toolPages = toolDirectory.map((tool) => tool.href).filter((href) => href.startsWith("/tools/"));
  return ["/", "/tools", ...toolPages].map((path) => ({ url: new URL(path, company.siteUrl).href }));
}
