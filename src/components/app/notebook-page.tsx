"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Download, Lightbulb, NotebookPen, TriangleAlert } from "lucide-react";
import { MathText } from "@/components/ui/math-text";
import { handwrittenNotes } from "@/lib/handwritten-notes";
import { useStore } from "@/lib/store";
import { materialForChapter } from "@/lib/study-content";
import {
  chaptersForSource,
  classLabel,
  sourceById,
  type StudyClass,
} from "@/lib/study-library";
import { cn } from "@/lib/utils";

const classes: StudyClass[] = [9, 10, 11, 12];

function parseClass(value: string | null): StudyClass {
  const found = Number.parseInt(value ?? "", 10);
  return classes.includes(found as StudyClass) ? (found as StudyClass) : 12;
}

export function NotebookPage() {
  const params = useSearchParams();
  const upsertNote = useStore((state) => state.upsertNote);
  const [savedFor, setSavedFor] = useState<string | null>(null);

  const sourceId = params.get("source") ?? "exam-jee-main";
  const klass = parseClass(params.get("klass"));
  const source = sourceById(sourceId);
  const requestedSubject = params.get("subject") ?? "Physics";
  const requestedChapter = params.get("chapter") ?? "";

  const chapter = useMemo(() => {
    const chapters = chaptersForSource(sourceId, klass, requestedSubject);
    return chapters.find((item) => item.name === requestedChapter) ?? chapters[0];
  }, [klass, requestedChapter, requestedSubject, sourceId]);

  const subject = chapter?.subject ?? requestedSubject;
  const chapterName = (chapter?.name ?? requestedChapter) || subject;
  const material = useMemo(
    () => materialForChapter(sourceId, klass, subject, chapterName),
    [chapterName, klass, sourceId, subject],
  );
  const handwritten = useMemo(() => {
    const clean = (value: string) => value.toLowerCase().replaceAll(/[^a-z0-9]+/g, " ").trim();
    const wanted = clean(chapterName);
    return handwrittenNotes.find(
      (note) =>
        note.subject === subject &&
        (clean(note.chapter) === wanted ||
          clean(note.chapter).includes(wanted) ||
          wanted.includes(clean(note.chapter))),
    );
  }, [chapterName, subject]);

  const notebookKey = `${sourceId}-${klass}-${subject}-${chapterName}`;
  const saved = savedFor === notebookKey;

  function saveNotebook() {
    const body = [
      material.notes
        .map((section) =>
          [`${section.title}`, section.body, ...(section.bullets ?? []), section.margin ?? ""]
            .filter(Boolean)
            .join("\n"),
        )
        .join("\n\n"),
      "",
      "Formulas:",
      ...material.formulas.flatMap((group) => [
        `${group.title}:`,
        ...group.items.map((item) => item.expression),
      ]),
      "",
      `Mnemonic: ${material.mnemonic}`,
      "",
      ...(handwritten ? [`Handwritten lines:`, ...handwritten.lines, "", `Exam tip: ${handwritten.examTip}`] : []),
    ].join("\n");

    upsertNote({
      id: `notebook-${sourceId}-${klass}-${subject}-${chapterName}`
        .toLowerCase()
        .replaceAll(/[^a-z0-9]+/g, "-"),
      title: chapterName,
      body,
      subject,
      chapter: chapterName,
      tags: ["notebook", source.short.toLowerCase()],
      updatedAt: new Date().toISOString(),
      kind: "long",
      pinned: false,
    });
    setSavedFor(notebookKey);
    window.setTimeout(() => setSavedFor(null), 1800);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/app/notes"
          className="inline-flex items-center gap-1.5 text-[11px] text-paper/40 transition hover:text-lime"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to notes desk
        </Link>
        <button
          type="button"
          onClick={saveNotebook}
          className={cn(
            "inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold transition",
            saved ? "bg-mint text-ink" : "bg-lime text-ink hover:brightness-105",
          )}
        >
          {saved ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
          {saved ? "Saved to notes" : "Save this notebook"}
        </button>
      </div>

      <article className="paper-card relative mt-4 overflow-hidden rounded-[2rem] p-5 sm:p-8">
        <div className="absolute left-0 top-0 h-2 w-full bg-lime" />
        <div className="pointer-events-none absolute -right-16 top-10 h-52 w-52 rounded-full bg-berry/15 blur-3xl" />
        <header className="relative border-b-2 border-ink/15 pb-5">
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-ink/40">
            <span>{source.short}</span>
            <span className="h-1 w-1 rounded-full bg-ink/30" />
            <span>{classLabel(klass)}</span>
            <span className="h-1 w-1 rounded-full bg-ink/30" />
            <span>{subject}</span>
          </div>
          <h1 className="hand mt-3 text-5xl leading-[0.95] text-ink sm:text-6xl">{chapterName}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/55">{material.boardFocus}</p>
        </header>

        {handwritten ? (
          <section className="mt-6 rounded-2xl border border-ink/15 bg-ink/[0.04] p-4">
            <div className="flex items-center gap-2">
              <NotebookPen className="h-4 w-4 text-ink/45" />
              <p className="mono-label text-ink/40">One-page recall</p>
            </div>
            <ul className="mt-3 space-y-2">
              {handwritten.lines.map((line) => (
                <li key={line} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink/40" />
                  <span className="hand text-[20px] leading-tight text-ink/80">{line}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-6 space-y-6">
          {material.notes.map((section, index) => (
            <section key={section.title} className="grid gap-3 sm:grid-cols-[2.5rem_1fr]">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-xs font-bold text-paper">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="text-lg font-semibold leading-snug text-ink">{section.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{section.body}</p>
                {section.bullets?.length ? (
                  <ul className="mt-2 space-y-1.5">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-2 text-sm text-ink/60">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-berry" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {section.margin ? (
                  <p className="mt-2 border-l-2 border-sky pl-3 text-xs italic text-ink/45">{section.margin}</p>
                ) : null}
              </div>
            </section>
          ))}
        </div>

        <section className="formula-grid mt-7 rounded-2xl border border-ink/15 p-4 sm:p-5">
          <p className="mono-label text-ink/40">Formula strip</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {material.formulas.map((group) => (
              <div key={group.title}>
                <p className="text-xs font-semibold text-ink/70">{group.title}</p>
                <div className="mt-1.5 space-y-1.5">
                  {group.items.map((item) => (
                    <MathText key={`${group.title}-${item.expression}`} className="block font-serif text-base text-ink/80">
                      {item.expression}
                    </MathText>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <section className="rounded-2xl border border-butter/60 bg-butter/20 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink/55">
              <Lightbulb className="h-3.5 w-3.5" /> Yaad rakh
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">{material.mnemonic}</p>
          </section>
          <section className="rounded-2xl border border-coral/50 bg-coral/10 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink/55">
              <TriangleAlert className="h-3.5 w-3.5" /> Exam trap
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              {handwritten?.examTip ??
                "Final answer se pehle units, sign aur question ki exact demand check karo. Ek silly slip poora method kha jaati hai."}
            </p>
          </section>
        </div>

        <section className="mt-6 border-t border-ink/10 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="mono-label text-ink/40">Ab practice karo</p>
              <p className="mt-1 text-sm text-ink/60">
                {material.bank.length} chapter-bank questions is page se linked hain.
              </p>
            </div>
            <Link
              href={{
                pathname: "/app/practice",
                query: {
                  subject,
                  chapter: chapterName,
                  source: sourceId,
                  klass,
                },
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-xs font-semibold text-paper transition hover:bg-ink-3"
            >
              Start chapter practice <Download className="h-3.5 w-3.5 rotate-180" />
            </Link>
          </div>
        </section>

        <footer className="mt-6 text-[10px] leading-relaxed text-ink/35">
          Study aid generated from PADHLE MITTAR chapter material. Textbook, board syllabus and official
          answer keys hi final source hain.
        </footer>
      </article>
    </div>
  );
}
