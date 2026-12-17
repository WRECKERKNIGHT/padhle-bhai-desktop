import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "katex/dist/katex.min.css";
import { SiteAnalytics } from "@/components/analytics/site-analytics";
import { DeepLinkHandler } from "@/components/auth/deep-link-handler";
import { SessionProvider } from "@/components/auth/session-provider";
import { CloudSyncProvider } from "@/components/auth/cloud-sync-provider";
import { FloatingAddaButton } from "@/components/app/floating-adda-button";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://padhle-bhai-three.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PADHLE MITTAR — Exam prep that actually sticks",
    template: "%s · PADHLE MITTAR",
  },
  description:
    "PADHLE MITTAR is a free exam-prep desk for JEE, NEET, CBSE, CUET and Merchant Navy students. Three small missions a day, a mistake bank that remembers, and a pet coach that judges you lovingly.",
  applicationName: "PADHLE MITTAR",
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  keywords: [
    "JEE Main preparation",
    "NEET UG preparation",
    "CBSE class 12 notes",
    "CUET UG preparation",
    "Merchant Navy preparation",
    "IMU CET preparation",
    "free question bank",
    "exam study plan",
    "mistake bank",
    "study pet",
  ],
  authors: [{ name: "PADHLE MITTAR" }],
  creator: "PADHLE MITTAR",
  publisher: "PADHLE MITTAR",
  manifest: "/manifest.webmanifest",
  formatDetection: { telephone: false },
  appleWebApp: { capable: true, title: "PADHLE MITTAR", statusBarStyle: "black-translucent" },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "PADHLE MITTAR",
    title: "PADHLE MITTAR — Exam prep that actually sticks",
    description:
      "PADHLE MITTAR gives you three small missions a day, a mistake bank that remembers, and a pet that asks where you were. Free for JEE, NEET, CBSE and CUET.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PADHLE MITTAR — Exam prep that actually sticks",
    description:
      "PADHLE MITTAR gives you three small missions a day, a mistake bank that remembers, and a pet that asks where you were.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "education",
};

const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "EducationalOrganization"],
      "@id": `${siteUrl}/#organization`,
      name: "PADHLE MITTAR",
      url: siteUrl,
      description:
        "PADHLE MITTAR is an independent exam-prep desk for JEE, NEET, CBSE and CUET students with daily missions, notes, planners and a study pet.",
      areaServed: "IN",
      knowsLanguage: ["en-IN", "hi-IN"],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "PADHLE MITTAR",
      inLanguage: "en-IN",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
  ],
};

export const viewport: Viewport = {
  themeColor: "#0B0B0C",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&family=DM+Mono:wght@400;500&family=DM+Sans:opsz,wght@9..40,300..700&family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&family=Syne:wght@400..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="grain flex min-h-full flex-col bg-ink text-paper">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-lime focus:px-5 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
        >
          Skip to content
        </a>
        <SessionProvider>
          <DeepLinkHandler />
          <CloudSyncProvider>
            {children}
            <Suspense fallback={null}>
              <FloatingAddaButton />
            </Suspense>
          </CloudSyncProvider>
        </SessionProvider>
        <Suspense fallback={null}>
          <SiteAnalytics />
        </Suspense>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
