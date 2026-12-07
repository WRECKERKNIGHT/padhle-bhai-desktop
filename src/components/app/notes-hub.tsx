"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ChevronRight, GraduationCap, NotebookPen, Sparkles } from "lucide-react";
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

const classes: StudyClass[] = [9, 10, 11, 12];

function classFromProfile(value: string | undefined): StudyClass {
  const found = Number.parseInt(value ?? "", 10);
  return classes.includes(found as StudyClass) ? (found as StudyClass) : 12;
}

export function NotesHub() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const notes = useStore((state) => state.notes);
  const [klass, setKlass] = useState<StudyClass>(classFromProfile(profile?.klass));

  useEffect(() => {
    setKlass(classFromProfile(profile?.klass));
  }, [profile?.klass]);

  const exam = profile?.exam ?? "jee-main";
  const sourceId = klass >= 11 ? `exam-${exam}` : "cbse";
  const source = sourceById(sourceId);
  const subjects = useMemo(() => subjectsForSource(sourceId, klass), [klass, sourceId]);
  const [subject, setSubject] = useState(subjects[0] ?? "Physics");
  const activeSubject = subjects.includes(subject) ? subject : subjects[0] ?? "Physics";
  const chapters = useMemo(
    () => chaptersForSource(sourceId, klass, activeSubject),
    [activeSubject, klass, sourceId],
  );

  if (!mounted) {
    return <PageLoader label="Notes desk khul raha hai" />;
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Notes desk</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">
            Chapter chuno. <span className="serif italic text-paper/50">Page khud khulega.</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            Class, subject aur chapter select karo. Poora handwritten-style notebook page milega, editor ka
            jhanjhat nahi.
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
            Quick sheets <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <section className="paper-card mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mono-label text-ink/35">Step 1 - Class</p>
            <p className="mt-1 text-sm text-ink/55">Profile se {classLabel(klass)} set hai. Badalna ho to yahan badlo.</p>
          </div>
          <div className="flex gap-1.5">
            {classes.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setKlass(item);
                  setSubject(item <= 10 ? "Science" : "Physics");
                }}
                className={cn(
                  "h-9 rounded-full border px-3.5 text-xs font-semibold transition",
                  klass === item ? "border-ink bg-ink text-paper" : "border-ink/15 text-ink/55 hover:border-ink/40",
                )}
                aria-pressed={klass === item}
              >
                {classLabel(item)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-5">
          <span className="mono-label flex items-center gap-1.5 text-ink/35">
            <GraduationCap className="h-3.5 w-3.5" /> {source.short}
          </span>
          <span className="text-[10px] text-ink/35">
            {isExamSource(sourceId) ? "Exam syllabus mapped" : "Board syllabus mapped"}
          </span>
        </div>

        <div className="mt-5">
          <p className="mono-label text-ink/35">Step 2 - Subject</p>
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
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="mono-label text-lime">Step 3 - Chapter</p>
            <h2 className="mt-1 text-xl font-semibold">
              {activeSubject} <span className="text-paper/30">/ {source.short}</span>
            </h2>
          </div>
          <span className="text-[11px] text-paper/35">{chapters.length} chapters</span>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {chapters.map((chapter, index) => {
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
                className="group flex items-center gap-3 rounded-2xl border border-line bg-ink-2 p-3 transition hover:border-paper/25 hover:bg-ink-3"
              >
                <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl text-ink", accent)}>
                  <BookOpen className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-paper/75">{chapter.name}</span>
                  <span className="mt-0.5 block text-[10px] text-paper/30">
                    Open full-page notebook
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-paper/20 transition group-hover:text-lime" />
              </Link>
            );
          })}
        </div>
      </section>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-sky/20 bg-sky/5 px-4 py-3 text-xs text-paper/50">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-sky" />
        <p>
          Notebook pages chapter material se bante hain. Saved notes profile ke saath sync hote hain; quick
          sheets purani handwritten library mein hain.
        </p>
      </div>
    </div>
  );
}
