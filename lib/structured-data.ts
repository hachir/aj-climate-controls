// schema.org LocalBusiness data for search engines, built only from the company facts in
// site-content.ts. Do not add years, ratings, prices, hours or other details not on the site.
import { company, services } from "@/lib/site-content";
import { SUPPORT_EMAIL } from "@/lib/support";

export const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": ["Plumber", "HVACBusiness"],
  name: company.businessName,
  alternateName: company.name,
  description:
    "Commercial plumbing, sheet metal ductwork and building controls, plus installation of chillers, boilers and rooftop units, across the Wasatch Front.",
  telephone: company.phoneHref.replace(/^tel:/, ""),
  email: SUPPORT_EMAIL,
  address: {
    "@type": "PostalAddress",
    streetAddress: company.office.street,
    addressLocality: company.office.city,
    addressRegion: company.office.region,
    postalCode: company.office.postalCode,
    addressCountry: "US",
  },
  areaServed: { "@type": "Place", name: "Wasatch Front, Utah" },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services",
    itemListElement: services.map((service) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: service.title, description: service.summary },
    })),
  },
};

// JSON for an inline <script type="application/ld+json">. Escaping "<" keeps any text
// from closing the script tag early.
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
