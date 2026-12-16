import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { DaysLeft } from "@/components/countdown";
import { StateBoardExplorer } from "@/components/study/state-board-explorer";
import { examDisclaimer, exams } from "@/lib/content";
import { examSources } from "@/lib/study-library";

export const metadata: Metadata = {
  title: "Exams",
  description:
    "Exam desks for JEE Main, JEE Advanced, NEET, CBSE, CUET, BITSAT, NDA, Merchant Navy, Olympiads and state CETs. Pick your paper.",
  alternates: { canonical: "/exams" },
};

export default function ExamsPage() {
  return (
    <div className="min-h-dvh">
        <header className="border-b border-line">
          <div className="container-bhai flex h-16 items-center justify-between gap-4">
            <Link href="/" className="display text-lg tracking-tight">
              PADHLE <span className="text-lime">MITTAR</span>
            </Link>
            <nav className="hidden items-center gap-6 text-sm text-paper/60 md:flex" aria-label="Main navigation">
              <Link href="/exams" className="transition hover:text-paper">
                Exams
              </Link>
              <Link href="/resources" className="transition hover:text-paper">
                Resources
              </Link>
              <Link href="/intro" className="transition hover:text-paper">
                Intro
              </Link>
            </nav>
            <ButtonLink href="/start" size="sm">
              Start free <ArrowRight className="h-3.5 w-3.5" />
            </ButtonLink>
          </div>
        </header>

      <main id="main" className="container-bhai py-14 sm:py-20">
        <p className="mono-label text-lime">Exam library</p>
        <h1 className="display mt-3 max-w-3xl text-5xl text-balance sm:text-6xl">
          Pick your paper. <span className="serif italic text-paper/50">We'll do the rest.</span>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-paper/50">
          Same desk, different syllabus, different countdown. Choose an exam to see what it actually tests,
          how the daily missions change, and where to start.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/merchant-navy" size="sm">
            Merchant Navy prep lane <ArrowRight className="h-3.5 w-3.5" />
          </ButtonLink>
          <Link href="/exams/imucet" className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm text-paper/60 transition hover:border-paper/40 hover:text-paper">
            IMU-CET paper desk
          </Link>
        </div>

        <StateBoardExplorer />

        <section className="mt-10 rounded-[1.5rem] border border-line bg-ink-2 p-4 sm:p-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mono-label text-lime">Entrance exam shelves</p>
              <h2 className="display mt-1 text-2xl">Notes, formulas, papers and banks per exam.</h2>
            </div>
            <Link href="/app/study" className="text-[11px] font-semibold text-paper/40 transition hover:text-lime">
              Open study shelf <ArrowRight className="inline h-3 w-3" />
            </Link>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {examSources
              .filter((source) => !["cbse-10", "cbse-11", "cbse-12"].includes(source.examSlug ?? ""))
              .map((source) => (
                <Link
                  key={source.id}
                  href={`/app/study?source=${source.id}`}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-ink px-3 py-3 transition hover:border-lime/40 hover:bg-ink-3/50"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-paper/75">{source.name}</span>
                    <span className="mt-0.5 block truncate text-[10px] text-paper/30">{source.paperLine}</span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-paper/25 transition group-hover:text-lime" />
                </Link>
              ))}
          </div>
        </section>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((exam) => (
            <Link
              key={exam.slug}
              href={`/exams/${exam.slug}`}
              className="group ink-card flex flex-col p-5 transition hover:border-lime/50 hover:bg-ink-3/40 sm:p-6"
            >
              <div className="flex items-start justify-between">
                <span className="mono-label text-paper/35">{exam.short}</span>
                <ArrowUpRight className="h-4 w-4 text-paper/25 transition group-hover:text-lime" />
              </div>
              <h2 className="display mt-8 text-2xl">{exam.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-paper/50">{exam.blurb}</p>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {exam.subjects.map((subject) => (
                  <span key={subject} className="rounded-full border border-line px-2 py-0.5 text-[10px] text-paper/40">
                    {subject}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs">
                <span className="text-paper/35">
                  {new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(
                    new Date(exam.date),
                  )}
                </span>
                <DaysLeft date={exam.date} className="font-semibold text-lime" />
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-8 max-w-2xl text-[11px] leading-relaxed text-paper/25">{examDisclaimer}</p>
      </main>
    </div>
  );
}
