"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  FileText,
  GraduationCap,
  Plus,
  RefreshCw,
  Sparkles,
  Swords,
  Timer,
  Trash2,
  Wand2,
  Zap,
} from "lucide-react";
import { PlannerRoadmapCard } from "@/components/planner/planner-fields";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import {
  planDone,
  planMinutes,
  planPhase,
  preserveCompletedBlocks,
  refreshPlannerDeadline,
  todayPlanIndex,
} from "@/lib/planner";
import { cn, daysUntil, formatNumber } from "@/lib/utils";
import type { PlanBlock, PlanKind } from "@/lib/types";

const kindIcon: Record<PlanKind, typeof BookOpen> = {
  learn: GraduationCap,
  revise: RefreshCw,
  practice: Zap,
  mock: Timer,
  lecture: BookOpen,
  notes: FileText,
  focus: Clock,
  rest: CalendarDays,
  battle: Swords,
};

const kinds: PlanKind[] = ["learn", "revise", "practice", "mock", "lecture", "notes", "focus", "battle"];

const manualBlockId = () => `manual-${Math.random().toString(36).slice(2, 8)}`;

const targetLabels: Record<string, string> = {
  "top-1": "Top 1%",
  "top-5": "Top 5%",
  "top-10": "Top 10%",
  "top-20": "Top 20%",
  improve: "Beat last score",
};

const paceLabels: Record<string, string> = {
  foundation: "Foundation loop",
  build: "Chapter build",
  sprint: "Exam sprint",
  revision: "Revision loop",
  mock: "Mock-test loop",
  crash: "Final-days loop",
};

export default function PlannerPage() {
  const mounted = useMounted();
  const planner = useStore((state) => state.planner);
  const profile = useStore((state) => state.profile);
  const setPlanner = useStore((state) => state.setPlanner);
  const togglePlanBlock = useStore((state) => state.togglePlanBlock);
  const addPlanBlock = useStore((state) => state.addPlanBlock);
  const removePlanBlock = useStore((state) => state.removePlanBlock);
  const syllabus = useStore((state) => state.syllabus);

  const [instruction, setInstruction] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [addingDay, setAddingDay] = useState<string | null>(null);
  const [title, setTitle] = useState("Custom block");
  const [kind, setKind] = useState<PlanKind>("practice");
  const [minutes, setMinutes] = useState(20);
  const [subject, setSubject] = useState("");

  const stats = useMemo(() => (planner ? planDone(planner) : null), [planner]);
  const totalMinutes = planner ? planMinutes(planner) : 0;
  const todayIndex = mounted ? todayPlanIndex() : -1;
  const liveDaysLeft = planner && planner.targetDate !== "Later" ? daysUntil(planner.targetDate) : null;
  const pace = planPhase(liveDaysLeft, profile?.level ?? planner?.level);

  useEffect(() => {
    if (!mounted || !planner || !profile) return;
    const next = refreshPlannerDeadline(planner, profile, syllabus);
    if (next) setPlanner(next);
  }, [mounted, planner, profile, syllabus, setPlanner]);

  async function fixPlan() {
    if (!planner || !instruction.trim()) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/ai/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planner, instruction, profile, syllabus }),
      });
      const payload = (await response.json()) as { planner?: typeof planner; source?: string; warning?: string };
      if (payload.planner) {
        setPlanner(preserveCompletedBlocks(payload.planner, planner));
        setMessage(
          payload.warning ??
            (payload.source === "ai" ? "Plan fixed by AI. Check every block." : "Plan fixed locally."),
        );
        setInstruction("");
      } else {
        setMessage("Could not fix the plan. Try a smaller instruction.");
      }
    } catch {
      setMessage("Network issue. Plan untouched.");
    } finally {
      setBusy(false);
    }
  }

  function addBlock(dayId: string) {
    const block: PlanBlock = {
      id: manualBlockId(),
      title: title.trim() || "Custom block",
      kind,
      minutes: Math.max(5, Math.min(180, minutes)),
      subject: subject.trim() || undefined,
      href:
        kind === "lecture"
          ? "/app/lectures"
          : kind === "notes"
            ? "/app/notes"
            : kind === "mock"
              ? "/app/test/mock"
              : kind === "focus"
                ? "/app/focus"
                : kind === "battle"
                  ? "/app/battle"
                  : "/app/practice",
      done: false,
    };
    addPlanBlock(dayId, block);
    setAddingDay(null);
  }

  if (!mounted) return <PageLoader label="Planner load ho raha hai" />;

  if (!planner) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <p className="mono-label text-lime">Planner</p>
        <h1 className="display mt-3 text-4xl sm:text-5xl">Bina plan ke padh rahe ho?</h1>
        <p className="mt-3 text-sm text-paper/45">
          Four answers and you get a 7-day plan that adapts. No colour-coded 6am timetable.
        </p>
        <ButtonLink href="/app/planner/setup" size="md" className="mt-6">
          Build my planner <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Planner</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Is hafte ka hisaab.</h1>
          <p className="mt-1 text-[11px] font-medium text-lime/70">
            Goal: {profile?.targetPercentile ? targetLabels[profile.targetPercentile] ?? profile.targetPercentile : "not set"}
          </p>
          <p className="mt-2 text-sm text-paper/45">
            {planner.exam.toUpperCase()} · {planner.level ?? profile?.level ?? "Some chapters done"} ·{" "}
            {planner.minutesPerDay} min target · {planner.studyWindow}
          </p>
          <p className="mt-1 text-[11px] text-paper/35">
            {paceLabels[pace]} ·{" "}
            {liveDaysLeft === null
              ? "no fixed exam date yet"
              : `${liveDaysLeft} ${liveDaysLeft === 1 ? "day" : "days"} to ${planner.exam.toUpperCase()}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/app/planner/setup" variant="outline" size="md">
            <Wand2 className="h-4 w-4" />
            Rebuild
          </ButtonLink>
          <ButtonLink href="/app/focus" size="md">
            <Clock className="h-4 w-4" />
            Focus
          </ButtonLink>
        </div>
      </div>

      {planner.intent ? (
        <p className="mt-3 rounded-2xl border border-lime/20 bg-lime/5 px-3 py-2 text-[11px] text-lime/80">
          Last instruction applied: <span className="text-paper/60">{planner.intent}</span>
        </p>
      ) : null}

      <div className="mt-6 grid grid-cols-3 gap-2.5">
        {[
          { label: "Blocks done", value: stats ? `${stats.done}/${stats.total}` : "0/0", accent: "bg-lime" },
          { label: "Completion", value: `${stats?.percent ?? 0}%`, accent: "bg-sky" },
          { label: "Planned", value: `${formatNumber(totalMinutes)}m`, accent: "bg-butter" },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-line bg-ink-2 p-3.5">
            <span className={cn("mb-2 block h-1 w-7 rounded-full", item.accent)} />
            <p className="mono-label text-paper/30">{item.label}</p>
            <p className="display mt-1.5 text-2xl">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {planner.days.map((day, index) => {
          const done = day.blocks.filter((block) => block.done).length;
          const total = day.blocks.length;
          const pct = total ? Math.round((done / total) * 100) : 0;
          const isToday = index === todayIndex;
          return (
            <a
              key={day.id}
              href={`#day-${day.id}`}
              className={cn(
                "min-w-[5.5rem] flex-1 rounded-2xl border p-2.5 transition",
                isToday ? "border-lime bg-lime/10" : "border-line bg-ink-2 hover:border-paper/25",
              )}
            >
              <span className={cn("block truncate text-[9px] font-bold uppercase tracking-[0.14em]", isToday ? "text-lime" : "text-paper/30")}>
                {isToday ? "Today" : day.label}
              </span>
              <span className="display mt-1 block text-lg leading-none">{pct}%</span>
              <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-paper/10">
                <span className={cn("block h-full rounded-full", isToday ? "bg-lime" : "bg-paper/35")} style={{ width: `${pct}%` }} />
              </span>
            </a>
          );
        })}
      </div>

      <div className="mt-4">
        <PlannerRoadmapCard planner={planner} />
      </div>

      <section className="mt-4 rounded-[1.5rem] border border-lime/25 bg-lime/5 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lime text-ink">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Fix my plan</p>
            <p className="mt-0.5 text-[11px] text-paper/40">
              Tell the planner what changed. It keeps the same 7-day shape and edits the blocks.
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                value={instruction}
                onChange={(event) => setInstruction(event.target.value.slice(0, 300))}
                placeholder="e.g. Chemistry zyada, Sunday halka, mock Saturday."
                className="h-10 min-w-0 flex-1 rounded-full border border-line bg-ink px-4 text-xs text-paper outline-none focus:border-lime"
              />
              <Button onClick={fixPlan} disabled={busy || !instruction.trim()} size="sm">
                <Wand2 className="h-3.5 w-3.5" />
                {busy ? "Fixing..." : "Fix plan"}
              </Button>
            </div>
            {message ? <p className="mt-2 text-[11px] text-paper/55">{message}</p> : null}
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {planner.days.map((day, index) => {
          const isToday = index === todayIndex;
          const dayMinutes = day.blocks.reduce((sum, block) => sum + block.minutes, 0);
          return (
            <section
              key={day.id}
              id={`day-${day.id}`}
              className={cn(
                "ink-card scroll-mt-20 p-4 sm:p-5",
                isToday && "border-lime/45 bg-lime/[0.04]",
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className={cn("text-sm font-semibold", isToday && "text-lime")}>{day.label}</h2>
                  {isToday ? (
                    <span className="rounded-full bg-lime px-2 py-0.5 text-[9px] font-bold uppercase text-ink">today</span>
                  ) : null}
                </div>
                <span className="text-[10px] text-paper/30">{dayMinutes} min</span>
              </div>

              <ul className="mt-3 space-y-2">
                {day.blocks.map((block) => {
                  const Icon = kindIcon[block.kind];
                  return (
                    <li
                      key={block.id}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-xl border border-line bg-ink px-3 py-2.5",
                        block.done && "opacity-50",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => togglePlanBlock(day.id, block.id)}
                        aria-label={`${block.done ? "Unmark" : "Mark"} ${block.title}`}
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded-full border transition",
                          block.done ? "border-lime bg-lime text-ink" : "border-paper/25 text-transparent hover:border-lime/60",
                        )}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </button>
                      <Icon className="h-3.5 w-3.5 shrink-0 text-paper/35" />
                      <div className="min-w-0 flex-1">
                        <p className={cn("truncate text-xs font-medium", block.done && "line-through")}>{block.title}</p>
                        <p className="truncate text-[10px] text-paper/30">
                          {block.kind} · {block.minutes} min{block.subject ? ` · ${block.subject}` : ""}
                        </p>
                      </div>
                      {block.href ? (
                        <Link href={block.href} className="text-[10px] font-medium text-lime hover:underline">
                          open
                        </Link>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => removePlanBlock(day.id, block.id)}
                        className="text-paper/20 transition hover:text-paper/60"
                        aria-label={`Remove ${block.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>

              {addingDay === day.id ? (
                <div className="mt-3 rounded-xl border border-line bg-ink p-3">
                  <input
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    className="h-8 w-full rounded-lg border border-line bg-ink-2 px-2 text-xs outline-none focus:border-lime"
                    placeholder="Block title"
                  />
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <select
                      value={kind}
                      onChange={(event) => setKind(event.target.value as PlanKind)}
                      className="h-8 rounded-lg border border-line bg-ink-2 px-2 text-xs outline-none"
                    >
                      {kinds.map((item) => (
                        <option key={item} value={item} className="bg-ink">
                          {item}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={5}
                      max={180}
                      value={minutes}
                      onChange={(event) => setMinutes(Number(event.target.value))}
                      className="h-8 rounded-lg border border-line bg-ink-2 px-2 text-xs outline-none"
                    />
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      value={subject}
                      onChange={(event) => setSubject(event.target.value)}
                      placeholder="Subject (optional)"
                      className="h-8 min-w-0 flex-1 rounded-lg border border-line bg-ink-2 px-2 text-xs outline-none"
                    />
                    <Button onClick={() => addBlock(day.id)} size="sm">
                      Add
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingDay(day.id)}
                  className="mt-3 inline-flex items-center gap-1 text-[11px] text-paper/35 transition hover:text-lime"
                >
                  <Plus className="h-3 w-3" />
                  Add a block
                </button>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
