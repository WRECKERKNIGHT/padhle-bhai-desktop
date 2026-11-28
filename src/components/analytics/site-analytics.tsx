"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef } from "react";

type Gtag = (command: string, ...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

const rawGaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const gaId = rawGaId && /^G-[A-Z0-9]+$/.test(rawGaId) ? rawGaId : null;

export function SiteAnalytics() {
  const pathname = usePathname();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!gaId) return;

    const pagePath = `${pathname}${window.location.search}`;
    if (window.gtag) {
      window.gtag("config", gaId, { page_path: pagePath });
      return;
    }

    window.dataLayer = window.dataLayer ?? [];
    window.dataLayer.push(["config", gaId, { page_path: pagePath }]);
  }, [pathname]);

  if (!gaId) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
      <Script
        id="ga4-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}',{send_page_view:true});`,
        }}
      />
    </>
  );
}
