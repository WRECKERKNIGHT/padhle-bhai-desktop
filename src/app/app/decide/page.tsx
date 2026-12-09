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
        <section className="ink-card p-4 sm:col-span-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-lime" />
            <p className="text-sm font-semibold">Time available</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {minuteOptions.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMinutes(item)}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs transition",
                  minutes === item ? "border-lime bg-lime text-ink" : "border-line text-paper/55",
                )}
              >
                {item} min
              </button>
            ))}
          </div>
        </section>

        <section className="ink-card p-4">
          <div className="flex items-center gap-2">
            <Battery className="h-4 w-4 text-lime" />
            <p className="text-sm font-semibold">Energy</p>
          </div>
          <div className="mt-3 grid gap-2">
            {(["low", "medium", "high"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setEnergy(item)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs capitalize transition",
                  energy === item ? "border-lime bg-lime/10 text-lime" : "border-line text-paper/50",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="ink-card p-4">
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-lime" />
            <p className="text-sm font-semibold">Mood</p>
          </div>
          <div className="mt-3 grid gap-2">
            {(["panic", "okay", "bored"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMood(item)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs capitalize transition",
                  mood === item ? "border-lime bg-lime/10 text-lime" : "border-line text-paper/50",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section className="ink-card flex flex-col justify-center p-4">
          <p className="mono-label text-paper/30">Context</p>
          <ul className="mt-2 space-y-1 text-[11px] text-paper/45">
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
        <section className="mt-3 overflow-hidden rounded-[1.75rem] border border-lime/30 bg-lime/[0.06] p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Pet mood="focus" color={profile?.petColor ?? "lime"} size={110} />
            <div className="min-w-0 flex-1">
              <p className="mono-label text-lime">Do this now</p>
              <h2 className="display mt-1 text-3xl">{decision.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-paper/60">{decision.reason}</p>
              <p className="mt-3 rounded-xl border border-line bg-ink/60 px-3 py-2 text-xs text-paper/55">
                “{decision.pet}”
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <ButtonLink href={decision.href} size="md">
                  Start · {decision.minutes} min <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <Link href="/app/planner" className="text-xs text-paper/40 hover:text-lime">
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
