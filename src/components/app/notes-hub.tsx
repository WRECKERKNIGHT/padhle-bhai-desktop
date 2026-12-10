"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight, GraduationCap, NotebookPen, Search, Sparkles } from "lucide-react";
import { PageLoader } from "@/components/ui/page-loader";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import {
  chaptersForSource,
  classLabel,
  isExamSource,
  sourceById,
  subjectsForSource,
  type StudyClass,
} from "@/lib/study-library";
import { cn } from "@/lib/utils";

function classFromProfile(studyClass: string | undefined, exam: string | undefined, klass: string | undefined): StudyClass {
  const candidates = [exam?.startsWith("cbse-") ? exam.replace("cbse-", "") : null, studyClass, klass?.replace(/\D/g, "")];
  for (const value of candidates) {
    const parsed = Number.parseInt(value ?? "", 10);
    if (parsed >= 9 && parsed <= 12) return parsed as StudyClass;
  }
  return 12;
}

export function NotesHub() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const notes = useStore((state) => state.notes);
  const exam = profile?.exam ?? "jee-main";
  const klass = classFromProfile(profile?.studyClass, exam, profile?.klass);
  const sourceId = profile?.studySource ?? (exam.startsWith("cbse-") ? "cbse" : `exam-${exam}`);
  const source = sourceById(sourceId);
  const subjects = useMemo(() => subjectsForSource(sourceId, klass), [klass, sourceId]);
  const [subject, setSubject] = useState(subjects[0] ?? "Physics");
  const [query, setQuery] = useState("");
  const activeSubject = subjects.includes(subject) ? subject : subjects[0] ?? "Physics";
  const chapters = useMemo(
    () => chaptersForSource(sourceId, klass, activeSubject),
    [activeSubject, klass, sourceId],
  );
  const filteredChapters = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return chapters;
    return chapters.filter((chapter) => chapter.name.toLowerCase().includes(needle));
  }, [chapters, query]);

  if (!mounted) {
    return <PageLoader label="Notes desk khul raha hai" />;
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Notes desk</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">
            Seedha page kholo. <span className="serif italic text-paper/50">Formality nahi.</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            Class profile se locked hai. Subject chip dabao, chapter search karo, poora notebook page ek click mein
            kholo. Koi chhota preview ya wizard nahi.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-xs text-paper/55">
            <NotebookPen className="h-3.5 w-3.5 text-lime" />
            {notes.length} saved notes
          </span>
          <Link
            href="/app/notes/handwritten"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-xs font-semibold text-paper/55 transition hover:border-lime hover:text-lime"
          >
            Handwritten library <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <section className="paper-card mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mono-label text-ink/35">Your shelf</p>
            <p className="mt-1 text-sm text-ink/55">
              {source.name} · {isExamSource(sourceId) ? "Exam syllabus mapped" : classLabel(klass)}
            </p>
          </div>
          <Link
            href="/onboarding"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/20 px-3.5 text-xs font-semibold text-ink/55 transition hover:border-ink hover:text-ink"
          >
            Change target
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-5">
          <span className="mono-label flex items-center gap-1.5 text-ink/35">
            <GraduationCap className="h-3.5 w-3.5" /> {source.short}
          </span>
          <span className="text-[10px] text-ink/35">
            Class and exam repeated dropdowns hata diye; profile preset use hota hai.
          </span>
        </div>

        <div className="mt-5">
          <p className="mono-label text-ink/35">Subject</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {subjects.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSubject(item)}
                className={cn(
                  "rounded-full border px-3.5 py-2 text-xs font-medium transition",
                  activeSubject === item
                    ? "border-ink bg-berry text-ink"
                    : "border-ink/15 text-ink/55 hover:border-ink/40",
                )}
                aria-pressed={activeSubject === item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mono-label text-lime">Chapter pages</p>
            <h2 className="mt-1 text-xl font-semibold">
              {activeSubject} <span className="text-paper/30">/ {source.short}</span>
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <label className="relative block sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-paper/25" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Chapter search"
                className="h-10 w-full rounded-full border border-line bg-ink px-9 text-xs text-paper outline-none transition focus:border-lime"
              />
            </label>
            <span className="shrink-0 text-[11px] text-paper/35">{filteredChapters.length} pages</span>
          </div>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {filteredChapters.map((chapter, index) => {
            const accent = ["bg-lime", "bg-sky", "bg-berry", "bg-mint", "bg-butter", "bg-coral"][
              index % 6
            ];
            return (
              <Link
                key={chapter.id}
                href={{
                  pathname: "/app/notes/notebook",
                  query: {
                    source: sourceId,
                    klass,
                    subject: activeSubject,
                    chapter: chapter.name,
                  },
                }}
                className={cn(
                  "group flex items-center gap-3 rounded-2xl border-2 border-ink p-3 text-ink shadow-[3px_3px_0_0_#0B0B0C] transition hover:-translate-y-0.5",
                  accent,
                )}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border-2 border-ink/20 bg-paper text-ink">
                  <BookOpen className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-ink">{chapter.name}</span>
                  <span className="mt-0.5 block text-[10px] font-semibold text-ink/55">
                    Full-page notebook, seedha open
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-ink/40 transition group-hover:text-ink" />
              </Link>
            );
          })}
        </div>

        {filteredChapters.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-line bg-ink-2 p-6 text-center">
            <p className="text-sm text-paper/50">Is subject mein chapter nahi mila.</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-3 rounded-full border border-line px-4 py-2 text-[11px] font-semibold text-paper/50 transition hover:border-lime hover:text-lime"
            >
              Clear search
            </button>
          </div>
        ) : null}
      </section>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-sky/20 bg-sky/5 px-4 py-3 text-xs text-paper/50">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-sky" />
        <p>
          Notebook pages app ke apne chapter material se bante hain. Handwritten library in-house quick sheets
          hai, kisi creator ki copied notes nahi.
        </p>
      </div>
    </div>
  );
}
