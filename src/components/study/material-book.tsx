"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenText,
  Check,
  GitBranch,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Loader2,
  Minus,
  NotebookPen,
  PenLine,
  Plus,
  Ruler,
  Sigma,
  Sparkles,
  StickyNote,
  Trash2,
} from "lucide-react";
import { ChapterVisual } from "@/components/study/chapter-visual";
import { ChapterDiagram } from "@/components/study/chapter-diagram";
import { ChapterHero } from "@/components/study/chapter-hero";
import { TopicVisual } from "@/components/study/topic-visual";
import { MathText } from "@/components/ui/math-text";
import { useStore } from "@/lib/store";
import { cn, formatNumber } from "@/lib/utils";
import type { PaperPattern, StudyBoard, StudyClass } from "@/lib/study-library";
import { formulaSheetLabel, visualForChapter } from "@/lib/study-library";
import type { ChapterMaterial } from "@/lib/study-content";
import type { BookFormula, ChapterBook } from "@/lib/study-book";
import type { Difficulty } from "@/lib/types";
import { subjectTone, toneAt, toneStyles, type ToneStyle } from "@/lib/accents";
import { topicEmoji } from "@/lib/topic-emoji";

export type MaterialKind = "notes" | "short" | "formula" | "bank";

const difficultyLabel: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const difficultyClass: Record<Difficulty, string> = {
  easy: "border-mint/40 bg-mint/20 text-ink/70",
  medium: "border-tangerine/40 bg-tangerine/20 text-ink/75",
  hard: "border-ink/30 bg-ink text-paper",
};

function BookLoading() {
  return (
    <div className="grid min-h-[280px] place-items-center rounded-2xl border-2 border-dashed border-ink/20 bg-paper/40 p-8 text-center">
      <div>
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-ink/35" />
        <p className="mt-3 text-sm font-semibold text-ink/60">Full chapter khul raha hai...</p>
        <p className="mt-1 text-[11px] text-ink/40">Definitions, topics, examples aur mistakes load ho rahe hain.</p>
      </div>
    </div>
  );
}

function Chip({ tone, children }: { tone: keyof typeof toneStyles; children: ReactNode }) {
  const t = toneStyles[tone];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-1 text-[10px] font-bold text-ink/70", t.border, t.soft)}>
      {children}
    </span>
  );
}

function splitSentences(text: string): string[] {
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((line) => line.trim())
    .filter(Boolean);
  return parts.length ? parts : [text];
}
function FoundationBox({ formula, t }: { formula: BookFormula; t: ToneStyle }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-ink/20 bg-butter/[0.12] p-3">
      <p className="mono-label flex items-center gap-1.5 text-ink/50">
        <GraduationCap className="h-3.5 w-3.5" /> Foundation · Class 11 base
      </p>
      <p className={cn("serif mt-1 text-[17px] leading-snug text-ink/85", t.text)}>
        <MathText>{formula.expression}</MathText>
      </p>
      <p className="mt-1 text-[11px] leading-relaxed text-cocoa">
        {formula.useWhen ? `${formula.useWhen} — ` : ""}
        {formula.meaning}
      </p>
    </div>
  );
}

function ChapterMapFigure({ book, visual, st }: { book: ChapterBook; visual: ReturnType<typeof visualForChapter>; st: ToneStyle }) {
  return (
    <figure className="notebook-page relative overflow-hidden rounded-[1.5rem] border-2 border-ink/15 p-4 sm:p-5">
      <div className="pointer-events-none absolute inset-0 notebook-lines opacity-40" />
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <p className="mono-label flex items-center gap-1.5 text-ink/50">
          🧭 Fig 1.1 · Chapter map
        </p>
        <span className="rounded-full border-2 border-ink/20 bg-paper/70 px-2 py-0.5 text-[9px] font-semibold text-ink/50">
          in-house diagram
        </span>
      </div>
      <div className="relative mt-4 grid items-center gap-3 lg:grid-cols-[1fr_auto_1.1fr]">
        <div className={cn("relative overflow-hidden rounded-2xl border-2 border-ink p-4 text-ink", st.bg, st.solidShadow)}>
          <ChapterVisual visual={visual} size={52} className="relative text-ink/70" />
          <p className="serif relative mt-2 text-[15px] font-medium leading-snug text-ink/85"><MathText>{book.definition}</MathText></p>
        </div>
        <div className="flex items-center justify-center text-ink/35">
          <ArrowRight className="h-5 w-5 rotate-90 lg:rotate-0" />
        </div>
        <div className="grid gap-2">
          {book.topics.slice(0, 4).map((topic, index) => {
            const t = toneStyles[toneAt(index)];
            return (
              <div key={topic.title} className="flex items-center gap-2 rounded-xl border-2 border-ink/15 bg-paper/75 p-2.5">
                <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-ink/20 text-[10px] font-black text-ink", t.bg)}>
                  {index + 1}
                </span>
                <span className="flex-1 text-[12px] font-semibold leading-tight text-ink/75">
                  <span className="mr-1">{topicEmoji(topic.title, index)}</span>
                  <MathText>{topic.title}</MathText>
                </span>
              </div>
            );
          })}
          {book.topics.length > 4 ? (
            <p className="text-[10px] font-semibold text-ink/40">+{book.topics.length - 4} more sections below 👇</p>
          ) : null}
        </div>
      </div>
      <figcaption className="relative mt-3 flex items-center gap-1.5 text-[10px] leading-relaxed text-ink/50">
        <Ruler className="h-3 w-3" /> Poore chapter ka naksha. Har topic neeche detail mein khula hua hai.
      </figcaption>
    </figure>
  );
}

type Annotation = { id: string; text: string; createdAt: string };

function annotationKey(subject: string, chapter: string) {
  return `padhle:annotations:${subject}-${chapter}`.toLowerCase().replaceAll(/[^a-z0-9:-]+/g, "-");
}

export function BookNotes({ book, subject, chapter, wide = false }: { book: ChapterBook; subject: string; chapter: string; wide?: boolean }) {
  const tone = subjectTone(subject);
  const st = toneStyles[tone];
  const visual = visualForChapter(chapter);
  const definitionLines = splitSentences(book.definition);
  return (
    <div className="space-y-6">
      <ChapterHero book={book} subject={subject} chapter={chapter} visual={visual} st={st} />
      <section className="notebook-page notebook-margin relative overflow-hidden rounded-[1.5rem] border-2 border-ink/20">
        <div className={cn("h-2 w-full", st.bg)} />
        <div className="pointer-events-none absolute inset-0 notebook-lines opacity-30" aria-hidden />
        <div className="relative flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink/10 px-4 py-2.5 sm:px-5">
          <p className="mono-label flex items-center gap-1.5 text-ink/50">
            📖 Padhle Mittar · textbook edition
          </p>
          <span className={cn("rounded-full border-2 border-ink/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-ink", st.bg)}>
            {subject}
          </span>
        </div>
        <div className="relative grid gap-5 p-4 sm:p-6 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="relative">
            <p className="mono-label text-ink/40">Chapter</p>
            <h2 className="serif mt-1 text-4xl leading-[0.95] sm:text-5xl">
              <span className="marker-under">{chapter}</span>
            </h2>
            <span className={cn("mt-3 block h-2 w-24 rounded-full border border-ink/10", st.bg)} />
            <div className="mt-5 flex items-center gap-2">
              <span className={cn("grid h-9 w-9 place-items-center rounded-xl border-2 border-ink text-lg", st.bg, st.solidShadow)}>
                {topicEmoji(chapter, 0)}
              </span>
              <div>
                <p className="mono-label text-ink/45">Definition · one-line base</p>
                <p className="text-[11px] font-semibold text-cocoa">Is chapter ka core matlab</p>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {definitionLines.map((line, index) => (
                <p key={line} className={cn("serif text-[16px] leading-8 text-cocoa", index === 0 && "dropcap")}>
                  <MathText>{line}</MathText>
                </p>
              ))}
            </div>
            <div className={cn("relative mt-5 overflow-hidden rounded-2xl border-2 border-ink p-4 text-ink", st.bg, st.solidShadow)}>
              <p className="mono-label flex items-center gap-1.5 text-ink/60">
                🗣️ Hinglish mein samjho
              </p>
              <p className="hand mt-2 text-[22px] leading-snug text-ink/85"><MathText>{book.hinglish}</MathText></p>
              <span className="pointer-events-none absolute -bottom-6 -right-2 text-6xl opacity-15">{topicEmoji(chapter, 3)}</span>
            </div>
          </div>
          <aside className="relative space-y-3">
            <div className="rounded-2xl border-2 border-ink/15 bg-paper/75 p-4">
              <p className="mono-label flex items-center gap-1.5 text-ink/50">
                🎯 Learning outcomes
              </p>
              <ol className="mt-2.5 space-y-2">
                {book.topics.map((topic, index) => {
                  const t = toneStyles[toneAt(index)];
                  return (
                    <li key={topic.title} className="flex items-center gap-2 text-[12px] leading-snug text-cocoa">
                      <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-ink/15 text-[11px]", t.soft)}>
                        {topicEmoji(topic.title, index)}
                      </span>
                      <span>{topic.title}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div className={cn("relative overflow-hidden rounded-2xl border-2 border-ink p-4 text-ink", st.bg, st.solidShadow)}>
              <p className="mono-label text-ink/60">🔎 Chapter figure</p>
              <div className="mt-3 flex items-center gap-3">
                <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border-2 border-ink/20 bg-paper/55">
                  <ChapterVisual visual={visual} size={54} className="text-ink/70" />
                </span>
                <p className="text-[11px] font-medium leading-relaxed text-ink/70">
                  {book.visualCues[0] ?? "Visual map aur diagrams neeche milenge."}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <ChapterMapFigure book={book} visual={visual} st={st} />

      <ChapterDiagram subject={subject} chapter={chapter} />

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="mono-label text-ink/40">🧩 Topic by topic</p>
            <h3 className="display mt-1 text-2xl leading-tight sm:text-3xl">Chapter, section by section</h3>
          </div>
          <Chip tone={tone}>
            <span className={cn("h-1.5 w-1.5 rounded-full", st.bg)} /> {book.topics.length} sections
          </Chip>
        </div>
        <div className="space-y-4">
          {book.topics.map((topic, index) => {
            const topicTone = toneAt(index);
            const t = toneStyles[topicTone];
            const example = topic.example;
            const formula = book.formulas.length ? book.formulas[index % book.formulas.length] : null;
            const cue = book.visualCues.length ? book.visualCues[index % book.visualCues.length] : "";
            const concept = splitSentences(topic.english);
            const emoji = topicEmoji(topic.title, index);
            return (
              <article
                key={`${topic.title}-${index}`}
                id={`topic-${index + 1}`}
                className="notebook-lines relative scroll-mt-24 overflow-hidden rounded-[1.5rem] border-2 border-ink/20 bg-paper p-4 shadow-[0_16px_40px_-32px_rgba(11,11,12,0.7)] sm:p-5"
              >
                <span className={cn("absolute inset-y-0 left-0 w-2", t.bg)} />
                <div className="relative sm:pl-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-ink text-lg", t.bg, t.solidShadow)}>
                        {emoji}
                      </span>
                      <div>
                        <p className="mono-label text-ink/45">Section 1.{index + 1}</p>
                        <p className="text-[10px] font-semibold text-ink/50">Key idea + example</p>
                      </div>
                    </div>
                    <span className="rounded-full border-2 border-ink/15 bg-paper/70 px-2.5 py-0.5 text-[9px] font-bold text-ink/45">
                      Topic {index + 1} / {book.topics.length}
                    </span>
                  </div>
                  <h4
                    className="hand mt-3 text-3xl leading-tight text-ink underline decoration-4 underline-offset-4"
                    style={{ textDecorationColor: `var(--color-${topicTone})` }}
                  >
                    <MathText>{topic.title}</MathText>
                  </h4>
                  <div className="mt-3">
                    <TopicVisual
                      subject={subject}
                      chapter={chapter}
                      index={index}
                      title={topic.title}
                      summary={topic.english}
                      example={topic.example}
                      compact={!wide}
                    />
                  </div>
                  <div className="mt-3 space-y-1.5">
                    {concept.map((line, lineIndex) => (
                      <p key={line} className={cn("serif text-[15px] leading-7 text-cocoa", lineIndex === 0 && "dropcap")}>
                        {lineIndex === 0 ? (
                          <span className="marker-under">
                            <MathText>{line}</MathText>
                          </span>
                        ) : (
                          <MathText>{line}</MathText>
                        )}
                      </p>
                    ))}
                  </div>

                  <div className="clear-both mt-3 grid gap-2.5 sm:grid-cols-2">
                    <div className={cn("rounded-xl border-2 border-ink/20 p-3", t.soft)}>
                      <p className="mono-label flex items-center gap-1.5 text-ink/55">
                        🧠 Hinglish samjho
                      </p>
                      <p className="hand mt-1.5 text-[19px] leading-snug text-ink/80"><MathText>{topic.hinglish}</MathText></p>
                    </div>
                    {example ? (
                      <div className="rounded-xl border-2 border-ink/15 bg-paper/80 p-3">
                        <p className="mono-label flex items-center gap-1.5 text-ink/50">
                          ✍️ Example 1.{index + 1}
                        </p>
                        <p className="serif mt-1.5 text-[13px] leading-relaxed text-ink/75"><MathText>{example}</MathText></p>
                      </div>
                    ) : formula ? (
                      <FoundationBox formula={formula} t={t} />
                    ) : null}
                  </div>

                  {example && formula ? (
                    <div className="mt-2.5">
                      <FoundationBox formula={formula} t={t} />
                    </div>
                  ) : null}

                  {cue ? (
                    <div className={cn("mt-3 flex items-start gap-3 rounded-xl border-2 border-ink/15 p-3", t.solidSoft)}>
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border-2 border-ink/20 bg-paper/50">
                        <ChapterVisual visual={visual} size={44} className="text-ink/65" />
                      </span>
                      <div>
                        <p className="mono-label flex items-center gap-1.5 text-ink/55">
                          📌 Visual cue 1.{index + 1}
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-ink/65"><MathText>{cue}</MathText></p>
                        <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/35">
                          in-house diagram · notebook page
                        </p>
                      </div>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="flex items-center gap-3 pt-2">
        <span className="h-px flex-1 bg-ink/15" />
        <p className="mono-label text-ink/40">📚 Chapter appendix</p>
        <span className="h-px flex-1 bg-ink/15" />
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-mint p-4 text-ink shadow-[5px_5px_0_0_#0B0B0C] sm:p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl border-2 border-ink/25 bg-paper/45 text-lg">
              ✅
            </span>
            <div>
              <p className="mono-label text-ink/55">Key points</p>
              <p className="text-[11px] font-semibold text-ink/60">Yaad rakhne wali baatein</p>
            </div>
          </div>
          <ul className="mt-3 space-y-2">
            {book.keyPoints.map((point, index) => {
              const t = toneStyles[toneAt(index)];
              return (
                <li key={point} className="flex gap-2.5 rounded-xl border-2 border-ink/10 bg-paper/60 p-2.5 text-[12px] leading-relaxed text-ink/80">
                  <span className={cn("mt-1 h-2.5 w-2.5 shrink-0 rounded-full border border-ink/20", t.bg)} />
                  <span><MathText>{point}</MathText></span>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-coral p-4 text-ink shadow-[5px_5px_0_0_#0B0B0C] sm:p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl border-2 border-ink/25 bg-paper/45 text-lg">
              ⚠️
            </span>
            <div>
              <p className="mono-label text-ink/60">Common mistakes</p>
              <p className="text-[11px] font-semibold text-ink/60">Yahan marks katte hain</p>
            </div>
          </div>
          <ul className="mt-3 space-y-2">
            {book.mistakes.map((mistake) => (
              <li key={mistake} className="flex gap-2.5 rounded-xl border-2 border-ink/10 bg-paper/60 p-2.5 text-[12px] leading-relaxed text-ink/80">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full border border-ink/20 bg-ink/70" />
                <span><MathText>{mistake}</MathText></span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <span className={cn("grid h-9 w-9 place-items-center rounded-xl border-2 border-ink text-lg", st.bg, st.solidShadow)}>
            ✍️
          </span>
          <div>
            <p className="mono-label text-ink/40">Worked examples</p>
            <h3 className="display text-xl leading-tight">Board par solve karke dekho</h3>
          </div>
        </div>
        <div className="space-y-3">
          {book.examples.map((example, index) => {
            const t = toneStyles[toneAt(index + 2)];
            return (
              <article key={`${example.question}-${index}`} className="notebook-lines relative overflow-hidden rounded-[1.5rem] border-2 border-ink/20 bg-paper/80 p-4 sm:p-5">
                <div className="relative flex items-start gap-3">
                  <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink text-[11px] font-black text-ink", t.bg, t.solidShadow)}>
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="serif text-[16px] leading-7 text-ink/85"><MathText>{example.question}</MathText></p>
                    <ol className="mt-3 space-y-1.5">
                      {example.steps.map((step, stepIndex) => (
                        <li key={`${step}-${stepIndex}`} className="flex gap-2.5 text-[12px] leading-relaxed text-ink/70">
                          <span className={cn("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border border-ink/15 text-[10px] font-bold text-ink", t.soft)}>
                            {stepIndex + 1}
                          </span>
                          <span><MathText>{step}</MathText></span>
                        </li>
                      ))}
                    </ol>
                    <p className={cn("mt-3 rounded-xl border-2 border-ink/20 px-3 py-2 text-[12px] font-bold leading-relaxed text-ink/85", t.soft)}>
                      ✅ Answer: <span className="marker-under-mint"><MathText>{example.answer}</MathText></span>
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-butter p-4 text-ink shadow-[5px_5px_0_0_#0B0B0C] sm:p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl border-2 border-ink/25 bg-paper/45 text-lg">
              👀
            </span>
            <div>
              <p className="mono-label text-ink/55">Visual cues</p>
              <p className="text-[11px] font-semibold text-ink/60">Diagram se yaad karo</p>
            </div>
          </div>
          <div className="relative mt-3 flex items-start gap-3">
            <div className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl border-2 border-ink/20 bg-paper/55">
              <ChapterVisual visual={visual} size={72} className="text-ink/70" />
            </div>
            <ul className="space-y-1.5">
              {book.visualCues.map((cue) => (
                <li key={cue} className="text-[12px] font-medium leading-relaxed text-ink/70">
                  • <MathText>{cue}</MathText>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="rounded-[1.5rem] border-2 border-ink/20 bg-ink/[0.04] p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl border-2 border-ink/20 bg-paper text-lg">
              📎
            </span>
            <div>
              <p className="mono-label text-ink/50">References</p>
              <p className="text-[11px] font-semibold text-ink/50">Aage padhna ho to</p>
            </div>
          </div>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {book.references.map((reference) => (
              <li key={reference} className="rounded-full border-2 border-ink/15 bg-paper/70 px-2.5 py-1 text-[10px] leading-relaxed text-ink/60">
                <MathText>{reference}</MathText>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

function BookShortNotes({ book, practiceHref, subject }: { book: ChapterBook; practiceHref: string; subject: string }) {
  const lines = book.shortNotes.length ? book.shortNotes : book.keyPoints;
  const mainTone = subjectTone(subject);
  const main = toneStyles[mainTone];
  return (
    <div className="relative overflow-hidden rounded-[1.75rem] border-2 border-ink/20 bg-paper p-4 sm:p-5">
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
        <span className={cn("w-fit rounded-full border-2 border-ink/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink", main.bg)}>
          {lines.length} recall branches
        </span>
      </div>

      <div className="relative mt-5 grid gap-3 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-ink p-5 text-paper">
          <div className={cn("pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-30 blur-2xl", main.bg)} />
          <p className={cn("mono-label", main.text)}>Core idea</p>
          <p className="serif mt-2 text-[26px] leading-[1.08] text-paper"><MathText>{book.definition}</MathText></p>
          <p className="mt-3 border-t border-paper/15 pt-3 text-[13px] leading-6 text-paper/60"><MathText>{book.hinglish}</MathText></p>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-paper/35">
            <GitBranch className={cn("h-3.5 w-3.5", main.text)} />
            Yahan se saare recall points nikle hain.
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {lines.map((line, index) => {
            const t = toneStyles[toneAt(index)];
            return (
              <article
                key={line}
                className={cn("relative overflow-hidden rounded-2xl border-2 p-3.5", t.border, t.soft)}
              >
                <span className={cn("absolute left-0 top-0 h-full w-1", t.bg)} />
                <span className="absolute right-2.5 top-2 font-mono text-[10px] font-bold text-ink/25">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="mono-label text-ink/40">Recall point</p>
                <p className="mt-1.5 pr-6 text-[14px] font-semibold leading-snug text-ink/80"><MathText>{line}</MathText></p>
              </article>
            );
          })}
        </div>
      </div>

      <div className="relative mt-3 grid gap-3 md:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-2xl border-2 border-ink/15 bg-paper p-4">
          <p className="mono-label flex items-center gap-2 text-ink/40">
            <Sigma className="h-3.5 w-3.5" /> Formula anchors
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {book.formulas.slice(0, 4).map((item, index) => {
              const t = toneStyles[toneAt(index)];
              return (
                <div key={`${item.expression}-${item.meaning}`} className={cn("rounded-xl border-2 bg-ink p-3 text-paper", t.border)}>
                  <p className={cn("serif text-[18px] leading-snug", t.text)}><MathText>{item.expression}</MathText></p>
                  <p className="mt-1 text-[11px] leading-relaxed text-paper/50"><MathText>{item.meaning}</MathText></p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border-2 border-coral/30 bg-coral/15 p-4">
          <p className="mono-label flex items-center gap-2 text-ink/45">
            <AlertTriangle className="h-3.5 w-3.5" /> Exam traps
          </p>
          <ul className="mt-3 space-y-2">
            {book.mistakes.slice(0, 4).map((mistake) => (
              <li key={mistake} className="flex gap-2 text-[12px] leading-relaxed text-ink/65">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral/60" />
                <span><MathText>{mistake}</MathText></span>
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
      <div className="rounded-2xl border-2 border-dashed border-ink/20 bg-ink/[0.02] p-4">
        <p className="text-xs font-semibold text-ink/60">{chapter} ka full book version aa raha hai.</p>
        <p className="mt-1 text-[11px] leading-relaxed text-ink/45">
          Tab tak niche diye gaye core notes se shuru karo. Practice aur formula desk ready hain.
        </p>
      </div>
      {material.notes.map((section, index) => {
        const t = toneStyles[toneAt(index)];
        return (
          <article key={section.title} className="relative overflow-hidden rounded-2xl border-2 border-ink/10 bg-paper/60 p-4">
            <span className={cn("absolute inset-y-0 left-0 w-1.5", t.bg)} />
            <div className="flex items-start gap-3">
              <span className={cn("serif mt-0.5 text-2xl leading-none text-ink/25", t.text)}>{String(index + 1).padStart(2, "0")}</span>
              <div className="min-w-0 flex-1">
                <h3 className="display text-xl leading-tight sm:text-2xl"><MathText>{section.title}</MathText></h3>
                <p className="serif mt-2 text-[17px] leading-8 text-ink/75"><MathText>{section.body}</MathText></p>
                {section.bullets?.length ? (
                  <ul className="mt-3 space-y-1.5">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-2 text-[12px] leading-relaxed text-ink/60">
                        <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", t.bg)} />
                        <span><MathText>{bullet}</MathText></span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {section.margin ? (
                  <p className="hand mt-3 rotate-[-0.7deg] border-l-2 border-tangerine/70 bg-tangerine/15 px-3 py-2 text-[13px] leading-snug text-ink/65">
                    <MathText>{section.margin}</MathText>
                  </p>
                ) : null}
              </div>
            </div>
          </article>
        );
      })}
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
  const [zoom, setZoom] = useState(100);
  const storeKey = annotationKey(subject, chapter);
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    if (window.innerWidth < 640) return;
    const timer = window.setTimeout(() => {
      const raw = Number(window.localStorage.getItem("padhle:reader-zoom"));
      if (Number.isFinite(raw) && raw >= 70 && raw <= 150) setZoom(raw);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(storeKey);
        const parsed = raw ? JSON.parse(raw) : [];
        setAnnotations(
          Array.isArray(parsed)
            ? parsed.filter((item): item is Annotation => Boolean(item && typeof item.text === "string" && typeof item.id === "string"))
            : [],
        );
      } catch {
        setAnnotations([]);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [storeKey]);

  function persistAnnotations(next: Annotation[]) {
    setAnnotations(next);
    try {
      window.localStorage.setItem(storeKey, JSON.stringify(next));
    } catch {}
  }

  function addAnnotation() {
    const text = draft.trim();
    if (!text) return;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    persistAnnotations([{ id, text, createdAt: new Date().toISOString() }, ...annotations]);
    setDraft("");
  }

  function removeAnnotation(id: string) {
    persistAnnotations(annotations.filter((item) => item.id !== id));
  }

  function changeZoom(next: number) {
    const clamped = Math.min(150, Math.max(70, Math.round(next / 10) * 10));
    setZoom(clamped);
    try {
      window.localStorage.setItem("padhle:reader-zoom", String(clamped));
    } catch {}
  }
  const tone = subjectTone(subject);
  const st = toneStyles[tone];
  const visual = visualForChapter(chapter);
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
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Chapter materials">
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
                  "group relative flex min-h-11 items-center gap-2 overflow-hidden rounded-t-2xl border border-b-0 px-3.5 py-2.5 text-left transition sm:px-4",
                  selected
                    ? "border-ink/20 bg-paper text-ink"
                    : "border-line bg-ink-2 text-paper/50 hover:border-lime/30 hover:text-paper/75",
                )}
              >
                {selected ? <span className={cn("absolute inset-x-2 top-0 h-1 rounded-full", st.bg)} /> : null}
                <Icon className={cn("h-4 w-4 shrink-0", selected ? "text-ink/70" : st.text)} />
                <span>
                  <span className="block text-[11px] font-semibold sm:text-xs">{tab.label}</span>
                  <span className={cn("block text-[9px]", selected ? "text-ink/40" : "text-paper/25")}>{tab.count}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1 rounded-full border border-ink/15 bg-ink-2 p-1 text-paper/70" role="group" aria-label="Reader zoom">
          <button
            type="button"
            onClick={() => changeZoom(zoom - 10)}
            disabled={zoom <= 70}
            aria-label="Zoom out"
            className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-paper/10 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => changeZoom(100)}
            aria-label="Reset zoom to 100 percent"
            className="min-w-11 rounded-full px-1.5 text-[10px] font-bold tabular-nums"
          >
            {zoom}%
          </button>
          <button
            type="button"
            onClick={() => changeZoom(zoom + 10)}
            disabled={zoom >= 150}
            aria-label="Zoom in"
            className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-paper/10 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div
        className="paper-sheet relative overflow-hidden rounded-[1.75rem] border-[1.5px] border-ink/25 px-4 py-5 text-ink shadow-[10px_10px_0_0_rgba(11,11,12,0.28)] sm:px-6 sm:py-7 lg:px-8"
        style={{ zoom: `${zoom}%` }}
      >
        <div className={cn("pointer-events-none absolute inset-x-0 top-0 z-20 h-2", st.bg)} />
        <div className="notebook-lines pointer-events-none absolute inset-0 z-0 opacity-70" aria-hidden />

        <div className={cn("relative z-10 mb-5 overflow-hidden rounded-2xl border-2 border-ink/10 p-4 sm:p-5", st.soft)}>
          <div className="pointer-events-none absolute inset-0 dot-grid opacity-[0.1]" />
          <ChapterVisual visual={visual} size={150} className="pointer-events-none absolute -right-6 -top-6 text-ink/10 sm:opacity-100" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-ink", st.bg)}>
                {subject} / chapter desk
              </span>
              <span className="rounded-full border border-ink/20 bg-paper/50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-ink/55">
                {board.short} · {scope}
              </span>
            </div>
            <h2 className="serif mt-2.5 text-3xl leading-none sm:text-4xl">{chapter}</h2>
            <p className="mt-2 max-w-xl text-[11px] leading-relaxed text-ink/50">{material.boardFocus}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {book ? <Chip tone={tone}>{book.topics.length} topics</Chip> : null}
              {book ? <Chip tone={toneAt(1)}>{book.examples.length} examples</Chip> : null}
              <Chip tone={toneAt(2)}>{formulaCount} formula anchors</Chip>
              <Chip tone={toneAt(3)}>{material.bank.length} bank questions</Chip>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            className="relative z-10"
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
                    <BookNotes book={book} subject={subject} chapter={chapter} />
                  ) : (
                    <FallbackNotes material={material} chapter={chapter} />
                  )}
                </div>

                <aside className="space-y-3 lg:sticky lg:top-20 lg:self-start">
                  <div className={cn("relative overflow-hidden rounded-2xl border-2 p-4", st.border, st.fainter)}>
                    <div className={cn("pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full opacity-30 blur-2xl", st.bg)} />
                    <p className="mono-label text-ink/40">Desk cue</p>
                    <p className="hand mt-2 text-2xl leading-tight text-ink/80">{material.mnemonic}</p>
                  </div>
                  <div className="rotate-[0.6deg] rounded-sm border-2 border-ink/20 bg-butter/40 p-4 shadow-[4px_4px_0_0_rgba(11,11,12,0.16)]">
                    <p className="mono-label text-ink/45">Margin note</p>
                    <p className="mt-2 text-[12px] leading-relaxed text-ink/65">
                      The paper does not reward a longer answer. It rewards a visible definition, relation and conclusion.
                    </p>
                  </div>
                  <div className="rounded-2xl border-2 border-lime/45 bg-lime/[0.14] p-4">
                    <p className="mono-label flex items-center gap-1.5 text-ink/50">
                      <StickyNote className="h-3.5 w-3.5" /> Your annotations
                    </p>
                    <textarea
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      rows={3}
                      placeholder="Apna note likho: doubt, trick, ya jo yaad rakhna hai."
                      className="mt-2 w-full resize-y rounded-xl border-2 border-ink/15 bg-paper/75 p-2.5 text-[12px] leading-relaxed text-ink/75 outline-none placeholder:text-ink/35 focus-visible:border-ink/40 focus-visible:ring-2 focus-visible:ring-ink/15"
                    />
                    <button
                      type="button"
                      onClick={addAnnotation}
                      disabled={!draft.trim()}
                      className="mt-2 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-full border-2 border-ink/25 px-3 text-[11px] font-semibold text-ink/65 transition hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink/65"
                    >
                      <PenLine className="h-3.5 w-3.5" /> Pin annotation
                    </button>
                    {annotations.length ? (
                      <ul className="mt-3 space-y-2">
                        {annotations.map((annotation) => (
                          <li key={annotation.id} className="group rounded-xl border border-ink/10 bg-paper/70 p-2.5">
                            <p className="text-[12px] leading-relaxed text-ink/70">{annotation.text}</p>
                            <div className="mt-1.5 flex items-center justify-between gap-2">
                              <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-ink/30">
                                {new Date(annotation.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeAnnotation(annotation.id)}
                                aria-label={`Delete annotation: ${annotation.text.slice(0, 40)}`}
                                className="rounded-full p-1 text-ink/30 transition hover:bg-coral/20 hover:text-ink/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/25"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-[10px] leading-relaxed text-ink/40">
                        Annotations sirf is device par save hoti hain. Chapter badalne par bhi yahin milengi.
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={saveNotes}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-center gap-2 rounded-full border-2 px-4 text-xs font-semibold transition",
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
                  <BookShortNotes book={book} practiceHref={practiceHref} subject={subject} />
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
                  <Chip tone={tone}>{formulaSheetLabel(subject)}</Chip>
                </div>
                <div className="formula-grid rounded-2xl border border-ink/10 p-3 sm:p-4">
                  <div className="grid gap-3 md:grid-cols-2">
                    {book && book.formulas.length ? (
                      book.formulas.map((item, index) => {
                        const t = toneStyles[toneAt(index)];
                        return (
                          <section
                            key={`${item.expression}-${item.meaning}`}
                            className={cn("relative overflow-hidden rounded-xl border-2 bg-ink p-4 text-paper", t.border)}
                          >
                            <div className={cn("pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full opacity-30 blur-2xl", t.bg)} />
                            <p className={cn("serif relative text-[19px] leading-snug", t.text)}><MathText>{item.expression}</MathText></p>
                            <p className="relative mt-1 text-[11px] leading-relaxed text-paper/55"><MathText>{item.meaning}</MathText></p>
                            {item.variables.length ? (
                              <ul className="relative mt-2 space-y-1 border-t border-paper/10 pt-2">
                                {item.variables.map((variable) => (
                                  <li key={variable} className="text-[10px] leading-relaxed text-paper/45">
                                    <MathText>{variable}</MathText>
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                            {item.useWhen ? (
                              <p className={cn("relative mt-2 rounded-lg px-2 py-1 text-[10px] leading-relaxed text-ink/70", t.bg)}>
                                Use when: <MathText>{item.useWhen}</MathText>
                              </p>
                            ) : null}
                          </section>
                        );
                      })
                    ) : (
                      material.formulas.map((group, groupIndex) => {
                        const t = toneStyles[toneAt(groupIndex)];
                        return (
                          <section key={group.title} className={cn("rounded-xl border-2 bg-paper/70 p-4", t.border)}>
                            <h3 className="mono-label text-ink/45"><MathText>{group.title}</MathText></h3>
                            {group.line ? <p className="mt-1 text-[10px] leading-relaxed text-ink/40"><MathText>{group.line}</MathText></p> : null}
                            <div className="mt-3 space-y-3">
                              {group.items.map((item) => (
                                <div key={item.expression} className={cn("border-l-4 pl-3", t.borderSolid)}>
                                  <p className="serif text-[19px] leading-snug text-ink/85"><MathText>{item.expression}</MathText></p>
                                  {item.note ? <p className="mt-0.5 text-[10px] leading-relaxed text-ink/40"><MathText>{item.note}</MathText></p> : null}
                                </div>
                              ))}
                            </div>
                          </section>
                        );
                      })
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
                            "min-h-9 rounded-full border-2 px-3 text-[10px] font-semibold transition",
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
                    <details key={item.question} className="group rounded-xl border-2 border-ink/10 bg-paper/60 open:border-ink/25 open:bg-paper/85">
                      <summary className="flex cursor-pointer list-none items-start gap-3 p-3.5">
                        <span className={cn("mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink/10 text-[10px] font-bold text-ink/60", toneStyles[toneAt(index)].soft)}>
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
                        <p className={cn("mt-2 border-l-4 pl-3 text-[11px] leading-relaxed text-ink/50", st.borderSolid)}>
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