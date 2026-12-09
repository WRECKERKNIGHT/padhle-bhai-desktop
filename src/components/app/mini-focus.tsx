"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Coffee, Flame, Pause, Play, RotateCcw, Square } from "lucide-react";
import { PageLoader } from "@/components/ui/page-loader";
import { sendStudyWin } from "@/lib/native/notifications";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn, dateKey, formatNumber } from "@/lib/utils";

const presets = [15, 25, 45];

function formatClock(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function MiniFocus() {
  const mounted = useMounted();
  const streak = useStore((state) => state.streak);
  const focusSessions = useStore((state) => state.focusSessions);
  const recordFocus = useStore((state) => state.recordFocus);
  const [minutes, setMinutes] = useState(25);
  const [task, setTask] = useState("One chapter, no phone");
  const [phase, setPhase] = useState<"idle" | "running" | "paused" | "done">("idle");
  const [remaining, setRemaining] = useState(25 * 60);
  const [lastMinutes, setLastMinutes] = useState(0);
  const startedAtRef = useRef<string | null>(null);

  const complete = useCallback(() => {
    const session = {
      id: `mini-${Date.now().toString(36)}`,
      startedAt: startedAtRef.current ?? new Date().toISOString(),
      minutes,
      task: task.trim() || "Focus session",
      strict: false,
      completed: true,
      violations: 0,
    };
    recordFocus(session);
    void sendStudyWin(`${minutes} minute lock cleared`, `${session.task} done. Window is yours.`);
    startedAtRef.current = null;
    setLastMinutes(minutes);
    setPhase("done");
  }, [minutes, recordFocus, task]);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = window.setInterval(() => {
      setRemaining((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "running" || remaining > 0) return;
    const timer = window.setTimeout(complete, 0);
    return () => window.clearTimeout(timer);
  }, [complete, phase, remaining]);

  function start() {
    startedAtRef.current = new Date().toISOString();
    setRemaining(minutes * 60);
    setPhase("running");
  }

  function stop() {
    if (phase === "running" || phase === "paused") {
      const elapsed = Math.max(0, Math.round((minutes * 60 - remaining) / 60));
      if (elapsed > 0) {
        recordFocus({
          id: `mini-${Date.now().toString(36)}`,
          startedAt: startedAtRef.current ?? new Date().toISOString(),
          minutes: elapsed,
          task: task.trim() || "Focus session",
          strict: false,
          completed: false,
          violations: 0,
        });
      }
    }
    startedAtRef.current = null;
    setPhase("idle");
    setRemaining(minutes * 60);
  }

  function reset() {
    startedAtRef.current = null;
    setPhase("idle");
    setRemaining(minutes * 60);
  }

  if (!mounted) return <PageLoader label="Mini focus load ho raha hai" />;

  const todayMinutes = focusSessions
    .filter((session) => dateKey(new Date(session.startedAt)) === dateKey())
    .reduce((sum, session) => sum + session.minutes, 0);

  return (
    <div className="flex min-h-dvh flex-col bg-ink px-4 py-3 text-paper">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="mono-label text-lime">Mini focus</p>
          <p className="mt-0.5 text-[11px] text-paper/40">
            {formatNumber(todayMinutes)}m today · {streak} day streak
          </p>
        </div>
        <span className="flex items-center gap-1 rounded-full border border-line px-2 py-1 text-[10px] text-paper/40">
          <Flame className="h-3 w-3 text-lime" />
          {streak}
        </span>
      </div>

      {phase === "idle" ? (
        <div className="mt-3 flex flex-1 flex-col">
          <input
            value={task}
            onChange={(event) => setTask(event.target.value.slice(0, 80))}
            className="h-9 w-full rounded-xl border border-line bg-ink-2 px-3 text-xs outline-none focus:border-lime"
            placeholder="Aaj ka one thing"
          />
          <div className="mt-2 flex gap-1.5">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setMinutes(preset);
                  setRemaining(preset * 60);
                }}
                className={cn(
                  "h-8 flex-1 rounded-lg border text-[11px] font-semibold transition",
                  minutes === preset ? "border-lime bg-lime text-ink" : "border-line text-paper/45 hover:border-lime/50",
                )}
              >
                {preset}m
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={start}
            className="mt-auto flex h-11 items-center justify-center gap-2 rounded-full bg-lime text-sm font-semibold text-ink transition hover:brightness-105"
          >
            <Play className="h-4 w-4" />
            Start lock
          </button>
        </div>
      ) : phase === "done" ? (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <Coffee className="h-7 w-7 text-lime" />
          <p className="display mt-2 text-3xl">Break earned.</p>
          <p className="mt-1 text-xs text-paper/45">
            {lastMinutes} minutes logged. +{lastMinutes * 2} XP.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-4 flex h-10 items-center justify-center gap-2 rounded-full border border-line px-5 text-xs font-semibold text-paper/70 transition hover:border-lime hover:text-lime"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Go again
          </button>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <p className="display text-6xl tabular-nums sm:text-7xl">{formatClock(remaining)}</p>
          <p className="mt-1 line-clamp-1 max-w-full text-xs text-paper/45">{task || "One thing. No tabs."}</p>
          <div className="mt-4 flex items-center gap-2">
            {phase === "running" ? (
              <button
                type="button"
                onClick={() => setPhase("paused")}
                className="flex h-9 items-center gap-1.5 rounded-full bg-lime px-4 text-xs font-semibold text-ink"
              >
                <Pause className="h-3.5 w-3.5" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPhase("running")}
                className="flex h-9 items-center gap-1.5 rounded-full bg-lime px-4 text-xs font-semibold text-ink"
              >
                <Play className="h-3.5 w-3.5" />
                Resume
              </button>
            )}
            <button
              type="button"
              onClick={stop}
              className="flex h-9 items-center gap-1.5 rounded-full border border-line px-4 text-xs font-semibold text-paper/60 transition hover:border-tangerine hover:text-tangerine"
            >
              <Square className="h-3 w-3" />
              Stop
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
