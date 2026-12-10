"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Brain, Check, Eye, RotateCcw } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { MathText } from "@/components/ui/math-text";
import { PageLoader } from "@/components/ui/page-loader";
import { VividStat, VividStatGrid } from "@/components/ui/vivid";
import { publishedQuestionById as questionById } from "@/lib/question-bank";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import type { Question } from "@/lib/types";

export default function MistakesPage() {
  const mounted = useMounted();
  const mistakes = useStore((state) => state.mistakes);
  const fixes = useStore((state) => state.fixes);
  const clearMistake = useStore((state) => state.clearMistake);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  if (!mounted) {
    return <PageLoader label="Mistake vault khul raha hai" />;
  }


  const items = mistakes
    .map((id) => questionById.get(id))
    .filter((question): question is Question => Boolean(question));

  return (
    <div className="mx-auto max-w-4xl">
      <p className="mono-label text-lime">Mistake Bank</p>
      <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="display text-4xl sm:text-5xl">The questions that got you.</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/50">
            Every wrong answer lands here. It leaves after you get it right twice in practice â€” or when you
            can honestly say you get it. No hiding, no re-reading.
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-line px-4 py-2 text-xs text-paper/50">
          {items.length} in the bank
        </span>
      </div>

      <VividStatGrid className="mt-6">
        <VividStat
          tone="coral"
          icon={Brain}
          value={items.length}
          label="Questions in the bank"
          hint="open"
        />
        <VividStat
          tone="mint"
          icon={Check}
          value={items.filter((question) => (fixes[question.id] ?? 0) >= 1).length}
          label="Fixed at least once"
          hint="recovering"
        />
        <VividStat
          tone="butter"
          icon={Eye}
          value={items.filter((question) => (fixes[question.id] ?? 0) >= 2).length}
          label="Ready to leave"
          hint="2 correct"
        />
      </VividStatGrid>


      {items.length === 0 ? (
        <div className="mt-10 ink-card flex flex-col items-center px-6 py-16 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-lime/10 text-lime">
            <Brain className="h-6 w-6" />
          </span>
          <h2 className="display mt-5 text-2xl">Bank is empty.</h2>
          <p className="mt-2 max-w-sm text-sm text-paper/45">
            Either you're genuinely solid, or you haven't answered anything yet. The drill will settle it.
          </p>
          <ButtonLink href="/app/practice" size="md" className="mt-6">
            Run a drill
            <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {items.map((question) => {
            const fixCount = fixes[question.id] ?? 0;
            const open = Boolean(revealed[question.id]);
            return (
              <li key={question.id} className="paper-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-lime">
                    {question.subject}
                  </span>
                  <span className="rounded-full border border-ink/15 px-2.5 py-1 text-[10px] text-ink/50">
                    {question.topic}
                  </span>
                  <span className="ml-auto flex items-center gap-1 text-[10px] text-ink/40">
                    recovery
                    <span className={cn("font-semibold", fixCount > 0 ? "text-ink" : "text-ink/40")}>
                      {fixCount}/2
                    </span>
                  </span>
                </div>

                <MathText className="mt-4 block font-serif text-[17px] leading-relaxed text-ink">
                  {question.prompt}
                </MathText>

                {open ? (
                  <div className="mt-4 rounded-2xl border border-ink/15 bg-ink/5 p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <Check className="h-4 w-4" strokeWidth={3} />
                      <MathText className="font-serif">{question.options[question.answer]}</MathText>
                    </p>
                    <MathText className="mt-2 block font-serif text-sm leading-relaxed text-ink/65">
                      {question.explanation}
                    </MathText>
                  </div>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
                  <button
                    type="button"
                    onClick={() => setRevealed((current) => ({ ...current, [question.id]: !open }))}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/20 px-4 text-xs font-medium text-ink/65 transition hover:border-ink hover:text-ink"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {open ? "Hide answer" : "Show answer"}
                  </button>
                  <button
                    type="button"
                    onClick={() => clearMistake(question.id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/20 px-4 text-xs font-medium text-ink/65 transition hover:border-ink hover:text-ink"
                  >
                    <Check className="h-3.5 w-3.5" />
                    I get it now
                  </button>
                  <Link
                    href="/app/practice"
                    className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-ink hover:gap-2"
                  >
                    Practise again <RotateCcw className="h-3 w-3" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

