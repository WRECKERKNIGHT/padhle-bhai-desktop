"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ExternalLink, Filter } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { exams } from "@/lib/content";
import { chapterSearchResource, resourcesFor, type ResourceKind } from "@/lib/resources";
import { useStore } from "@/lib/store";
import { syllabusSubjects } from "@/lib/syllabus";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const kinds: { id: ResourceKind | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "lecture", label: "Lectures" },
  { id: "notes", label: "Notes" },
  { id: "ebook", label: "eBooks" },
  { id: "book", label: "Books" },
  { id: "pyq", label: "PYQs" },
];

export default function ResourcesPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-5xl animate-pulse rounded-3xl bg-paper/5" />}>
      <ResourcesContent />
    </Suspense>
  );
}

function ResourcesContent() {
  const mounted = useMounted();
  const params = useSearchParams();
  const profile = useStore((state) => state.profile);
  const [exam, setExam] = useState(params.get("exam") ?? profile?.exam ?? "jee-main");
  const [subject, setSubject] = useState(params.get("subject") ?? "All");
  const [chapter, setChapter] = useState(params.get("chapter") ?? "");
  const [kind, setKind] = useState<ResourceKind | "all">("all");

  const subjects = useMemo(() => ["All", ...syllabusSubjects(exam)], [exam]);
  const items = useMemo(() => {
    const list = resourcesFor({ exam, subject: subject === "All" ? undefined : subject, chapter: chapter || undefined });
    const filtered = kind === "all" ? list : list.filter((item) => item.kind === kind);
    const search = chapter && subject !== "All" ? chapterSearchResource(chapter, subject) : null;
    return search ? [search, ...filtered] : filtered;
  }, [chapter, exam, kind, subject]);

  if (!mounted) return <div className="mx-auto h-96 max-w-5xl animate-pulse rounded-3xl bg-paper/5" />;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Chapter resource desk</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Sab kuch ek jagah.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            Lectures, notes, textbooks, PYQ desks and honest search shortcuts. Every external link is labelled with
            its real source. Nothing here is a paid unlock or a guessed PDF.
          </p>
        </div>
        <ButtonLink href="/app/syllabus" variant="outline" size="md">
          Back to syllabus <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>

      <section className="ink-card mt-6 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label flex items-center gap-1.5 text-paper/35">
            <Filter className="h-3.5 w-3.5" /> Filter
          </span>
          <select
            value={exam}
            onChange={(event) => {
              setExam(event.target.value);
              setSubject("All");
              setChapter("");
            }}
            className="h-9 rounded-full border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
            aria-label="Exam"
          >
            {exams.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            className="h-9 rounded-full border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
            aria-label="Subject"
          >
            {subjects.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <input
            value={chapter}
            onChange={(event) => setChapter(event.target.value.slice(0, 60))}
            placeholder="Chapter (optional)"
            className="h-9 min-w-40 flex-1 rounded-full border border-line bg-ink px-4 text-xs text-paper outline-none focus:border-lime"
            aria-label="Chapter"
          />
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
        <div className="paper-card mt-5 p-4 sm:p-5">
          <p className="mono-label text-ink/40">Selected chapter</p>
          <p className="display mt-1 text-2xl">{chapter}</p>
          <p className="mt-1 text-xs text-ink/55">
            {subject === "All" ? "All subjects" : subject} · {exam === "all" ? "All exams" : exams.find((item) => item.slug === exam)?.name ?? exam}
          </p>
        </div>
      ) : null}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="paper-card group flex flex-col p-4 transition-transform hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="mono-label text-ink/40">{item.kind}</span>
                <h2 className="mt-1 text-sm font-semibold text-ink">{item.title}</h2>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-ink/35 transition group-hover:text-ink" />
            </div>
            <p className="mt-3 flex-1 text-xs leading-relaxed text-ink/60">{item.note}</p>
            <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-ink/40">{item.source}</p>
          </a>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="ink-card mt-5 p-8 text-center">
          <p className="display text-2xl">Kuch nahi mila.</p>
          <p className="mt-2 text-xs text-paper/45">Filter hatao ya chapter ka naam badlo. Sources sparse hain, fake links nahi.</p>
          <Link href="/app/resources" className="mt-4 inline-flex text-xs font-semibold text-lime">
            Clear filters <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}
