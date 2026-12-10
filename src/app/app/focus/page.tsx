"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Check, Clock, Flame, Maximize2, ShieldCheck, Timer, Zap } from "lucide-react";
import { Pet } from "@/components/pet/pet";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { pickLine } from "@/lib/memes";
import { sendStudyWin } from "@/lib/native/notifications";
import { planForToday } from "@/lib/planner";
import { useStore } from "@/lib/store";
import { focusAuras } from "@/lib/upgrades";
import { useMounted } from "@/lib/use-mounted";
import { cn, dateKey, formatNumber } from "@/lib/utils";

const presets = [15, 25, 45, 60];

function formatClock(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function FocusPage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const planner = useStore((state) => state.planner);
  const focusSessions = useStore((state) => state.focusSessions);
  const recordFocus = useStore((state) => state.recordFocus);
  const focusAura = useStore((state) => state.focusAura);
  const ownedUpgrades = useStore((state) => state.ownedUpgrades);
  const setFocusAura = useStore((state) => state.setFocusAura);

  const today = mounted ? planForToday(planner) : null;
  const defaultTask = today?.blocks.find((block) => block.kind !== "rest")?.title ?? "One chapter, no phone";
  const [minutes, setMinutes] = useState(25);
  const [task, setTask] = useState(defaultTask);
  const [strict, setStrict] = useState(true);
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [remaining, setRemaining] = useState(25 * 60);
  const [last, setLast] = useState<{ minutes: number; task: string } | null>(null);
  const [callout, setCallout] = useState<string | null>(null);
  const [violations, setViolations] = useState(0);
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [showReenter, setShowReenter] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const intentionalExitRef = useRef(false);
  const violationRef = useRef(0);
  const lastAlertRef = useRef(0);
  const startedAtRef = useRef<string | null>(null);

  const reportViolation = useCallback(() => {
    const now = Date.now();
    if (now - lastAlertRef.current < 1000) return;
    lastAlertRef.current = now;
    violationRef.current += 1;
    setViolations(violationRef.current);
    setCallout(pickLine("focusSneak", violationRef.current));
  }, []);

  const enterFullscreen = useCallback(async () => {
    const shell = shellRef.current;
    if (document.fullscreenElement) {
      setFullscreenActive(true);
      setShowReenter(false);
      return true;
    }
    try {
      if (!shell?.requestFullscreen) return false;
      await shell.requestFullscreen();
      setFullscreenActive(true);
      setShowReenter(false);
      return true;
    } catch {
      try {
        await document.documentElement.requestFullscreen();
        setFullscreenActive(true);
        setShowReenter(false);
        return true;
      } catch {
        setFullscreenActive(false);
        return false;
      }
    }
  }, []);

  const resetGuard = useCallback(() => {
    intentionalExitRef.current = false;
    violationRef.current = 0;
    lastAlertRef.current = 0;
    setViolations(0);
    setCallout(null);
    setShowReenter(false);
  }, []);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = window.setInterval(() => {
      setRemaining((current) => (current <= 1 ? 0 : current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const complete = useCallback(() => {
    intentionalExitRef.current = true;
    const completed = remaining <= 0;
    const elapsed = completed ? minutes : Math.max(0, Math.round((minutes * 60 - remaining) / 60));
    const session = {
      id: `focus-${Date.now().toString(36)}`,
      startedAt: startedAtRef.current ?? new Date().toISOString(),
      minutes: elapsed,
      task: task.trim() || "Focus session",
      strict,
      completed,
      violations: violationRef.current,
    };
    recordFocus(session);
    if (completed) {
      void sendStudyWin(
        `${elapsed} minute lock cleared`,
        `${session.task} done. ${violationRef.current === 0 ? "Zero escapes." : `${violationRef.current} taps, still finished.`}`,
      );
    }
    setLast({ minutes: elapsed, task: session.task });
    setPhase("done");
    startedAtRef.current = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
  }, [minutes, recordFocus, remaining, strict, task]);

  useEffect(() => {
    if (phase !== "running" || remaining > 0) return;
    const timer = window.setTimeout(complete, 0);
    return () => window.clearTimeout(timer);
  }, [complete, phase, remaining]);

  useEffect(() => {
    if (phase !== "running") return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [phase]);

  useEffect(() => {
    if (phase !== "running" || !strict) return;
    function onFullscreenChange() {
      if (document.fullscreenElement) {
        setFullscreenActive(true);
        setShowReenter(false);
        return;
      }
      setFullscreenActive(false);
      if (intentionalExitRef.current) return;
      reportViolation();
      void enterFullscreen().then((entered) => {
        if (!entered) setShowReenter(true);
      });
    }
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, [enterFullscreen, phase, reportViolation, strict]);

  useEffect(() => {
    if (phase !== "running" || !strict) return;
    let clearTimer: number | undefined;
    function onVisibility() {
      if (document.visibilityState === "hidden") {
        if (clearTimer !== undefined) window.clearTimeout(clearTimer);
        reportViolation();
      } else {
        if (clearTimer !== undefined) window.clearTimeout(clearTimer);
        clearTimer = window.setTimeout(() => setCallout(null), 3000);
        if (!document.fullscreenElement) setShowReenter(true);
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (clearTimer !== undefined) window.clearTimeout(clearTimer);
    };
  }, [phase, reportViolation, strict]);

  useEffect(() => {
    if (phase !== "running" || !strict) return;
    function onKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      const shortcut = ["i", "j", "c"].includes(key);
      const blocked =
        key === "f11" ||
        key === "f12" ||
        ((event.ctrlKey || event.metaKey) && event.shiftKey && shortcut) ||
        (event.metaKey && event.altKey && shortcut) ||
        (event.ctrlKey && !event.metaKey && key === "u");
      if (!blocked) return;
      if (event.cancelable) event.preventDefault();
      reportViolation();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, reportViolation, strict]);

  useEffect(() => {
    if (phase !== "running" || !strict) return;
    let blurTimer: number | undefined;
    function onBlur() {
      if (blurTimer !== undefined) window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(() => {
        if (document.hasFocus()) return;
        reportViolation();
      }, 800);
    }
    function onFocus() {
      if (blurTimer !== undefined) window.clearTimeout(blurTimer);
      blurTimer = undefined;
    }
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      if (blurTimer !== undefined) window.clearTimeout(blurTimer);
    };
  }, [phase, reportViolation, strict]);

  async function start() {
    resetGuard();
    startedAtRef.current = new Date().toISOString();
    setRemaining(minutes * 60);
    setPhase("running");
    setLast(null);
    setFullscreenActive(false);
    if (strict) {
      const entered = await enterFullscreen();
      if (!entered) setShowReenter(true);
    }
  }

  function stop() {
    intentionalExitRef.current = true;
    if (phase === "running") {
      recordFocus({
        id: `focus-${Date.now().toString(36)}`,
        startedAt: startedAtRef.current ?? new Date().toISOString(),
        minutes: Math.max(0, Math.round((minutes * 60 - remaining) / 60)),
        task: task.trim() || "Focus session",
        strict,
        completed: false,
        violations: violationRef.current,
      });
      startedAtRef.current = null;
    }
    setPhase("idle");
    setRemaining(minutes * 60);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
  }

  const aura = focusAuras.find((item) => item.id === focusAura) ?? focusAuras[0];
  const todayKey = mounted ? dateKey() : "";
  const todaySessions = focusSessions.filter((session) => dateKey(new Date(session.startedAt)) === todayKey);
  const todayMinutes = todaySessions.reduce((sum, session) => sum + session.minutes, 0);
  const totalMinutes = focusSessions.reduce((sum, session) => sum + session.minutes, 0);

  if (!mounted) return <PageLoader label="Focus timer set ho raha hai" />;

  return (
    <div ref={shellRef} className={cn(phase === "running" && "fixed inset-0 z-[70] overflow-y-auto px-4 py-6 sm:px-8", phase === "running" && aura.shell)}>
      {phase === "running" ? (
        <div className="relative mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center text-center">
          <div className={cn("pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br", aura.glow)} aria-hidden="true" />
          <p className="mono-label text-lime">Focus mode</p>
          <p className="display mt-2 text-7xl tabular-nums sm:text-9xl">{formatClock(remaining)}</p>
          <p className="mt-3 max-w-md text-sm text-paper/55">{task || "One thing. No tabs."}</p>
          {callout ? (
            <div role="status" aria-live="polite" className="mt-5 w-full max-w-md rounded-xl border border-tangerine/40 bg-tangerine/10 px-3 py-2 text-left text-[11px] leading-relaxed text-tangerine">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <div>
                  <p>{callout}</p>
                  <p className="mt-1 text-[10px] opacity-80">
                    {violations} baar chhupne ki koshish
                  </p>
                </div>
              </div>
            </div>
          ) : null}
          <div className="mt-7 flex items-center gap-3">
            <Pet mood="focus" color={profile?.petColor ?? "lime"} size={110} className="hidden sm:block" />
            <Button onClick={complete} variant="outline" size="md">
              <Check className="h-4 w-4" /> Stop & log
            </Button>
            <Button onClick={stop} variant="ghost" size="md">
              Abort
            </Button>
          </div>
          {fullscreenActive ? (
            <p className="mt-3 text-[10px] text-paper/30">Fullscreen, tab switch, blur aur shortcuts par nazar hai</p>
          ) : null}
          {showReenter && strict ? (
            <Button
              onClick={() => {
                void enterFullscreen();
              }}
              variant="outline"
              size="md"
              className="mt-3 border-tangerine/50 text-tangerine"
            >
              <Maximize2 className="h-4 w-4" /> Wapas fullscreen mein aa
            </Button>
          ) : null}
          <p className="mt-6 max-w-sm text-[11px] leading-relaxed text-paper/25">
            Web tab, blur aur shortcuts pakad kar call out kar sakta hai; doosri apps hard-block nahi kar sakta.
            Native kiosk lock Android build ke saath.
          </p>
        </div>
      ) : (
        <div className="mx-auto max-w-4xl">
          <p className="mono-label text-lime">Focus</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Phone neeche. Kaam upar.</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            A timer that forces one task, logs the minutes and makes your pet insufferable when you finish.
          </p>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <section className="ink-card p-5">
              <p className="mono-label text-paper/35">Session length</p>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setMinutes(preset);
                      setRemaining(preset * 60);
                    }}
                    className={cn(
                      "rounded-2xl border py-3 text-center transition",
                      minutes === preset ? "border-lime bg-lime text-ink" : "border-line text-paper/60",
                    )}
                  >
                    <span className="block text-lg font-semibold">{preset}</span>
                    <span className="text-[9px] opacity-60">min</span>
                  </button>
                ))}
              </div>

              <label className="mt-5 block">
                <span className="text-xs text-paper/45">One task. Be specific.</span>
                <input
                  value={task}
                  onChange={(event) => setTask(event.target.value.slice(0, 80))}
                  placeholder="e.g. Rotational motion: 5 numericals"
                  className="mt-1.5 h-11 w-full rounded-2xl border border-line bg-ink px-4 text-sm outline-none focus:border-lime"
                />
              </label>

              <button
                type="button"
                onClick={() => setStrict(!strict)}
                className={cn(
                  "mt-4 flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition",
                  strict ? "border-lime bg-lime/10" : "border-line",
                )}
              >
                <span className="flex items-center gap-2 text-xs">
                  <ShieldCheck className={cn("h-4 w-4", strict ? "text-lime" : "text-paper/35")} />
                  Strict mode: fullscreen + tab/blur/shortcut callouts
                </span>
                <span className={cn("h-5 w-9 rounded-full p-0.5 transition", strict ? "bg-lime" : "bg-paper/15")}>
                  <span className={cn("block h-4 w-4 rounded-full bg-ink transition", strict && "translate-x-4")} />
                </span>
              </button>
              {strict ? (
                <p className="mt-2 text-[10px] leading-relaxed text-paper/30">
                  Tab switch, window blur ya dev shortcut dabate hi pet callout karega. Chhupne ki koshish count hoti hai.
                </p>
              ) : null}

              <div className="mt-4">
                <p className="mono-label text-paper/35">Focus aura</p>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {focusAuras.map((item) => {
                    const locked = item.id !== "ink" && !ownedUpgrades.includes("focus-aura");
                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={locked}
                        onClick={() => setFocusAura(item.id)}
                        className={cn(
                          "rounded-xl border px-2 py-2 text-[10px] transition",
                          focusAura === item.id ? "border-lime bg-lime text-ink font-semibold" : "border-line text-paper/45",
                          locked && "cursor-not-allowed opacity-35",
                        )}
                      >
                        {locked ? `Lock · ${item.label}` : item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button onClick={start} size="lg" className="mt-5 w-full">
                <Maximize2 className="h-4 w-4" /> Start {minutes}-minute focus
              </Button>
              {last ? (
                <p className="mt-3 rounded-xl border border-lime/25 bg-lime/5 px-3 py-2 text-[11px] text-lime">
                  {last.minutes} minutes done on “{last.task}”. +{last.minutes * 2} XP.
                </p>
              ) : null}
            </section>

            <div className="space-y-4">
              <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-mint p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C]">
                <span className="pointer-events-none absolute -right-3 -top-4 text-5xl opacity-20">🔥</span>
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-ink" />
                    <h2 className="text-sm font-bold">Focus stats</h2>
                  </div>
                  <span className="text-[11px] font-semibold text-ink/50">{totalMinutes} min lifetime</span>
                </div>
                <div className="relative mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border-2 border-ink/20 bg-paper/55 p-3">
                    <p className="mono-label text-ink/50">Today</p>
                    <p className="display mt-1 text-2xl">{todayMinutes}m</p>
                  </div>
                  <div className="rounded-2xl border-2 border-ink/20 bg-paper/55 p-3">
                    <p className="mono-label text-ink/50">Sessions</p>
                    <p className="display mt-1 text-2xl">{focusSessions.length}</p>
                  </div>
                </div>
                <div className="relative mt-4 flex items-center gap-3 rounded-2xl border border-ink/15 bg-paper/45 p-3">
                  <Pet mood={todayMinutes >= 25 ? "hype" : todayMinutes > 0 ? "happy" : "idle"} color={profile?.petColor ?? "lime"} size={64} float={false} />
                  <p className="text-[11px] font-medium leading-relaxed text-ink/60">
                    {todayMinutes >= 25
                      ? "Pet is doing bhangra. 25+ focused minutes."
                      : todayMinutes > 0
                        ? "Good. One more block and the pet stops judging."
                        : "Zero focus minutes. Pet is pretending to sleep."}
                  </p>
                </div>
              </section>

              <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-butter p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C]">
                <span className="pointer-events-none absolute -right-3 -top-4 text-5xl opacity-20">📋</span>
                <div className="relative flex items-center gap-2">
                  <Clock className="h-4 w-4 text-ink" />
                  <h2 className="text-sm font-bold">Today&apos;s blocks</h2>
                </div>
                {today ? (
                  <ul className="relative mt-3 space-y-2">
                    {today.blocks.map((block) => (
                      <li key={block.id}>
                        <button
                          type="button"
                          onClick={() => setTask(`${block.title}${block.subject ? ` · ${block.subject}` : ""}`)}
                          className="flex w-full items-center justify-between rounded-xl border-2 border-ink/20 bg-paper/55 px-3 py-2 text-left text-[11px] font-semibold text-ink/70 transition hover:border-ink"
                        >
                          <span className="truncate">{block.title}</span>
                          <span className="shrink-0 text-ink/45">{block.minutes}m</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="relative mt-3 text-xs font-medium text-ink/55">
                    No planner yet.{" "}
                    <Link href="/app/planner/setup" className="font-bold text-ink hover:underline">
                      Build one
                    </Link>
                    .
                  </p>
                )}
              </section>

              <div className="flex flex-wrap gap-2 text-[11px]">
                <Link href="/app/decide" className="rounded-full border border-line px-3 py-1.5 text-paper/45 hover:border-lime hover:text-lime">
                  <Zap className="mr-1 inline h-3 w-3" /> Decision simulator
                </Link>
                <Link href="/app/lectures" className="rounded-full border border-line px-3 py-1.5 text-paper/45 hover:border-lime hover:text-lime">
                  <Timer className="mr-1 inline h-3 w-3" /> Lectures
                </Link>
              </div>
            </div>
          </div>

          <section className="mt-5 ink-card p-5">
            <div className="flex items-center justify-between">
              <p className="mono-label text-paper/35">Recent sessions</p>
              <span className="text-[10px] text-paper/25">{formatNumber(focusSessions.length)} logged</span>
            </div>
            {focusSessions.length === 0 ? (
              <p className="mt-3 text-xs text-paper/30">Nothing yet. Start with 15 minutes.</p>
            ) : (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {focusSessions.slice(0, 8).map((session) => (
                  <li key={session.id} className="flex items-center justify-between rounded-xl border border-line px-3 py-2 text-[11px]">
                    <span className="truncate text-paper/55">{session.task}</span>
                    <span className="shrink-0 text-paper/30">
                      {session.minutes}m · {session.completed ? "done" : "aborted"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
