"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Search } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { sponsorsFor } from "@/lib/sponsors";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const routes = ["All", "Deck cadet", "Engine cadet", "DNS", "Marine Engineering", "B.Sc Nautical Science", "Seafarer careers"];

export default function SponsorsPage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const [query, setQuery] = useState("");
  const [route, setRoute] = useState("All");
  const items = useMemo(() => sponsorsFor(query, route), [query, route]);

  if (!mounted) {
    return <div className="mx-auto max-w-5xl animate-pulse"><div className="h-3 w-32 rounded bg-paper/10" /><div className="mt-4 h-12 w-96 rounded-2xl bg-paper/10" /><div className="mt-8 h-72 rounded-[1.5rem] bg-paper/5" /></div>;
  }

  if (profile?.exam !== "imucet") {
    return (
      <div className="mx-auto max-w-3xl">
        <p className="mono-label text-lime">IMU-CET only</p>
        <h1 className="display mt-2 text-4xl sm:text-5xl">Sponsorship desk IMU-CET ke liye hai.</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/50">
          Merchant navy sponsorships doosre exams ka hissa nahi hain. Agar tum IMU-CET prepare kar rahe ho, to exam
          desk kholo aur wahan se sponsorship section directly maaro.
        </p>
        <ButtonLink href="/exams/imucet" className="mt-6">
          Open IMU-CET desk <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">IMU-CET sponsorship desk</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Sponsorship exams, without the noise.</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper/50">
            Official sponsorship and cadet pages for Anglo-Eastern, MSC, Synergy, Fleet Management and more. “Anglo
            MSC” and “Fleet Synergy” are common shorthand, but the real schemes are separate. Links open only
            official sources.
          </p>
        </div>
        <ButtonLink href="/exams/imucet" variant="outline" size="md">
          IMU-CET exam <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>

      <section className="ink-card mt-6 p-4 sm:p-5">
        <label className="relative block">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/30" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value.slice(0, 80))}
            placeholder="Search sponsor, scheme or exam"
            className="h-11 w-full rounded-full border border-line bg-ink pl-10 pr-4 text-sm text-paper outline-none focus:border-lime"
          />
        </label>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {routes.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRoute(item)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11px] transition",
                route === item ? "border-lime bg-lime text-ink" : "border-line text-paper/50 hover:border-paper/35",
              )}
              aria-pressed={route === item}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map((sponsor) => (
          <article key={sponsor.id} className="ink-card flex flex-col p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="mono-label text-lime">{sponsor.shortName}</p>
                <h2 className="display mt-1 text-xl">{sponsor.name}</h2>
              </div>
              <span className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/45">{sponsor.exam}</span>
            </div>
            <p className="mt-3 text-sm font-medium text-paper/80">{sponsor.program}</p>
            <p className="mt-2 flex-1 text-xs leading-relaxed text-paper/45">{sponsor.note}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {sponsor.routes.map((item) => (
                <span key={item} className="rounded-full bg-paper/5 px-2.5 py-1 text-[10px] text-paper/45">
                  {item}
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

      {items.length === 0 ? (
        <div className="ink-card mt-5 p-8 text-center">
          <p className="display text-2xl">Koi sponsor nahi mila.</p>
          <p className="mt-2 text-xs text-paper/45">Naam badlo ya filter hatao. Fake schemes yahan nahi milte.</p>
          <Link href="/app/sponsors" className="mt-4 inline-flex text-xs font-semibold text-lime">
            Reset filters <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </div>
      ) : null}

      <div className="paper-card mt-6 p-5">
        <p className="mono-label text-ink/40">Before you apply</p>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">
          Intake dates, fees, scholarship terms and eligibility change. Always confirm on the official sponsor site.
          Keep your IMU-CET scorecard, Class 10 and 12 marksheets, medical fitness certificate and passport-ready
          documents in one folder.
        </p>
      </div>
    </div>
  );
}
