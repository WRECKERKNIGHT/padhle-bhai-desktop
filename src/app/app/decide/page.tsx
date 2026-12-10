"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Battery, Brain, Clock, Sparkles, Wand2 } from "lucide-react";
import { Pet } from "@/components/pet/pet";
import { ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { examBySlug } from "@/lib/content";
import { decide } from "@/lib/decisions";
import { planForToday } from "@/lib/planner";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn, dateKey, daysUntil } from "@/lib/utils";

const minuteOptions = [5, 10, 25, 45, 90];

export default function DecidePage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const mistakes = useStore((state) => state.mistakes);
  const notes = useStore((state) => state.notes);
  const planner = useStore((state) => state.planner);
  const focusSessions = useStore((state) => state.focusSessions);

  const [minutes, setMinutes] = useState(25);
  const [energy, setEnergy] = useState<"low" | "medium" | "high">("medium");
  const [mood, setMood] = useState<"panic" | "okay" | "bored">("okay");
  const [revealed, setRevealed] = useState(true);

  const today = mounted ? planForToday(planner) : null;
  const dueBlocks = today ? today.blocks.filter((block) => !block.done && block.kind !== "rest").length : 0;
  const focusMinutesToday = focusSessions
    .filter((session) => (mounted ? dateKey(new Date(session.startedAt)) === dateKey() : false))
    .reduce((sum, session) => sum + session.minutes, 0);
  const exam = examBySlug(profile?.exam ?? "jee-main");
  const daysToExam = mounted && exam ? daysUntil(exam.date) : 200;

  const decision = useMemo(
    () =>
      decide({
        minutes,
        energy,
        mood,
        mistakes: mistakes.length,
        dueBlocks,
        notes: notes.length,
        focusMinutesToday,
        daysToExam,
      }),
    [daysToExam, dueBlocks, energy, focusMinutesToday, minutes, mistakes.length, mood, notes.length],
  );

  if (!mounted) return <PageLoader label="Decision desk load ho raha hai" />;

  return (
    <div className="mx-auto max-w-3xl">
      <p className="mono-label text-lime">Decision simulator</p>
      <h1 className="display mt-2 text-4xl sm:text-5xl">Ab decide mat kar. Main bata deta hoon.</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
        Time, energy, mood. Three inputs and one next action. The pet reads your planner and mistake vault,
        not your horoscope.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <section className="rounded-[1.25rem] border-2 border-ink bg-sky p-4 text-ink shadow-[4px_4px_0_0_#0B0B0C] sm:col-span-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-ink" />
            <p className="text-sm font-bold">Time available</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {minuteOptions.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMinutes(item)}
                className={cn(
                  "rounded-full border-2 px-4 py-2 text-xs font-semibold transition",
                  minutes === item ? "border-ink bg-ink text-lime" : "border-ink/25 text-ink/65 hover:border-ink",
                )}
              >
                {item} min
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-[1.25rem] border-2 border-ink bg-tangerine p-4 text-ink shadow-[4px_4px_0_0_#0B0B0C]">
          <div className="flex items-center gap-2">
            <Battery className="h-4 w-4 text-ink" />
            <p className="text-sm font-bold">Energy</p>
          </div>
          <div className="mt-3 grid gap-2">
            {(["low", "medium", "high"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setEnergy(item)}
                className={cn(
                  "rounded-xl border-2 px-3 py-2 text-xs font-semibold capitalize transition",
                  energy === item ? "border-ink bg-ink text-lime" : "border-ink/25 text-ink/65 hover:border-ink",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-[1.25rem] border-2 border-ink bg-mint p-4 text-ink shadow-[4px_4px_0_0_#0B0B0C]">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-ink" />
            <p className="text-sm font-bold">Mood</p>
          </div>
          <div className="mt-3 grid gap-2">
            {(["panic", "okay", "bored"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMood(item)}
                className={cn(
                  "rounded-xl border-2 px-3 py-2 text-xs font-semibold capitalize transition",
                  mood === item ? "border-ink bg-ink text-lime" : "border-ink/25 text-ink/65 hover:border-ink",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col justify-center rounded-[1.25rem] border-2 border-ink bg-paper p-4 text-ink shadow-[4px_4px_0_0_#0B0B0C]">
          <p className="mono-label text-ink/50">Context</p>
          <ul className="mt-2 space-y-1 text-[11px] font-semibold text-ink/65">
            <li>{mistakes.length} mistakes waiting</li>
            <li>{dueBlocks} pending planner blocks</li>
            <li>{focusMinutesToday} focus min today</li>
            <li>{daysToExam} days to exam</li>
          </ul>
        </section>
      </div>

      <button
        type="button"
        onClick={() => setRevealed((value) => !value)}
        className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-lime"
      >
        <Sparkles className="h-3.5 w-3.5" /> {revealed ? "Recalculate" : "Reveal decision"}
      </button>

      {revealed ? (
        <section className="relative mt-3 overflow-hidden rounded-[1.75rem] border-2 border-ink bg-lime p-5 text-ink shadow-[6px_6px_0_0_#0B0B0C] sm:p-7">
          <span className="pointer-events-none absolute -right-4 -top-6 text-7xl opacity-15">🧠</span>
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <Pet mood="focus" color={profile?.petColor ?? "lime"} size={110} />
            <div className="min-w-0 flex-1">
              <p className="mono-label text-ink/55">Do this now</p>
              <h2 className="display mt-1 text-3xl">{decision.title}</h2>
              <p className="mt-2 text-sm font-medium leading-relaxed text-ink/65">{decision.reason}</p>
              <p className="mt-3 rounded-xl border-2 border-ink/20 bg-paper/60 px-3 py-2 text-xs font-medium text-ink/70">
                “{decision.pet}”
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <ButtonLink href={decision.href} size="md">
                  Start · {decision.minutes} min <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <Link href="/app/planner" className="text-xs font-semibold text-ink/60 hover:text-ink">
                  <Wand2 className="mr-1 inline h-3 w-3" /> Change the plan
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
