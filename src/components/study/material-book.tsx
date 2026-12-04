"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpenText,
  Check,
  FileText,
  ListChecks,
  NotebookPen,
  Sigma,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, formatNumber } from "@/lib/utils";
import type { BoardAccent, PaperPattern, StudyBoard, StudyClass } from "@/lib/study-library";
import { formulaSheetLabel, subjectMeta } from "@/lib/study-library";
import type { ChapterMaterial } from "@/lib/study-content";
import type { Difficulty } from "@/lib/types";

export type MaterialKind = "notes" | "formula" | "paper" | "bank";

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

export function MaterialBook({
  board,
  klass,
  subject,
  chapter,
  material,
  pattern,
  active,
  onChange,
}: {
  board: StudyBoard;
  klass: StudyClass;
  subject: string;
  chapter: string;
  material: ChapterMaterial;
  pattern: PaperPattern;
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
  const formulaCount = material.formulas.reduce((sum, group) => sum + group.items.length, 0);
  const tabs: { id: MaterialKind; label: string; icon: typeof NotebookPen; count: string }[] = [
    { id: "notes", label: "Chapter notes", icon: NotebookPen, count: `${material.notes.length} sections` },
    { id: "formula", label: formulaSheetLabel(subject), icon: Sigma, count: `${formulaCount} anchors` },
    { id: "paper", label: "Sample paper", icon: FileText, count: `${material.paper.length} q` },
    { id: "bank", label: "Question bank", icon: ListChecks, count: `${material.bank.length} q` },
  ];
  const filteredBank = level === "all" ? material.bank : material.bank.filter((item) => item.difficulty === level);
  const paperStats = [
    { label: "Time", value: `${pattern.durationMinutes} min` },
    { label: "Theory", value: `${pattern.theoryMarks} marks` },
    ...(isExam ? [] : [{ label: "Internal", value: `${pattern.internalMarks} marks` }]),
    { label: "Rehearsal", value: "20 marks" },
  ];

  function saveNotes() {
    const body = [
      `${chapter} — ${subject}`,
      `${board.name} · ${scope}`,
      "",
      ...material.notes.flatMap((section) => [
        section.title,
        section.body,
        ...(section.bullets ?? []).map((bullet) => `- ${bullet}`),
        section.margin ? `Margin note: ${section.margin}` : "",
        "",
      ]),
      "Formula / recall strip:",
      ...material.formulas.flatMap((group) => group.items.map((item) => `- ${item.expression}${item.note ? ` — ${item.note}` : ""}`)),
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
                <div className="space-y-6">
                  {material.notes.map((section, index) => (
                    <article key={section.title} className="relative">
                      <div className="flex items-start gap-3">
                        <span className="serif mt-0.5 text-2xl leading-none text-ink/25">{String(index + 1).padStart(2, "0")}</span>
                        <div className="min-w-0 flex-1">
                          <h3 className="display text-xl leading-tight sm:text-2xl">{section.title}</h3>
                          <p
                            className={cn(
                              "serif mt-2 text-[17px] leading-8 text-ink/75",
                              index === 0 ? "first-letter:float-left first-letter:mr-2 first-letter:text-5xl first-letter:leading-[0.8]" : "",
                            )}
                          >
                            {section.body}
                          </p>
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
                    {material.formulas.map((group) => (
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
                    ))}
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

            {active === "paper" ? (
              <div className="space-y-5">
                <div className={cn("grid gap-2", isExam ? "sm:grid-cols-3" : "sm:grid-cols-4")}>
                  {paperStats.map((item) => (
                    <div key={item.label} className="rounded-xl border border-ink/15 bg-ink/[0.035] px-3 py-2.5">
                      <p className="mono-label text-ink/35">{item.label}</p>
                      <p className="display mt-1 text-lg">{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-ink/15 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="display text-xl">{isExam ? "Exam blueprint" : "Board blueprint"}</h3>
                    <span className="rounded-full bg-ink px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-lime">
                      Revision map
                    </span>
                  </div>
                  <div className="mt-3 divide-y divide-ink/10">
                    {pattern.sections.map((section) => (
                      <div key={section.name} className="grid grid-cols-[1fr_auto] gap-3 py-2.5">
                        <div>
                          <p className="text-xs font-semibold text-ink/75">{section.name}</p>
                          <p className="mt-0.5 text-[10px] leading-relaxed text-ink/45">{section.line}</p>
                        </div>
                        <p className="text-right text-[10px] text-ink/45">
                          {section.count} q
                          <br />
                          {section.marks} marks
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 border-t border-ink/10 pt-2 text-[9px] leading-relaxed text-ink/35">{pattern.note}</p>
                </div>

                <div>
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <p className="mono-label text-ink/35">Chapter rehearsal</p>
                      <h3 className="display mt-1 text-2xl">20 marks · 45 minutes</h3>
                    </div>
                    <a
                      href={board.official}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink/45 hover:text-ink"
                    >
                      {isExam ? "Official exam source" : "Official board source"} <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>
                  <ol className="mt-3 space-y-3">
                    {material.paper.map((question, index) => (
                      <li key={question.question} className="rounded-xl border border-ink/15 bg-paper/80 p-3.5">
                        <div className="flex items-start gap-3">
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-bold text-paper">
                            {index + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="serif text-[15px] leading-relaxed text-ink/80">{question.question}</p>
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              <span className={cn("rounded-full border px-2 py-0.5 text-[9px] font-semibold", difficultyClass[question.difficulty])}>
                                {difficultyLabel[question.difficulty]}
                              </span>
                              <span className="rounded-full border border-ink/15 px-2 py-0.5 text-[9px] text-ink/45">
                                {question.marks} marks
                              </span>
                              {question.hint ? (
                                <details className="group">
                                  <summary className="cursor-pointer list-none rounded-full border border-ink/15 px-2 py-0.5 text-[9px] font-semibold text-ink/40 transition hover:border-ink/30 hover:text-ink/65">
                                    Marking hint
                                  </summary>
                                  <p className="mt-2 rounded-lg bg-ink/[0.04] px-2.5 py-2 text-[10px] leading-relaxed text-ink/50">
                                    {question.hint}
                                  </p>
                                </details>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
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
