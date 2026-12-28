"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, GraduationCap, Mic, Search, ShieldCheck } from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavySetupCard,
  MerchantNavyStatusPill,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { merchantNavyCompanies } from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";

const categories = ["All", "External company", "Company academy", "Pre-sea institute", "Entrance authority"];
const statuses = ["All", "Open", "Not announced", "Check official"] as const;

export default function MerchantNavyCompaniesPage() {
  const mounted = useMounted();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState<(typeof statuses)[number]>("All");
  const [route, setRoute] = useState("All");

  const routeOptions = useMemo(
    () => ["All", ...Array.from(new Set(merchantNavyCompanies.flatMap((item) => item.routes)))],
    [],
  );

  const companies = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return merchantNavyCompanies.filter((item) => {
      const matchesQuery =
        !needle ||
        [item.name, item.shortName, item.category, item.note, item.overview ?? "", ...item.routes, ...item.interviewFocus]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      const matchesCategory = category === "All" || item.category === category;
      const matchesStatus = status === "All" || item.formStatus === status;
      const matchesRoute = route === "All" || item.routes.includes(route);
      return matchesQuery && matchesCategory && matchesStatus && matchesRoute;
    });
  }, [query, category, status, route]);

  if (!mounted) return <PageLoader label="Company desks khul rahe hain" />;

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="Company desks"
        title={
          <>
            Sponsors, academies, <span className="serif italic">real links.</span>
          </>
        }
        body="Every company desk in one place: routes, form status, selection steps and interview focus. Open a card for the full prep sheet."
        actions={
          <>
            <ButtonLink href="/app/merchant-navy/colleges" variant="outline" size="md">
              <GraduationCap className="h-4 w-4" /> Colleges
            </ButtonLink>
            <ButtonLink href="/app/merchant-navy/forms" size="md">
              <CalendarDays className="h-4 w-4" /> August forms
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/companies" />

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <MerchantNavySetupCard compact />
        <section className="ink-card p-4 sm:p-5">
          <p className="mono-label text-lime">How to read this list</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <MerchantNavyStatusPill status="Open" />
            <MerchantNavyStatusPill status="Not announced" />
            <MerchantNavyStatusPill status="Check official" />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-paper/45">
            We never claim a form is open unless the official page says it. Use the detail sheet to prepare documents and interview answers.
          </p>
        </section>
      </div>

      <section className="ink-card mt-6 p-4 sm:p-5">
        <label className="relative block">
          <span className="sr-only">Search company, route or interview focus</span>
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/30" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value.slice(0, 100))}
            placeholder="Search company, route or interview focus"
            aria-label="Search company, route or interview focus"
            className="h-12 w-full rounded-full border border-line bg-ink-2 pl-11 pr-4 text-sm text-paper outline-none focus-visible:ring-2 focus-visible:ring-lime focus:border-lime"
          />
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mono-label text-paper/30">Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-xs text-paper outline-none focus-visible:ring-2 focus-visible:ring-lime focus:border-lime"
            >
              {categories.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mono-label text-paper/30">Route</span>
            <select
              value={route}
              onChange={(event) => setRoute(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-xs text-paper outline-none focus-visible:ring-2 focus-visible:ring-lime focus:border-lime"
            >
              {routeOptions.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mono-label text-paper/30">Status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as (typeof statuses)[number])}
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-xs text-paper outline-none focus-visible:ring-2 focus-visible:ring-lime focus:border-lime"
            >
              {statuses.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="mono-label text-lime">Company desks</p>
            <h2 className="display mt-1 text-3xl">{companies.length} routes to check</h2>
          </div>
          <span className="hidden text-xs text-paper/30 sm:block">Full detail sheet opens on every card.</span>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {companies.map((company) => (
            <article key={company.id} className="ink-card flex flex-col p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-paper/5">
                    <Building2 className="h-5 w-5 text-lime" />
                    {company.logoUrl ? (
                      <img src={company.logoUrl} alt="" width={28} height={28} className="absolute inset-0 m-auto h-7 w-7 object-contain" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                    ) : null}
                  </span>
                  <div className="min-w-0">
                    <p className="mono-label text-lime">{company.shortName}</p>
                    <h3 className="display mt-1 text-xl leading-snug">{company.name}</h3>
                  </div>
                </div>
                <MerchantNavyStatusPill status={company.formStatus} />
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-paper/35">
                <ShieldCheck className="h-3.5 w-3.5" /> {company.category}
              </p>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-paper/45">{company.overview ?? company.note}</p>
              {(company.interviewQuestionCount || company.writtenQuestionCount) ? (
                <p className="mono-label mt-3 text-sky/70">
                  {company.interviewQuestionCount ?? 0} interview Qs · {company.writtenQuestionCount ?? 0} written Qs
                </p>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {company.routes.map((item) => (
                  <span key={item} className="rounded-full bg-paper/5 px-2.5 py-1 text-[10px] text-paper/45">{item}</span>
                ))}
              </div>
              <div className="mt-3">
                <p className="mono-label text-paper/30">Selection steps</p>
                <ol className="mt-1.5 space-y-1">
                  {company.selectionProcess.map((item, index) => (
                    <li key={item} className="text-[11px] leading-relaxed text-paper/45">
                      {index + 1}. {item}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Link
                  href={`/app/merchant-navy/companies/${company.id}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-lime/45 bg-lime/10 px-3.5 text-[11px] font-semibold text-lime transition hover:bg-lime/20"
                >
                  Open detail sheet <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/app/merchant-navy/interview/mock?company=${encodeURIComponent(company.shortName)}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-sky/35 px-3.5 text-[11px] font-semibold text-sky transition hover:bg-sky/10"
                >
                  <Mic className="h-3.5 w-3.5" /> Practise
                </Link>
                <Link
                  href={`/app/merchant-navy/interview-prep?company=${encodeURIComponent(company.shortName)}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-butter/35 px-3.5 text-[11px] font-semibold text-butter transition hover:bg-butter/10"
                >
                  Prep bank
                </Link>
              </div>
            </article>
          ))}
        </div>
        {!companies.length ? (
          <div className="ink-card mt-4 p-8 text-center">
            <p className="display text-2xl">No desk matched that filter.</p>
            <p className="mt-2 text-xs text-paper/40">Clear the search or try another route.</p>
          </div>
        ) : null}
      </section>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <MerchantNavyPetGuide
          title="Confused by company names?"
          body="Anglo-Eastern, AEMA, Fleet, FMTI, MSC and Synergy are not one giant scheme. Ask PET to separate them before you apply."
          prompt="Explain the difference between Anglo-Eastern, AEMA, Fleet FMTI, MSC, Synergy and IMU-CET Merchant Navy routes."
          actions={[
            { label: "Which company fits me?", prompt: "Based on my profile, which Merchant Navy company routes should I shortlist?" },
            { label: "Document checklist", prompt: "Make a document checklist for Merchant Navy company applications." },
          ]}
          tone="lime"
        />
        <section className="ink-card flex flex-col justify-between p-5">
          <div>
            <p className="mono-label text-lime">Old sponsorship desk</p>
            <h2 className="display mt-1 text-2xl">Public list still exists.</h2>
            <p className="mt-2 text-xs leading-relaxed text-paper/45">
              The original official link page is still live. This app desk adds filters, detail sheets and interview practice.
            </p>
          </div>
          <ButtonLink href="/sponsors" variant="outline" size="md" className="mt-5 self-start">
            <Building2 className="h-4 w-4" /> Open public list
          </ButtonLink>
        </section>
      </div>
    </div>
  );
}
