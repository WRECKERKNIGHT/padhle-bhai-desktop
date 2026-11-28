"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, FileText, Search, ShieldCheck } from "lucide-react";
import { pyqArchiveDesks, pyqArchivePapers } from "@/lib/pyq-archive";
import { cn } from "@/lib/utils";

const languages = ["All", "English", "Hindi", "Multiple"];

export function PyqArchive() {
  const [exam, setExam] = useState("All");
  const [year, setYear] = useState("All");
  const [language, setLanguage] = useState("All");
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(24);

  const exams = useMemo(() => {
    const bySlug = new Map<string, string>();
    pyqArchivePapers.forEach((entry) => bySlug.set(entry.examSlug, entry.examName));
    return Array.from(bySlug, ([slug, name]) => ({ slug, name }));
  }, []);
  const years = useMemo(
    () =>
      Array.from(
        new Set(
          pyqArchivePapers
            .map((entry) => entry.year)
            .filter((value): value is number => typeof value === "number"),
        ),
      ).sort((a, b) => b - a),
    [],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return pyqArchivePapers.filter((entry) => {
      if (exam !== "All" && entry.examSlug !== exam) return false;
      if (year !== "All" && entry.year !== Number(year)) return false;
      if (language !== "All" && entry.language !== language) return false;
      if (
        needle &&
        !`${entry.examName} ${entry.label} ${entry.paper} ${entry.language} ${entry.source}`
          .toLowerCase()
          .includes(needle)
      ) {
        return false;
      }
      return true;
    });
  }, [exam, language, query, year]);

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        href="/app/pyqs"
        className="inline-flex items-center gap-1.5 text-[11px] text-paper/40 transition hover:text-lime"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to PYQ Lab
      </Link>

      <div className="mt-4">
        <p className="mono-label text-lime">Official paper archive</p>
        <h1 className="display mt-2 text-4xl sm:text-5xl">
          Real papers. <span className="serif italic text-paper/50">Official links.</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper/50">
          Open the actual question paper on the exam body&apos;s website. PADHLE MITTAR does not host or
          reprint these PDFs — we only index the official links so you spend less time hunting and more
          time solving.
        </p>
      </div>

      <section className="mt-6 rounded-[1.5rem] border border-lime/20 bg-lime/5 p-4 sm:p-5">
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
          <p className="text-[11px] leading-relaxed text-paper/45">
            Official source first. If a direct PDF moves, open the archive desk below and use the exam
            body&apos;s own index. Third-party paper sites are intentionally not linked here.
          </p>
        </div>
      </section>

      <section className="mt-6">
        <div className="flex items-center justify-between">
          <p className="mono-label text-paper/35">Archive desks</p>
          <span className="text-[10px] text-paper/25">{pyqArchiveDesks.length} official portals</span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pyqArchiveDesks.map((entry) => (
            <a
              key={entry.id}
              href={entry.url}
              target="_blank"
              rel="noreferrer"
              className="group rounded-2xl border border-line bg-ink-2 p-4 transition hover:border-lime/50"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-paper/80">{entry.examName}</p>
                  <p className="mt-0.5 text-[11px] text-paper/35">{entry.label}</p>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-paper/25 transition group-hover:text-lime" />
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-paper/40">{entry.note}</p>
              <p className="mono-label mt-3 text-paper/20">{entry.source}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-7">
        <div className="flex items-center justify-between">
          <p className="mono-label text-paper/35">Direct paper links</p>
          <span className="text-[10px] text-paper/25">{filtered.length} papers</span>
        </div>

        <div className="mt-3 grid gap-3 rounded-[1.5rem] border border-line bg-ink-2 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mono-label text-paper/30">Exam</span>
            <select
              value={exam}
              onChange={(event) => {
                setExam(event.target.value);
                setYear("All");
                setVisible(24);
              }}
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
            >
              <option value="All" className="bg-ink">All exams</option>
              {exams.map((item) => (
                <option key={item.slug} value={item.slug} className="bg-ink">{item.name}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mono-label text-paper/30">Year</span>
            <select
              value={year}
              onChange={(event) => {
                setYear(event.target.value);
                setVisible(24);
              }}
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
            >
              <option value="All" className="bg-ink">All years</option>
              {years.map((item) => (
                <option key={item} value={item} className="bg-ink">{item}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mono-label text-paper/30">Language</span>
            <select
              value={language}
              onChange={(event) => {
                setLanguage(event.target.value);
                setVisible(24);
              }}
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
            >
              {languages.map((item) => (
                <option key={item} value={item} className="bg-ink">{item}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mono-label text-paper/30">Search</span>
            <span className="relative mt-1.5 block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-paper/25" />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setVisible(24);
                }}
                placeholder="2024, paper 2, set..."
                className="h-10 w-full rounded-xl border border-line bg-ink pl-9 pr-3 text-xs text-paper outline-none transition focus:border-lime"
              />
            </span>
          </label>
        </div>

        <ul className="mt-4 space-y-2">
          {filtered.slice(0, visible).map((entry) => (
            <li key={entry.id}>
              <a
                href={entry.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 rounded-2xl border border-line bg-ink-2 p-3.5 transition hover:border-lime/50"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-ink text-paper/35">
                  <FileText className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-lime/10 px-2 py-0.5 text-[10px] font-semibold text-lime">
                      {entry.examName}
                    </span>
                    <span className="rounded-full border border-line px-2 py-0.5 text-[10px] text-paper/40">
                      {entry.label}
                    </span>
                    <span className="rounded-full border border-line px-2 py-0.5 text-[10px] text-paper/30">
                      {entry.language}
                    </span>
                  </span>
                  <span className="mt-1.5 block truncate text-xs text-paper/55">{entry.paper}</span>
                  <span className="mono-label mt-1 block text-paper/20">{entry.source}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-paper/30 transition group-hover:text-lime">
                  Open PDF <ExternalLink className="h-3.5 w-3.5" />
                </span>
              </a>
            </li>
          ))}
        </ul>

        {filtered.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-line bg-ink-2 p-6 text-center">
            <p className="text-sm text-paper/50">Is filter mein koi official link nahi mila.</p>
            <p className="mt-1 text-[11px] text-paper/30">
              Archive desk kholo ya filter reset karo. Direct link add karna ho to official PDF URL bhejo.
            </p>
            <button
              type="button"
              onClick={() => {
                setExam("All");
                setYear("All");
                setLanguage("All");
                setQuery("");
              }}
              className={cn(
                "mt-4 rounded-full border border-line px-4 py-2 text-[11px] font-semibold text-paper/50",
                "transition hover:border-lime hover:text-lime",
              )}
            >
              Reset filters
            </button>
          </div>
        ) : null}

        {visible < filtered.length ? (
          <button
            type="button"
            onClick={() => setVisible((current) => current + 24)}
            className="mt-4 w-full rounded-2xl border border-line py-3 text-xs font-semibold text-paper/50 transition hover:border-lime hover:text-lime"
          >
            Load 24 more
          </button>
        ) : null}
      </section>
    </div>
  );
}
