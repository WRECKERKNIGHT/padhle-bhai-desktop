"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Flame, Play, SkipForward, Target } from "lucide-react";
import { PageLoader } from "@/components/ui/page-loader";
import { useStore } from "@/lib/store";
import { examLabel } from "@/lib/syllabus";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { priorityLabels, weightageForExam, type Priority } from "@/lib/weightage";

const priorityStyles: Record<Priority, string> = {
  must: "border-lime/50 bg-lime/15 text-lime",
  high: "border-sky/30 bg-sky/10 text-sky",
  medium: "border-butter/25 bg-butter/10 text-butter",
  low: "border-line bg-ink text-paper/25",
};

const subjectTones = ["bg-lime", "bg-sky", "bg-berry", "bg-mint", "bg-butter", "bg-tangerine"];

export default function WeightagePage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const exam = profile?.exam ?? "jee-main";
  const [subject, setSubject] = useState("All");

  const rows = useMemo(() => weightageForExam(exam), [exam]);
  const subjects = useMemo(() => Array.from(new Set(rows.map((row) => row.subject))), [rows]);
  const filtered = subject === "All" ? rows : rows.filter((row) => row.subject === subject);
  const musts = rows.filter((row) => row.priority === "must").slice(0, 4);
  const skips = rows.filter((row) => row.priority === "low").slice(0, 4);
  const totalWeight = filtered.reduce((sum, row) => sum + row.weightPct, 0);
  const subjectWeights = useMemo(
    () =>
      subjects
        .map((name) => ({
          name,
          weight: rows
            .filter((row) => row.subject === name)
            .reduce((sum, row) => sum + row.weightPct, 0),
        }))
        .sort((a, b) => b.weight - a.weight),
    [rows, subjects],
  );
  const heatGradient = useMemo(() => {
    const colors = ["#d7ff3e", "#63c7ff", "#ff5d8f", "#5df2c4", "#f4d35e", "#ff8a4c"];
    const total = subjectWeights.reduce((sum, item) => sum + item.weight, 0) || 100;
    const visible = subjectWeights.slice(0, colors.length);
    const startAt = (index: number) =>
      (visible.slice(0, index).reduce((sum, item) => sum + item.weight, 0) / total) * 100;
    const stops = visible.map(
      (item, index) =>
        `${colors[index]} ${startAt(index)}% ${Math.min(100, startAt(index + 1))}%`,
    );
    const covered = Math.min(100, startAt(visible.length));
    if (covered < 100) stops.push(`#2a2a2d ${covered}% 100%`);
    return `conic-gradient(${stops.join(", ")})`;
  }, [subjectWeights]);


  if (!mounted) return <PageLoader label="Weightage map khul raha hai" />;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Weightage map</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Kahan se marks aayenge?</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            Chapter weightage, priority, average time aur PYQ-style hits. Short plan mein low-yield chapters
            automatically skip hote hain.
          </p>
        </div>
        <span className="inline-flex h-10 w-fit items-center rounded-full border border-lime/25 bg-lime/5 px-4 text-xs font-semibold text-lime">
          {examLabel(exam)} / profile preset
        </span>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[1.5rem] border-2 border-ink bg-lime p-5 text-ink shadow-[4px_4px_0_0_#000]">
          <Flame className="h-5 w-5" />
          <p className="display mt-3 text-4xl">{musts.length}</p>
          <p className="mt-1 text-xs font-medium opacity-60">must-do chapters</p>
        </div>
        <div className="rounded-[1.5rem] border-2 border-ink bg-sky p-5 text-ink shadow-[4px_4px_0_0_#000]">
          <Target className="h-5 w-5" />
          <p className="display mt-3 text-4xl">{rows.length}</p>
          <p className="mt-1 text-xs font-medium opacity-60">mapped chapters</p>
        </div>
        <div className="rounded-[1.5rem] border-2 border-ink bg-berry p-5 text-ink shadow-[4px_4px_0_0_#000]">
          <SkipForward className="h-5 w-5" />
          <p className="display mt-3 text-4xl">{skips.length}</p>
          <p className="mt-1 text-xs font-medium opacity-60">short-plan skips</p>
        </div>
      </div>

      <section className="mt-5 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-ink-2 p-5">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lime/10 blur-3xl" />
          <p className="mono-label text-lime">Subject heat map</p>
          <div
            className="mx-auto mt-5 grid h-40 w-40 place-items-center rounded-full"
            style={{ background: heatGradient }}
            aria-hidden="true"
          >
            <div className="grid h-24 w-24 place-items-center rounded-full bg-ink text-center">
              <div>
                <p className="display text-2xl">{rows.length}</p>
                <p className="text-[9px] uppercase tracking-wider text-paper/30">chapters</p>
              </div>
            </div>
          </div>
          <div className="mt-5 space-y-2">
            {subjectWeights.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2 text-[11px]">
                <span className={cn("h-2 w-2 shrink-0 rounded-full", subjectTones[index % subjectTones.length])} />
                <span className="min-w-0 flex-1 truncate text-paper/55">{item.name}</span>
                <span className="font-semibold text-paper/70">{item.weight.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-[1.5rem] border border-line bg-ink-2 p-5">
            <p className="mono-label text-lime">Start here</p>
            <ul className="mt-3 space-y-2">
              {musts.map((row) => (
                <li key={`${row.subject}-${row.chapter}`} className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-lime/15 px-2 py-0.5 font-semibold text-lime">
                    {row.weightPct}%
                  </span>
                  <span className="min-w-0 flex-1 truncate text-paper/70">{row.chapter}</span>
                  <span className="text-paper/30">{row.subject}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[1.5rem] border border-line bg-ink-2 p-5">
            <p className="mono-label text-paper/30">Chapter weight bars</p>
            <div className="mt-3 space-y-2">
              {filtered.slice(0, 6).map((row, index) => (
                <div key={`${row.subject}-${row.chapter}`}>
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="truncate text-paper/55">{row.chapter}</span>
                    <span className="text-paper/35">{row.weightPct}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-paper/5">
                    <div
                      className={cn("h-full rounded-full", subjectTones[index % subjectTones.length])}
                      style={{ width: `${Math.max(5, Math.min(100, row.weightPct * 3))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6">
        <div className="flex flex-wrap gap-2">
          {["All", ...subjects].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSubject(item)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs transition",
                subject === item ? "border-lime bg-lime text-ink" : "border-line text-paper/50",
              )}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-4 overflow-hidden rounded-[1.5rem] border border-line bg-ink-2">
          <div className="hidden grid-cols-[2.2fr_0.7fr_0.7fr_0.7fr_auto] gap-3 border-b border-line px-4 py-3 text-[10px] uppercase tracking-wider text-paper/25 sm:grid">
            <span>Chapter</span>
            <span>Weight</span>
            <span>Priority</span>
            <span>Time</span>
            <span>Practice</span>
          </div>
          <ul className="divide-y divide-line">
            {filtered.map((row) => (
              <li
                key={`${row.subject}-${row.chapter}`}
                className="grid gap-2 px-4 py-3 sm:grid-cols-[2.2fr_0.7fr_0.7fr_0.7fr_auto] sm:items-center sm:gap-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-paper/80">{row.chapter}</p>
                  <p className="mt-0.5 text-[10px] text-paper/30">
                    {row.subject} · {row.reason}
                  </p>
                </div>
                <span className="text-sm font-semibold text-lime">{row.weightPct}%</span>
                <span
                  className={cn(
                    "w-fit rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                    priorityStyles[row.priority],
                  )}
                >
                  {priorityLabels[row.priority]}
                </span>
                <span className="flex items-center gap-1 text-[11px] text-paper/35">
                  <Clock className="h-3 w-3" />
                  {row.avgMinutes}m
                </span>
                <Link
                  href={`/app/practice?subject=${encodeURIComponent(row.subject)}&chapter=${encodeURIComponent(row.chapter)}`}
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[11px] text-paper/45 transition hover:border-lime hover:text-lime"
                >
                  <Play className="h-3 w-3" />
                  Practice
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 text-[11px] text-paper/25">
          {filtered.length} chapters · {totalWeight.toFixed(1)}% of selected subject load. Weightage is
          indicative, based on recent paper patterns, not an official marks scheme.
        </p>
      </section>

      <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-[1.5rem] border border-line bg-ink-2 p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold">Short plan? Must-do chapters pehle.</p>
          <p className="mt-1 text-xs text-paper/40">
            Planner ab time-heavy, low-weight chapters ko chhoti study window mein skip karta hai.
          </p>
        </div>
        <Link href="/app/planner" className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime">
          Open planner <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
