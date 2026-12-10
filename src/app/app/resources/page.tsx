"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, BookOpen, ExternalLink, FileText, Filter, Layers, RotateCcw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { VividStat, VividStatGrid } from "@/components/ui/vivid";
import { chapterSearchResource, resourcesFor, type ResourceKind } from "@/lib/resources";
import { useStore } from "@/lib/store";
import { chaptersFor, examLabel, syllabusSubjects } from "@/lib/syllabus";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { subjectTone, toneStyles, type Tone } from "@/lib/accents";

const kinds: { id: ResourceKind | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "lecture", label: "Lectures" },
  { id: "notes", label: "Notes" },
  { id: "ebook", label: "eBooks" },
  { id: "book", label: "Books" },
  { id: "pyq", label: "PYQs" },
];

const kindTone: Record<ResourceKind, Tone> = {
  lecture: "sky",
  notes: "mint",
  ebook: "tangerine",
  book: "butter",
  pyq: "berry",
};

export default function ResourcesPage() {
  return (
    <Suspense fallback={<PageLoader label="Resources desk khul raha hai" />}>
      <ResourcesContent />
    </Suspense>
  );
}

function ResourcesContent() {
  const mounted = useMounted();
  const params = useSearchParams();
  const profile = useStore((state) => state.profile);
  const exam = params.get("exam") ?? profile?.exam ?? "jee-main";
  const [subject, setSubject] = useState(params.get("subject") ?? "All");
  const [chapter, setChapter] = useState(params.get("chapter") ?? "");
  const [kind, setKind] = useState<ResourceKind | "all">("all");

  const subjects = useMemo(() => {
    const list = syllabusSubjects(exam);
    return ["All", ...(list.length ? list : ["Physics", "Chemistry", "Mathematics", "Biology", "General"])];
  }, [exam]);
  const chapters = useMemo(
    () => (subject === "All" ? [] : chaptersFor(exam, subject)),
    [exam, subject],
  );
  const totalDesks = useMemo(() => resourcesFor({ exam }).length, [exam]);
  const lectureDesks = useMemo(() => resourcesFor({ exam }).filter((item) => item.kind === "lecture").length, [exam]);
  const items = useMemo(() => {
    const list = resourcesFor({ exam, subject: subject === "All" ? undefined : subject, chapter: chapter || undefined });
    const filtered = kind === "all" ? list : list.filter((item) => item.kind === kind);
    const fallback = filtered.length
      ? filtered
      : resourcesFor({ exam, subject: undefined, chapter: undefined }).filter((item) => kind === "all" || item.kind === kind);
    const search =
      chapter && subject !== "All" && (kind === "all" || kind === "lecture")
        ? chapterSearchResource(chapter, subject)
        : null;
    const base = fallback.length ? fallback : filtered;
    return search ? [search, ...base] : base;
  }, [chapter, exam, kind, subject]);

  function resetFilters() {
    setSubject("All");
    setChapter("");
    setKind("all");
  }

  if (!mounted) return <PageLoader label="Resources desk khul raha hai" />;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Chapter resource desk</p>
          <h1 className="display mt-2 text-4xl text-balance sm:text-5xl">
            Sab kuch <span className="text-lime">ek jagah.</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            Lectures, notes, textbooks, PYQ desks and honest search shortcuts. Every external link is labelled with
            its real source. Nothing here is a paid unlock or a guessed PDF.
          </p>
        </div>
        <ButtonLink href="/app/syllabus" variant="outline" size="md">
          Back to syllabus <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>

      <VividStatGrid className="mt-6">
        <VividStat
          tone="tangerine"
          icon={BookOpen}
          value={totalDesks}
          label="Resource desks"
          hint={examLabel(exam)}
        />
        <VividStat
          tone="sky"
          icon={Layers}
          value={items.length}
          label="Matching right now"
          hint={kind === "all" ? "all types" : kind}
        />
        <VividStat
          tone="berry"
          icon={FileText}
          value={lectureDesks}
          label="Lecture desks"
          hint={`${Math.max(subjects.length - 1, 0)} subjects`}
        />
      </VividStatGrid>

      <section className="ink-card mt-6 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label flex items-center gap-1.5 text-paper/35">
            <Filter className="h-3.5 w-3.5" /> Filter
          </span>
          <span className="inline-flex h-9 items-center rounded-full border border-lime/25 bg-lime/5 px-3 text-xs font-medium text-lime">
            {examLabel(exam)}
          </span>
          <select
            value={subject}
            onChange={(event) => {
              setSubject(event.target.value);
              setChapter("");
            }}
            className="h-9 rounded-full border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
            aria-label="Subject"
          >
            {subjects.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            value={chapter}
            onChange={(event) => setChapter(event.target.value)}
            disabled={subject === "All"}
            className="h-9 min-w-40 flex-1 rounded-full border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime disabled:opacity-40"
            aria-label="Chapter"
          >
            <option value="">All chapters</option>
            {chapters.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
          <Button type="button" variant="ghost" size="sm" onClick={resetFilters} className="h-9">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {kinds.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setKind(item.id)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11px] transition",
                kind === item.id ? "border-lime bg-lime text-ink" : "border-line text-paper/50 hover:border-paper/35",
              )}
              aria-pressed={kind === item.id}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {chapter ? (
        <div className={cn("paper-card relative mt-5 overflow-hidden p-4 sm:p-5", toneStyles[subjectTone(subject)].borderSolid)}>
          <div className={cn("absolute inset-x-0 top-0 h-1.5", toneStyles[subjectTone(subject)].bg)} />
          <div className="relative">
            <p className="mono-label flex items-center gap-1.5 text-ink/40">
              <span className={cn("inline-block h-2 w-2 rounded-full", toneStyles[subjectTone(subject)].bg)} />
              Selected chapter
            </p>
            <p className="display mt-1 text-2xl">{chapter}</p>
            <p className="mt-1 text-xs text-ink/55">
              {subject === "All" ? "All subjects" : subject} / {examLabel(exam)}
            </p>
          </div>
        </div>
      ) : null}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map((item) => {
          const t = toneStyles[kindTone[item.kind]];
          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="paper-card group relative flex flex-col overflow-hidden p-4 transition-transform hover:-translate-y-0.5"
            >
              <div className={cn("absolute inset-x-0 top-0 h-1.5", t.bg)} />
              <div className={cn("pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full opacity-25 blur-2xl", t.bg)} />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <span className={cn("mono-label inline-flex items-center gap-1 rounded-full px-2 py-0.5", t.soft, "text-ink/70")}>{item.kind}</span>
                  <h2 className="mt-1 text-sm font-semibold text-ink">{item.title}</h2>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-ink/35 transition group-hover:text-ink" />
              </div>
              <p className="relative mt-3 flex-1 text-xs leading-relaxed text-ink/60">{item.note}</p>
              <p className="relative mt-4 text-[10px] font-semibold uppercase tracking-wider text-ink/40">{item.source}</p>
            </a>
          );
        })}
      </div>

      {items.length === 0 ? (
        <div className="ink-card mt-5 p-8 text-center">
          <p className="display text-2xl">Kuch nahi mila.</p>
          <p className="mt-2 text-xs text-paper/45">Filter hatao ya chapter badlo. Sources sparse hain, fake links nahi.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex text-xs font-semibold text-lime"
          >
            Clear filters <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
