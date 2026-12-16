"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, GraduationCap, Mic, Search, ShieldCheck } from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavySetupCard,
  MerchantNavyStatusPill,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import {
  loadMerchantNavySetup,
  merchantNavyCollegesForBatch,
  merchantNavyCompanies,
  type MerchantNavyBatch,
} from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";

const categories = ["All", "External company", "Company academy", "Entrance authority"];
const statuses = ["All", "Open", "Not announced", "Check official"] as const;

export default function MerchantNavyCompaniesPage() {
  const mounted = useMounted();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState<(typeof statuses)[number]>("All");
  const [batch] = useState<MerchantNavyBatch>(
    () => loadMerchantNavySetup()?.batch ?? "August",
  );

  const routeOptions = useMemo(
    () => ["All", ...Array.from(new Set(merchantNavyCompanies.flatMap((item) => item.routes)))],
    [],
  );
  const [route, setRoute] = useState("All");

  const companies = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return merchantNavyCompanies.filter((item) => {
      const matchesQuery =
        !needle ||
        [item.name, item.shortName, item.category, item.note, ...item.routes, ...item.interviewFocus]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      const matchesCategory = category === "All" || item.category === category;
      const matchesStatus = status === "All" || item.formStatus === status;
      const matchesRoute = route === "All" || item.routes.includes(route);
      return matchesQuery && matchesCategory && matchesStatus && matchesRoute;
    });
  }, [query, category, status, route]);

  const colleges = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return merchantNavyCollegesForBatch(batch).filter((item) => {
      const matchesQuery =
        !needle ||
        [item.name, item.shortName, item.location, item.note, ...item.courses]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      const matchesStatus = status === "All" || item.formStatus === status;
      return matchesQuery && matchesStatus;
    });
  }, [batch, query, status]);

  if (!mounted) return <PageLoader label="Official desks khul rahe hain" />;

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="Companies & colleges"
        title={
          <>
            Official links. <span className="serif italic">Zero agent drama.</span>
          </>
        }
        body="Track sponsor desks, company academies and college routes for your batch. Form status changes fast, so every card opens the official source."
        actions={
          <>
            <ButtonLink href="/app/merchant-navy/interview" variant="outline" size="md">
              Company interview
            </ButtonLink>
            <ButtonLink href="/app/merchant-navy" size="md">
              Control room
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/companies" />

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <MerchantNavySetupCard compact />
        <section className="ink-card p-4 sm:p-5">
          <p className="mono-label text-lime">Status legend</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <MerchantNavyStatusPill status="Open" />
            <MerchantNavyStatusPill status="Not announced" />
            <MerchantNavyStatusPill status="Check official" />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-paper/45">
            We do not claim a form is open unless the official page says it. Open the linked page, read the current notice, then decide.
          </p>
        </section>
      </div>

      <section className="ink-card mt-6 p-4 sm:p-5">
        <label className="relative block">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/30" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value.slice(0, 100))}
            placeholder="Search company, college, route or focus area"
            className="h-12 w-full rounded-full border border-line bg-ink-2 pl-11 pr-4 text-sm text-paper outline-none focus:border-lime"
          />
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mono-label text-paper/30">Category</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-xs text-paper outline-none focus:border-lime"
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
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-xs text-paper outline-none focus:border-lime"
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
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-xs text-paper outline-none focus:border-lime"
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
            <h2 className="display mt-1 text-3xl">{companies.length} official routes to check</h2>
          </div>
          <span className="hidden text-xs text-paper/30 sm:block">Interview focus included on every card.</span>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {companies.map((company) => (
            <article key={company.id} className="ink-card flex flex-col p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="mono-label text-lime">{company.shortName}</p>
                  <h3 className="display mt-1 text-xl leading-snug">{company.name}</h3>
                </div>
                <MerchantNavyStatusPill status={company.formStatus} />
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-paper/35">
                <ShieldCheck className="h-3.5 w-3.5" /> {company.category}
              </p>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-paper/45">{company.note}</p>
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
                {company.url ? (
                  <a
                    href={company.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-lime/40 px-3.5 text-[11px] font-semibold text-lime transition hover:bg-lime/10"
                  >
                    Official page <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                ) : null}
                {company.applyUrl ? (
                  <a
                    href={company.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-3.5 text-[11px] font-semibold text-paper/55 transition hover:border-paper/40"
                  >
                    Apply link <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                ) : null}
                <Link
                  href={`/app/merchant-navy/interview?company=${encodeURIComponent(company.shortName)}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-sky/35 px-3.5 text-[11px] font-semibold text-sky transition hover:bg-sky/10"
                >
                  <Mic className="h-3.5 w-3.5" /> Practise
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

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="mono-label text-tangerine">College routes</p>
            <h2 className="display mt-1 text-3xl">{batch} batch institutes</h2>
          </div>
          <span className="hidden text-xs text-paper/30 sm:block">Change your batch in the target card.</span>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {colleges.map((college) => (
            <article key={college.id} className="ink-card p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="mono-label flex items-center gap-1.5 text-tangerine">
                    <GraduationCap className="h-3.5 w-3.5" /> {college.location}
                  </p>
                  <h3 className="display mt-1 text-xl leading-snug">{college.name}</h3>
                </div>
                <MerchantNavyStatusPill status={college.formStatus} />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-paper/45">{college.note}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {college.courses.map((course) => (
                  <span key={course} className="rounded-full bg-paper/5 px-2.5 py-1 text-[10px] text-paper/45">{course}</span>
                ))}
              </div>
              <div className="mt-3">
                <p className="mono-label text-paper/30">Selection</p>
                <p className="mt-1 text-[11px] leading-relaxed text-paper/40">{college.selectionProcess.join(" → ")}</p>
              </div>
              {college.url ? (
                <a
                  href={college.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-lime/40 px-3.5 text-[11px] font-semibold text-lime transition hover:bg-lime/10"
                >
                  Official college page <ArrowRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="mt-4 inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-[11px] text-paper/35">
                  Verify on official source
                </span>
              )}
            </article>
          ))}
        </div>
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
            <p className="mono-label text-lime">Public list</p>
            <h2 className="display mt-1 text-2xl">Old sponsorship desk still exists.</h2>
            <p className="mt-2 text-xs leading-relaxed text-paper/45">
              The public page keeps the original official link list. The app desk adds filters and interview practice.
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
