import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { ButtonLink } from "@/components/ui/button";
import { sponsors } from "@/lib/sponsors";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://padhle-bhai-three.vercel.app";

export const metadata: Metadata = {
  title: "Merchant Navy sponsorship desk and official cadet company pages",
  description:
    "Merchant Navy sponsorship and cadet pages for Anglo-Eastern, MSC, Synergy, Fleet Management, Great Eastern, SCI and more. Official sources only.",
  alternates: { canonical: "/sponsors" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "PADHLE MITTAR Merchant Navy sponsor desk",
  url: `${siteUrl}/sponsors`,
  itemListElement: sponsors.map((sponsor, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: sponsor.name,
    url: sponsor.url,
  })),
};

export default function PublicSponsorsPage() {
  return (
    <div className="min-h-dvh">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main id="main" className="container-bhai py-14 sm:py-20">
        <p className="mono-label text-lime">Merchant Navy sponsorship desk</p>
        <h1 className="display mt-3 max-w-3xl text-5xl text-balance sm:text-6xl">
          Sponsorship exams, <span className="serif italic text-paper/50">without the noise.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-paper/50">
          Official sponsorship and cadet pages for Anglo-Eastern, MSC, Synergy, Fleet Management, Great Eastern,
          SCI and more. &ldquo;Anglo MSC&rdquo; and &ldquo;Fleet Synergy&rdquo; are common shorthand, but the real
          schemes are separate. Links open only official sources.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/app/sponsors" size="sm">
            Open filters in the desk <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
          <Link href="/merchant-navy" className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm text-paper/60 transition hover:border-paper/40 hover:text-paper">
            Merchant Navy prep lane
          </Link>
        </div>

        <section aria-labelledby="sponsor-list-heading" className="mt-14">
          <h2 id="sponsor-list-heading" className="display text-2xl sm:text-3xl">
            Official sponsor pages
          </h2>
          <p className="mt-2 text-sm text-paper/45">
            Intake dates, fees, scholarship terms and eligibility change. Always confirm on the official site.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {sponsors.map((sponsor) => (
              <article key={sponsor.id} className="ink-card flex flex-col p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="mono-label text-lime">{sponsor.shortName}</p>
                    <h3 className="display mt-1 text-xl">{sponsor.name}</h3>
                  </div>
                  <span className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/45">
                    {sponsor.exam}
                  </span>
                </div>
                <p className="mt-3 text-sm font-medium text-paper/80">{sponsor.program}</p>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-paper/45">{sponsor.note}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {sponsor.routes.map((route) => (
                    <span key={route} className="rounded-full bg-paper/5 px-2.5 py-1 text-[10px] text-paper/45">
                      {route}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <a
                    href={sponsor.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime hover:underline"
                  >
                    Official page <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  {sponsor.applyUrl ? (
                    <a
                      href={sponsor.applyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-paper/60 hover:text-paper"
                    >
                      Apply link <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                  <span className="text-[10px] uppercase tracking-wider text-paper/25">{sponsor.source}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
