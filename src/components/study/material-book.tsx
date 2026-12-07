"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenText,
  Check,
  GitBranch,
  Lightbulb,
  ListChecks,
  Loader2,
  NotebookPen,
  Sigma,
  Sparkles,
  Target,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, formatNumber } from "@/lib/utils";
import type { BoardAccent, PaperPattern, StudyBoard, StudyClass } from "@/lib/study-library";
import { formulaSheetLabel, subjectMeta } from "@/lib/study-library";
import type { ChapterMaterial } from "@/lib/study-content";
import type { ChapterBook } from "@/lib/study-book";
import type { Difficulty } from "@/lib/types";

export type MaterialKind = "notes" | "short" | "formula" | "bank";

const difficultyLabel: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const difficultyClass: Record<Difficulty, string> = {
  easy: "border-ink/15 bg-ink/5 text-ink/55",
  medium: "border-tangerine/30 bg-tangerine/10 text-ink/70",
  hard: "border-ink/30 bg-ink text-paper",
};

const accentClass: Record<BoardAccent, string> = {
  lime: "bg-lime",
  tangerine: "bg-tangerine",
  butter: "bg-butter",
  ocean: "bg-[#86c7d8]",
};

function BookLoading() {
  return (
    <div className="grid min-h-[280px] place-items-center rounded-2xl border border-dashed border-ink/20 bg-ink/[0.02] p-8 text-center">
      <div>
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-ink/35" />
        <p className="mt-3 text-sm font-semibold text-ink/60">Full chapter khul raha hai...</p>
        <p className="mt-1 text-[11px] text-ink/40">Definitions, topics, examples aur mistakes load ho rahe hain.</p>
      </div>
    </div>
  );
}

export function BookNotes({ book }: { book: ChapterBook }) {
  return (
    <div className="space-y-7">
      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-ink/15 bg-ink/[0.03] p-4">
          <p className="mono-label text-ink/35">English definition</p>
          <p className="serif mt-2 text-[18px] leading-8 text-ink/85">{book.definition}</p>
        </div>
        <div className="rounded-2xl border border-tangerine/30 bg-tangerine/10 p-4">
          <p className="mono-label text-ink/40">Hinglish samjho</p>
          <p className="mt-2 text-[14px] leading-7 text-ink/75">{book.hinglish}</p>
        </div>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="mono-label text-ink/35">Topic by topic</p>
            <h3 className="display mt-1 text-2xl leading-tight">Poora chapter, line by line</h3>
          </div>
          <span className="rounded-full border border-ink/15 bg-ink/[0.04] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink/40">
            {book.topics.length} topics
          </span>
        </div>
        <div className="space-y-4">
          {book.topics.map((topic, index) => (
            <article key={`${topic.title}-${index}`} className="rounded-2xl border border-ink/15 bg-paper/80 p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-bold text-paper">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <h4 className="display text-xl leading-tight">{topic.title}</h4>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-ink/10 bg-ink/[0.025] p-3">
                      <p className="mono-label text-ink/35">Concept</p>
                      <p className="mt-1.5 text-[13px] leading-6 text-ink/70">{topic.english}</p>
                    </div>
                    <div className="rounded-xl border border-lime/30 bg-lime/10 p-3">
                      <p className="mono-label text-ink/40">Hinglish</p>
                      <p className="mt-1.5 text-[13px] leading-6 text-ink/70">{topic.hinglish}</p>
                    </div>
                  </div>
                  {topic.example ? (
                    <p className="mt-3 border-l-2 border-tangerine pl-3 text-[12px] leading-relaxed text-ink/60">
                      <span className="font-semibold text-ink/75">Example: </span>
                      {topic.example}
                    </p>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-ink/15 bg-paper/80 p-4">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-ink/45" />
            <p className="mono-label text-ink/35">Key points</p>
          </div>
          <ul className="mt-3 space-y-2">
            {book.keyPoints.map((point) => (
              <li key={point} className="flex gap-2 text-[12px] leading-relaxed text-ink/65">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-red-900/15 bg-red-50/50 p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-800/50" />
            <p className="mono-label text-red-900/45">Common mistakes</p>
          </div>
          <ul className="mt-3 space-y-2">
            {book.mistakes.map((mistake) => (
              <li key={mistake} className="flex gap-2 text-[12px] leading-relaxed text-ink/65">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-800/40" />
                <span>{mistake}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-ink/45" />
          <p className="mono-label text-ink/35">Worked examples</p>
        </div>
        <div className="space-y-3">
          {book.examples.map((example, index) => (
            <article key={`${example.question}-${index}`} className="rounded-2xl border border-ink/15 bg-paper/80 p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-ink/20 text-[10px] font-bold text-ink/55">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="serif text-[15px] leading-7 text-ink/80">{example.question}</p>
                  <ol className="mt-2 space-y-1">
                    {example.steps.map((step, stepIndex) => (
                      <li key={`${step}-${stepIndex}`} className="flex gap-2 text-[12px] leading-relaxed text-ink/60">
                        <span className="font-semibold text-ink/40">{stepIndex + 1}.</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                  <p className="mt-2 rounded-lg bg-lime/15 px-3 py-2 text-[12px] font-semibold leading-relaxed text-ink/75">
                    Answer: {example.answer}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-ink/15 bg-butter/20 p-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-ink/45" />
            <p className="mono-label text-ink/35">Visual cues</p>
          </div>
          <ul className="mt-2 space-y-1.5">
            {book.visualCues.map((cue) => (
              <li key={cue} className="text-[12px] leading-relaxed text-ink/60">
                {cue}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-ink/15 bg-ink/[0.025] p-4">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-ink/45" />
            <p className="mono-label text-ink/35">References</p>
          </div>
          <ul className="mt-2 space-y-1.5">
            {book.references.map((reference) => (
              <li key={reference} className="text-[11px] leading-relaxed text-ink/55">
                {reference}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

const branchTones = ["bg-lime/40", "bg-tangerine/25", "bg-butter/55", "bg-[#86c7d8]/30"];

function BookShortNotes({ book, practiceHref }: { book: ChapterBook; practiceHref: string }) {
  const lines = book.shortNotes.length ? book.shortNotes : book.keyPoints;
  return (
    <div className="relative overflow-hidden rounded-[1.75rem] border-2 border-ink/20 bg-[#fffaf0] p-4 sm:p-5">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-[0.12]" />
      <div className="relative flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label flex items-center gap-2 text-ink/40">
            <GitBranch className="h-3.5 w-3.5" /> Short notes / visual map
          </p>
          <h3 className="display mt-2 text-3xl leading-none sm:text-4xl">Chapter ka 60-second naksha.</h3>
          <p className="mt-2 max-w-xl text-[12px] leading-relaxed text-ink/50">
            Ek core idea, uske branches, formula anchors aur exam traps. Book page nahi, dimaag ka map.
          </p>
        </div>
        <span className="w-fit rounded-full border-2 border-ink/20 bg-lime px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink">
          {lines.length} recall branches
        </span>
      </div>

      <div className="relative mt-5 grid gap-3 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-ink p-5 text-paper">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-lime/20 blur-2xl" />
          <p className="mono-label text-lime">Core idea</p>
          <p className="serif mt-2 text-[26px] leading-[1.08] text-paper">{book.definition}</p>
          <p className="mt-3 border-t border-paper/15 pt-3 text-[13px] leading-6 text-paper/60">{book.hinglish}</p>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-paper/35">
            <GitBranch className="h-3.5 w-3.5 text-lime" />
            Yahan se saare recall points nikle hain.
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {lines.map((line, index) => (
            <article
              key={line}
              className={cn(
                "relative overflow-hidden rounded-2xl border-2 border-ink/15 p-3.5",
                branchTones[index % branchTones.length],
              )}
            >
              <span className="absolute right-2.5 top-2 font-mono text-[10px] font-bold text-ink/25">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="mono-label text-ink/35">Recall point</p>
              <p className="mt-1.5 pr-6 text-[14px] font-semibold leading-snug text-ink/80">{line}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="relative mt-3 grid gap-3 md:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-2xl border-2 border-ink/15 bg-paper p-4">
          <p className="mono-label flex items-center gap-2 text-ink/40">
            <Sigma className="h-3.5 w-3.5" /> Formula anchors
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {book.formulas.slice(0, 4).map((item) => (
              <div key={`${item.expression}-${item.meaning}`} className="rounded-xl border border-ink/15 bg-ink p-3 text-paper">
                <p className="serif text-[18px] leading-snug text-lime">{item.expression}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-paper/50">{item.meaning}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border-2 border-red-900/15 bg-red-50/65 p-4">
          <p className="mono-label flex items-center gap-2 text-red-900/45">
            <AlertTriangle className="h-3.5 w-3.5" /> Exam traps
          </p>
          <ul className="mt-3 space-y-2">
            {book.mistakes.slice(0, 4).map((mistake) => (
              <li key={mistake} className="flex gap-2 text-[12px] leading-relaxed text-ink/65">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-800/50" />
                <span>{mistake}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <a
        href={practiceHref}
        className="relative mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-xs font-semibold text-paper transition hover:bg-ink-2"
      >
        Practice this chapter <ArrowRight className="h-4 w-4" />
      </a>
    </div>
  );
}

function FallbackNotes({ material, chapter }: { material: ChapterMaterial; chapter: string }) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-dashed border-ink/20 bg-ink/[0.02] p-4">
        <p className="text-xs font-semibold text-ink/60">{chapter} ka full book version aa raha hai.</p>
        <p className="mt-1 text-[11px] leading-relaxed text-ink/45">
          Tab tak niche diye gaye core notes se shuru karo. Practice aur formula desk ready hain.
        </p>
      </div>
      {material.notes.map((section, index) => (
        <article key={section.title} className="relative">
          <div className="flex items-start gap-3">
            <span className="serif mt-0.5 text-2xl leading-none text-ink/25">{String(index + 1).padStart(2, "0")}</span>
            <div className="min-w-0 flex-1">
              <h3 className="display text-xl leading-tight sm:text-2xl">{section.title}</h3>
              <p className="serif mt-2 text-[17px] leading-8 text-ink/75">{section.body}</p>
              {section.bullets?.length ? (
                <ul className="mt-3 space-y-1.5">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-2 text-[12px] leading-relaxed text-ink/60">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ink/35" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.margin ? (
                <p className="hand mt-3 rotate-[-0.7deg] border-l-2 border-tangerine/70 bg-tangerine/10 px-3 py-2 text-[13px] leading-snug text-ink/65">
                  {section.margin}
                </p>
              ) : null}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function MaterialBook({
  board,
  klass,
  subject,
  chapter,
  material,
  pattern,
  book,
  bookLoading,
  practiceHref,
  active,
  onChange,
}: {
  board: StudyBoard;
  klass: StudyClass;
  subject: string;
  chapter: string;
  material: ChapterMaterial;
  pattern: PaperPattern;
  book: ChapterBook | null;
  bookLoading: boolean;
  practiceHref: string;
  active: MaterialKind;
  onChange: (kind: MaterialKind) => void;
}) {
  const reduce = useReducedMotion();
  const upsertNote = useStore((state) => state.upsertNote);
  const [saved, setSaved] = useState(false);
  const [level, setLevel] = useState<Difficulty | "all">("all");
  const meta = subjectMeta[subject] ?? subjectMeta.Science;
  const isExam = board.kind === "exam";
  const scope = isExam ? "Exam syllabus" : `Class ${klass}`;
  const formulaCount = book?.formulas.length ?? material.formulas.reduce((sum, group) => sum + group.items.length, 0);
  const tabs: { id: MaterialKind; label: string; icon: typeof NotebookPen; count: string }[] = [
    {
      id: "notes",
      label: "Full chapter",
      icon: NotebookPen,
      count: book ? `${book.topics.length} topics` : bookLoading ? "loading" : `${material.notes.length} sections`,
    },
    {
      id: "short",
      label: "Short notes",
      icon: Lightbulb,
      count: book ? `${book.shortNotes.length || book.keyPoints.length} branches` : "revision",
    },
    { id: "formula", label: formulaSheetLabel(subject), icon: Sigma, count: `${formulaCount} anchors` },
    { id: "bank", label: "Question bank", icon: ListChecks, count: `${material.bank.length} q` },
  ];
  const filteredBank = level === "all" ? material.bank : material.bank.filter((item) => item.difficulty === level);

  function saveNotes() {
    const body = [
      `${chapter} - ${subject}`,
      `${board.name} - ${scope}`,
      "",
      ...(book
        ? [
            "English definition",
            book.definition,
            "",
            "Hinglish explanation",
            book.hinglish,
            "",
            ...book.topics.flatMap((topic, index) => [
              `${index + 1}. ${topic.title}`,
              `English: ${topic.english}`,
              `Hinglish: ${topic.hinglish}`,
              topic.example ? `Example: ${topic.example}` : "",
              "",
            ]),
            "Key points",
            ...book.keyPoints.map((point) => `- ${point}`),
            "",
            "Common mistakes",
            ...book.mistakes.map((item) => `- ${item}`),
            "",
            "Worked examples",
            ...book.examples.flatMap((example, index) => [
              `${index + 1}. ${example.question}`,
              ...example.steps.map((step, stepIndex) => `   ${stepIndex + 1}) ${step}`),
              `   Answer: ${example.answer}`,
              "",
            ]),
            "Short notes",
            ...book.shortNotes.map((line) => `- ${line}`),
            "",
          ]
        : material.notes.flatMap((section) => [
            section.title,
            section.body,
            ...(section.bullets ?? []).map((bullet) => `- ${bullet}`),
            section.margin ? `Margin note: ${section.margin}` : "",
            "",
          ])),
      "Formula / recall strip:",
      ...(book
        ? book.formulas.map((item) => `- ${item.expression}: ${item.meaning}${item.variables.length ? ` (${item.variables.join("; ")})` : ""}`)
        : material.formulas.flatMap((group) => group.items.map((item) => `- ${item.expression}${item.note ? ` - ${item.note}` : ""}`))),
      "",
      `Desk cue: ${material.mnemonic}`,
    ]
      .filter(Boolean)
      .join("\n");
    upsertNote({
      id: `study-${board.id}-${klass}-${subject}-${chapter}`.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-"),
      title: `${chapter} — ${isExam ? "exam" : "board"} desk note`,
      body,
      subject,
      chapter,
      tags: ["study-shelf", board.id, isExam ? "exam-syllabus" : `class-${klass}`],
      updatedAt: new Date().toISOString(),
      kind: "long",
      pinned: false,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="Chapter materials">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = active === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(tab.id)}
              className={cn(
                "group flex min-h-11 items-center gap-2 rounded-t-2xl border border-b-0 px-3.5 py-2.5 text-left transition sm:px-4",
                selected
                  ? "border-ink/20 bg-paper text-ink shadow-[0_-3px_0_0_var(--color-lime)]"
                  : "border-line bg-ink-2 text-paper/50 hover:border-lime/30 hover:text-paper/75",
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", selected ? "text-ink/60" : "text-lime/70")} />
              <span>
                <span className="block text-[11px] font-semibold sm:text-xs">{tab.label}</span>
                <span className={cn("block text-[9px]", selected ? "text-ink/40" : "text-paper/25")}>{tab.count}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="paper-sheet relative overflow-hidden rounded-[1.75rem] border-[1.5px] border-ink/25 px-4 py-5 text-ink shadow-[8px_8px_0_0_rgba(215,255,62,0.16)] sm:px-6 sm:py-7 lg:px-8">
        <div className={cn("absolute inset-x-0 top-0 h-1.5", accentClass[meta.accent])} />
        <div className="pointer-events-none absolute right-5 top-8 hidden rotate-3 border-2 border-ink/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-ink/30 sm:block">
          {board.short} · {scope}
        </div>

        <div className="relative mb-5 border-b border-ink/15 pb-4 pr-24 sm:pr-32">
          <p className="mono-label text-ink/35">{subject} / chapter desk</p>
          <h2 className="serif mt-1 text-3xl leading-none sm:text-4xl">{chapter}</h2>
          <p className="mt-2 max-w-xl text-[11px] leading-relaxed text-ink/45">{material.boardFocus}</p>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {active === "notes" ? (
              <div className="grid gap-7 lg:grid-cols-[1fr_250px]">
                <div className="min-w-0">
                  {bookLoading ? (
                    <BookLoading />
                  ) : book ? (
                    <BookNotes book={book} />
                  ) : (
                    <FallbackNotes material={material} chapter={chapter} />
                  )}
                </div>

                <aside className="space-y-3 lg:sticky lg:top-20 lg:self-start">
                  <div className="rounded-2xl border border-ink/15 bg-ink/[0.035] p-4">
                    <p className="mono-label text-ink/35">Desk cue</p>
                    <p className="hand mt-2 text-2xl leading-tight text-ink/75">{material.mnemonic}</p>
                  </div>
                  <div className="rotate-[0.6deg] rounded-sm border border-ink/20 bg-butter/35 p-4 shadow-[3px_3px_0_0_rgba(11,11,12,0.12)]">
                    <p className="mono-label text-ink/40">Margin note</p>
                    <p className="mt-2 text-[12px] leading-relaxed text-ink/65">
                      The paper does not reward a longer answer. It rewards a visible definition, relation and conclusion.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={saveNotes}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-center gap-2 rounded-full border px-4 text-xs font-semibold transition",
                      saved
                        ? "border-ink bg-ink text-paper"
                        : "border-ink/25 text-ink/65 hover:bg-ink hover:text-paper",
                    )}
                  >
                    {saved ? <Check className="h-4 w-4" /> : <BookOpenText className="h-4 w-4" />}
                    {saved ? "Saved to notes" : "Save this page to notes"}
                  </button>
                </aside>
              </div>
            ) : null}

            {active === "short" ? (
              <div className="space-y-4">
                {bookLoading ? (
                  <BookLoading />
                ) : book ? (
                  <BookShortNotes book={book} practiceHref={practiceHref} />
                ) : (
                  <FallbackNotes material={material} chapter={chapter} />
                )}
              </div>
            ) : null}

            {active === "formula" ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] leading-relaxed text-ink/50">
                    Read each line as a sentence, not as code. Symbols and units are part of the answer.
                  </p>
                  <span className="rounded-full border border-ink/15 bg-ink/[0.04] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-ink/40">
                    {formulaSheetLabel(subject)}
                  </span>
                </div>
                <div className="formula-grid rounded-2xl border border-ink/10 p-3 sm:p-4">
                  <div className="grid gap-3 md:grid-cols-2">
                    {book && book.formulas.length ? (
                      book.formulas.map((item) => (
                        <section
                          key={`${item.expression}-${item.meaning}`}
                          className="rounded-xl border border-ink/15 bg-paper/85 p-4 shadow-[3px_3px_0_0_rgba(11,11,12,0.08)]"
                        >
                          <p className="serif text-[19px] leading-snug text-ink/85">{item.expression}</p>
                          <p className="mt-1 text-[11px] leading-relaxed text-ink/55">{item.meaning}</p>
                          {item.variables.length ? (
                            <ul className="mt-2 space-y-1 border-t border-ink/10 pt-2">
                              {item.variables.map((variable) => (
                                <li key={variable} className="text-[10px] leading-relaxed text-ink/45">
                                  {variable}
                                </li>
                              ))}
                            </ul>
                          ) : null}
                          {item.useWhen ? (
                            <p className="mt-2 rounded-lg bg-lime/15 px-2 py-1 text-[10px] leading-relaxed text-ink/55">
                              Use when: {item.useWhen}
                            </p>
                          ) : null}
                        </section>
                      ))
                    ) : (
                      material.formulas.map((group) => (
                        <section key={group.title} className="rounded-xl border border-ink/15 bg-paper/85 p-4 shadow-[3px_3px_0_0_rgba(11,11,12,0.08)]">
                          <h3 className="mono-label text-ink/40">{group.title}</h3>
                          {group.line ? <p className="mt-1 text-[10px] leading-relaxed text-ink/40">{group.line}</p> : null}
                          <div className="mt-3 space-y-3">
                            {group.items.map((item) => (
                              <div key={item.expression} className="border-l-2 border-lime pl-3">
                                <p className="serif text-[19px] leading-snug text-ink/85">{item.expression}</p>
                                {item.note ? <p className="mt-0.5 text-[10px] leading-relaxed text-ink/40">{item.note}</p> : null}
                              </div>
                            ))}
                          </div>
                        </section>
                      ))
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-[10px] text-ink/50">
                  {Object.entries(pattern.difficulty).map(([key, value]) => (
                    <span key={key} className="rounded-full border border-ink/15 px-2.5 py-1">
                      {difficultyLabel[key as Difficulty]} {value}%
                    </span>
                  ))}
                  <span className="rounded-full border border-ink/15 px-2.5 py-1">
                    {isExam ? "Exam pattern mix" : "Board pattern mix"}
                  </span>
                </div>
              </div>
            ) : null}

            {active === "bank" ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {(["all", "easy", "medium", "hard"] as const).map((value) => {
                      const count = value === "all" ? material.bank.length : material.bank.filter((item) => item.difficulty === value).length;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setLevel(value)}
                          aria-pressed={level === value}
                          className={cn(
                            "min-h-9 rounded-full border px-3 text-[10px] font-semibold transition",
                            level === value
                              ? "border-ink bg-ink text-paper"
                              : "border-ink/15 text-ink/50 hover:border-ink/30 hover:text-ink/75",
                          )}
                        >
                          {value === "all" ? "All" : difficultyLabel[value]} {count}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[10px] text-ink/35">Tap a card to reveal the answer.</span>
                </div>

                <div className="space-y-2.5">
                  {filteredBank.map((item, index) => (
                    <details key={item.question} className="group rounded-xl border border-ink/15 bg-paper/75 open:border-ink/25 open:bg-paper">
                      <summary className="flex cursor-pointer list-none items-start gap-3 p-3.5">
                        <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-ink/20 text-[10px] font-bold text-ink/50">
                          {index + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium leading-relaxed text-ink/80">{item.question}</span>
                          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className={cn("rounded-full border px-2 py-0.5 text-[9px] font-semibold", difficultyClass[item.difficulty])}>
                              {difficultyLabel[item.difficulty]}
                            </span>
                            <span className="text-[9px] text-ink/30 group-open:hidden">Reveal answer</span>
                            <span className="hidden text-[9px] text-ink/30 group-open:inline">Hide answer</span>
                          </span>
                        </span>
                      </summary>
                      <div className="border-t border-ink/10 px-4 pb-4 pt-3">
                        <p className="serif text-[15px] leading-relaxed text-ink/75">{item.answer}</p>
                        <p className="mt-2 border-l-2 border-lime pl-3 text-[11px] leading-relaxed text-ink/45">
                          <span className="font-semibold text-ink/65">Marking lens: </span>
                          {item.why}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            window.dispatchEvent(
                              new CustomEvent("padhle:ask-pet", {
                                detail: { prompt: item.question },
                              }),
                            )
                          }
                          className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-ink/20 px-3 text-[10px] font-semibold text-ink/55 transition hover:bg-ink hover:text-paper"
                        >
                          <Sparkles className="h-3 w-3" /> Ask your bhai
                        </button>
                      </div>
                    </details>
                  ))}
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-ink/10 bg-ink/[0.035] p-3 text-[10px] leading-relaxed text-ink/45">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/35" />
                  <p>
                    Difficulty is about the thinking, not the length. Finish the easy bank first, then mix medium and hard
                    questions. {formatNumber(material.bank.length)} chapter checks are ready.
                  </p>
                </div>
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
