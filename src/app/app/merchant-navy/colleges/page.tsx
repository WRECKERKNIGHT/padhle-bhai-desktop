"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CalendarDays, GraduationCap, Search, ShieldCheck } from "lucide-react";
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
  merchantNavyColleges,
  merchantNavyCollegesForBatch,
  merchantNavyYears,
  saveMerchantNavySetup,
  type MerchantNavyBatch,
} from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";

const statuses = ["All", "Open", "Not announced", "Check official"] as const;

export default function MerchantNavyCollegesPage() {
  const mounted = useMounted();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<(typeof statuses)[number]>("All");
  const [batch, setBatch] = useState<MerchantNavyBatch>(
    () => loadMerchantNavySetup()?.batch ?? "August",
  );

  const courses = useMemo(
    () => ["All", ...Array.from(new Set(merchantNavyColleges.flatMap((item) => item.courses)))],
    [],
  );
  const [course, setCourse] = useState("All");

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
      const matchesCourse = course === "All" || item.courses.includes(course);
      return matchesQuery && matchesStatus && matchesCourse;
    });
  }, [batch, query, status, course]);

  if (!mounted) return <PageLoader label="College routes khul rahe hain" />;

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="College routes"
        title={
          <>
            Pick the institute, <span className="serif italic">then the route.</span>
          </>
        }
        body="Compare colleges by course, location, batch and selection steps. Every card opens a detail sheet with documents and official links."
        actions={
          <>
            <ButtonLink href="/app/merchant-navy/companies" variant="outline" size="md">
              <Building2 className="h-4 w-4" /> Companies
            </ButtonLink>
            <ButtonLink href="/app/merchant-navy/forms" size="md">
              <CalendarDays className="h-4 w-4" /> August forms
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/colleges" />

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <MerchantNavySetupCard compact />
        <section className="ink-card p-4 sm:p-5">
          <p className="mono-label text-tangerine">Batch lens</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["August", "February"] as MerchantNavyBatch[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setBatch(item);
                  saveMerchantNavySetup(item, loadMerchantNavySetup()?.year ?? merchantNavyYears[0]);
                }}
                aria-pressed={batch === item}
                className={`min-h-10 rounded-full border px-4 text-xs font-semibold transition focus-visible:ring-2 focus-visible:ring-tangerine focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${
                  batch === item
                    ? "border-tangerine bg-tangerine text-ink"
                    : "border-line text-paper/45 hover:border-tangerine/60 hover:text-paper"
                }`}
              >
                {item} batch
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-paper/45">
            Status labels stay honest. If a notice is not published, we say check official instead of guessing.
          </p>
        </section>
      </div>

      <section className="ink-card mt-6 p-4 sm:p-5">
        <label className="relative block">
          <span className="sr-only">Search institute, city or course</span>
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/30" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value.slice(0, 100))}
            placeholder="Search institute, city or course"
            aria-label="Search institute, city or course"
            className="h-12 w-full rounded-full border border-line bg-ink-2 pl-11 pr-4 text-sm text-paper outline-none focus-visible:ring-2 focus-visible:ring-lime focus:border-lime"
          />
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mono-label text-paper/30">Course</span>
            <select
              value={course}
              onChange={(event) => setCourse(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-xs text-paper outline-none focus-visible:ring-2 focus-visible:ring-lime focus:border-lime"
            >
              {courses.map((item) => (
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
            <p className="mono-label text-tangerine">Institute list</p>
            <h2 className="display mt-1 text-3xl">{colleges.length} routes for {batch}</h2>
          </div>
          <span className="hidden text-xs text-paper/30 sm:block">Select a card for the full admission sheet.</span>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {colleges.map((college) => (
            <article key={college.id} className="ink-card flex flex-col p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-paper/5">
                    <GraduationCap className="h-5 w-5 text-lime" />
                    {college.logoUrl ? (
                      <img src={college.logoUrl} alt="" width={28} height={28} className="absolute inset-0 m-auto h-7 w-7 object-contain" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                    ) : null}
                  </span>
                  <div className="min-w-0">
                    <p className="mono-label flex items-center gap-1.5 text-tangerine">
                      <GraduationCap className="h-3.5 w-3.5" /> {college.location}
                    </p>
                    <h3 className="display mt-1 text-xl leading-snug">{college.name}</h3>
                  </div>
                </div>
                <MerchantNavyStatusPill status={college.formStatus} />
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-paper/35">
                <ShieldCheck className="h-3.5 w-3.5" /> {college.batches.join(" / ")} batch
              </p>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-paper/45">{college.note}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {college.courses.map((item) => (
                  <span key={item} className="rounded-full bg-paper/5 px-2.5 py-1 text-[10px] text-paper/45">{item}</span>
                ))}
              </div>
              <div className="mt-3">
                <p className="mono-label text-paper/30">Selection</p>
                <p className="mt-1 text-[11px] leading-relaxed text-paper/40">{college.selectionProcess.join(" → ")}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/app/merchant-navy/colleges/${college.id}`}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-tangerine/45 bg-tangerine/10 px-3.5 text-[11px] font-semibold text-tangerine transition hover:bg-tangerine/20"
                >
                  Open detail sheet <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {college.url ? (
                  <a
                    href={college.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-lime/40 px-3.5 text-[11px] font-semibold text-lime transition hover:bg-lime/10"
                  >
                    Official page <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
        {!colleges.length ? (
          <div className="ink-card mt-4 p-8 text-center">
            <p className="display text-2xl">No institute matched that filter.</p>
            <p className="mt-2 text-xs text-paper/40">Try another batch, course or status.</p>
          </div>
        ) : null}
      </section>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <MerchantNavyPetGuide
          title="College vs company route?"
          body="Ask PET to separate IMU-CET college admission, sponsored cadet routes and company academies before you spend money."
          prompt="Explain the difference between IMU-CET college admission, Merchant Navy sponsorship and company academy routes."
          actions={[
            { label: "Shortlist colleges", prompt: "Help me shortlist Merchant Navy colleges by course, location and batch." },
            { label: "Fee questions", prompt: "What fee questions should I ask a Merchant Navy college before applying?" },
          ]}
          tone="butter"
        />
        <section className="ink-card flex flex-col justify-between p-5">
          <div>
            <p className="mono-label text-lime">Form season</p>
            <h2 className="display mt-1 text-2xl">Keep fees in one place.</h2>
            <p className="mt-2 text-xs leading-relaxed text-paper/45">
              The August checklist lets you tick forms and enter the exact fee shown on the official page. It saves on this device.
            </p>
          </div>
          <ButtonLink href="/app/merchant-navy/forms" variant="outline" size="md" className="mt-5 self-start">
            <CalendarDays className="h-4 w-4" /> Open checklist
          </ButtonLink>
        </section>
      </div>
    </div>
  );
}
