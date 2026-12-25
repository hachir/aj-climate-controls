import type { Metadata } from "next";
import { HelpChat } from "@/components/help-chat";
import { company } from "@/lib/site-content";
import "@fontsource-variable/archivo/standard.css";
import "./globals.css";

const themeScript = `
  (function () {
    try {
      var savedTheme = null;
      try { savedTheme = localStorage.getItem("aj-theme"); } catch (error) {}
      var useDark = savedTheme ? savedTheme === "dark" : true;
      document.documentElement.classList.toggle("dark", useDark);
      document.documentElement.style.colorScheme = useDark ? "dark" : "light";
    } catch (error) {}
  })();
`;

export const metadata: Metadata = {
  metadataBase: new URL(company.siteUrl),
  title: "EME Mechanical | Commercial Plumbing, Ductwork & Controls in Utah",
  description:
    "EME Mechanical installs and services commercial plumbing, sheet metal ductwork and building controls, and installs chillers, boilers and rooftop units across the Wasatch Front. Request service online.",
  // Link preview for texts, email and social apps. Each page's own title and description
  // fill og:title and og:description, and the Twitter/X card is filled from these.
  openGraph: {
    type: "website",
    siteName: company.name,
    locale: "en_US",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: `${company.name}: plumbing, ductwork and controls for commercial buildings. Call ${company.phone}.`,
      },
    ],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}<HelpChat /></body>
    </html>
  );
}
