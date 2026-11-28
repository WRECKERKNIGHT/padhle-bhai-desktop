"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Flame, Play, SkipForward, Target } from "lucide-react";
import { exams } from "@/lib/content";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import { priorityLabels, weightageForExam, type Priority } from "@/lib/weightage";

const priorityStyles: Record<Priority, string> = {
  must: "border-lime/50 bg-lime/15 text-lime",
  high: "border-paper/25 bg-paper/10 text-paper",
  medium: "border-line bg-ink text-paper/45",
  low: "border-line bg-ink text-paper/25",
};

export default function WeightagePage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const [exam, setExam] = useState(profile?.exam ?? "jee-main");
  const [subject, setSubject] = useState("All");

  const rows = useMemo(() => weightageForExam(exam), [exam]);
  const subjects = useMemo(() => Array.from(new Set(rows.map((row) => row.subject))), [rows]);
  const filtered = subject === "All" ? rows : rows.filter((row) => row.subject === subject);
  const musts = rows.filter((row) => row.priority === "must").slice(0, 4);
  const skips = rows.filter((row) => row.priority === "low").slice(0, 4);
  const totalWeight = filtered.reduce((sum, row) => sum + row.weightPct, 0);

  if (!mounted) return <div className="mx-auto h-96 max-w-5xl animate-pulse rounded-3xl bg-paper/5" />;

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
        <select
          value={exam}
          onChange={(event) => {
            setExam(event.target.value);
            setSubject("All");
          }}
          className="h-10 rounded-full border border-line bg-ink-2 px-4 text-xs text-paper outline-none focus:border-lime"
        >
          {exams.map((item) => (
            <option key={item.slug} value={item.slug} className="bg-ink">
              {item.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="ink-card p-5">
          <Flame className="h-5 w-5 text-lime" />
          <p className="display mt-3 text-3xl">{musts.length}</p>
          <p className="mt-1 text-xs text-paper/40">must-do chapters</p>
        </div>
        <div className="ink-card p-5">
          <Target className="h-5 w-5 text-lime" />
          <p className="display mt-3 text-3xl">{rows.length}</p>
          <p className="mt-1 text-xs text-paper/40">mapped chapters</p>
        </div>
        <div className="ink-card p-5">
          <SkipForward className="h-5 w-5 text-lime" />
          <p className="display mt-3 text-3xl">{skips.length}</p>
          <p className="mt-1 text-xs text-paper/40">short-plan skips</p>
        </div>
      </div>

      <section className="mt-5 grid gap-4 lg:grid-cols-2">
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
          <p className="mono-label text-paper/30">Skip in a short plan</p>
          <ul className="mt-3 space-y-2">
            {skips.length ? (
              skips.map((row) => (
                <li key={`${row.subject}-${row.chapter}`} className="flex items-center gap-2 text-xs">
                  <span className="rounded-full border border-line px-2 py-0.5 text-paper/30">
                    {row.weightPct}%
                  </span>
                  <span className="min-w-0 flex-1 truncate text-paper/45">{row.chapter}</span>
                  <span className="text-paper/20">{row.avgMinutes}m</span>
                </li>
              ))
            ) : (
              <li className="text-xs text-paper/35">Is exam mein low-yield chapters kam hain.</li>
            )}
          </ul>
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
