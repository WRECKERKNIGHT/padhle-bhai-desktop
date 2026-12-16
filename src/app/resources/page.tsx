import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { ButtonLink } from "@/components/ui/button";
import { resources } from "@/lib/resources";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://padhle-bhai-three.vercel.app";

export const metadata: Metadata = {
  title: "Free exam resources: lectures, notes, books and PYQs",
  description:
    "Verified free lectures, notes, textbooks and past-paper desks for JEE, NEET, CBSE, CUET and Merchant Navy. Every link is labelled with its real source.",
  alternates: { canonical: "/resources" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "PADHLE MITTAR verified exam resources",
  url: `${siteUrl}/resources`,
  itemListElement: resources.map((resource, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: resource.title,
    url: resource.url,
  })),
};

export default function PublicResourcesPage() {
  return (
    <div className="min-h-dvh">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main id="main" className="container-bhai py-14 sm:py-20">
        <p className="mono-label text-lime">Verified resource desk</p>
        <h1 className="display mt-3 max-w-3xl text-5xl text-balance sm:text-6xl">
          Free exam resources, <span className="serif italic text-paper/50">without the link maze.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-paper/50">
          Lectures, notes, textbooks and official past-paper desks for JEE, NEET, CBSE, CUET and Merchant Navy. Every
          external link is labelled with its real source. Nothing here is a paid unlock or a guessed PDF.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/app/resources" size="sm">
            Open filters in the desk <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
          <Link href="/exams" className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm text-paper/60 transition hover:border-paper/40 hover:text-paper">
            Browse exams
          </Link>
        </div>

        <section aria-labelledby="resource-list-heading" className="mt-14">
          <h2 id="resource-list-heading" className="display text-2xl sm:text-3xl">
            All verified sources
          </h2>
          <p className="mt-2 text-sm text-paper/45">
            Availability and intake rules change. Confirm details on the official page before you rely on them.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {resources.map((resource) => (
              <a
                key={resource.id}
                href={resource.url}
                target="_blank"
                rel="noreferrer"
                className="ink-card group flex flex-col p-4 transition hover:border-lime/40 hover:bg-ink-3/40 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="mono-label text-lime">{resource.kind}</p>
                    <h3 className="display mt-1 text-xl">{resource.title}</h3>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-paper/25 transition group-hover:text-lime" />
                </div>
                <p className="mt-3 flex-1 text-xs leading-relaxed text-paper/50">{resource.note}</p>
                <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-paper/30">
                  {resource.source}
                </p>
                <p className="mt-2 text-[10px] text-paper/25">{resource.exams.join(" · ")}</p>
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
