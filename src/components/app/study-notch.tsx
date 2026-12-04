"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Flame,
  ListTodo,
  Music2,
  Play,
  Plus,
  Target,
  Timer,
  X,
} from "lucide-react";
import { Pet } from "@/components/pet/pet";
import { isTauriDesktop } from "@/lib/native/platform";
import { petAccessoryFromActivity, petMoodFromActivity } from "@/lib/pet-mood";
import { planForToday } from "@/lib/planner";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn, dateKey } from "@/lib/utils";

const STORAGE_KEY = "padhle:coucou-notch-todos";

type NotchTodo = {
  id: string;
  text: string;
  done: boolean;
};

const studySongs = [
  {
    title: "Rain + piano",
    note: "No lyrics · long session",
    href: "https://www.youtube.com/results?search_query=rain+piano+study+music",
  },
  {
    title: "Lo-fi study beats",
    note: "Low volume · revision",
    href: "https://www.youtube.com/results?search_query=lofi+study+beats",
  },
  {
    title: "Indian instrumental focus",
    note: "Flute and strings",
    href: "https://www.youtube.com/results?search_query=indian+instrumental+study+music",
  },
];

const miniApps = [
  { href: "/app/study", label: "Shelf", icon: BookOpenCheck },
  { href: "/app/focus", label: "Focus", icon: Timer },
  { href: "/app/practice", label: "Practice", icon: Target },
  { href: "/mini", label: "Mini", icon: Play },
];

function readTodos(): NotchTodo[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is NotchTodo =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as NotchTodo).id === "string" &&
          typeof (item as NotchTodo).text === "string" &&
          typeof (item as NotchTodo).done === "boolean",
      )
      .slice(0, 8);
  } catch {
    return [];
  }
}

export function StudyNotch() {
  const mounted = useMounted();
  const reduce = useReducedMotion();
  const desktop = mounted && isTauriDesktop();
  const profile = useStore((state) => state.profile);
  const streak = useStore((state) => state.streak);
  const planner = useStore((state) => state.planner);
  const mistakes = useStore((state) => state.mistakes);
  const focusSessions = useStore((state) => state.focusSessions);
  const mockResults = useStore((state) => state.mockResults);

  const [open, setOpen] = useState(false);
  const [todos, setTodos] = useState<NotchTodo[]>(() =>
    typeof window === "undefined" ? [] : readTodos(),
  );
  const [draft, setDraft] = useState("");
  const shellRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const today = mounted ? planForToday(planner) : null;
  const todayBlocks = today?.blocks.filter((block) => block.kind !== "rest") ?? [];
  const planDone = todayBlocks.filter((block) => block.done).length;
  const planDoneRatio = todayBlocks.length ? planDone / todayBlocks.length : 0;
  const nextBlock = todayBlocks.find((block) => !block.done);
  const focusMinutesToday = focusSessions
    .filter((session) => (mounted ? dateKey(new Date(session.startedAt)) === dateKey() : false))
    .reduce((sum, session) => sum + session.minutes, 0);
  const activity = {
    focusMinutesToday,
    planDoneRatio,
    streak,
    mistakesOpen: mistakes.length,
    lastMockScore: mockResults[0]?.score ?? null,
  };
  const mood = petMoodFromActivity(activity);
  const accessory = petAccessoryFromActivity(activity);
  const resolvedAccessory =
    profile?.petAccessory && profile.petAccessory !== "auto" ? profile.petAccessory : accessory;
  const openTodos = todos.filter((todo) => !todo.done).length;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Storage can be unavailable in private windows; the notch still works for this session.
    }
  }, [todos]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (shellRef.current && !shellRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  if (!desktop) return null;

  function addTodo() {
    const text = draft.trim();
    if (!text) return;
    setTodos((items) => [
      { id: `todo-${Date.now().toString(36)}`, text: text.slice(0, 80), done: false },
      ...items,
    ].slice(0, 8));
    setDraft("");
    inputRef.current?.focus();
  }

  function toggleTodo(id: string) {
    setTodos((items) => items.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)));
  }

  function clearDone() {
    setTodos((items) => items.filter((todo) => !todo.done));
  }

  return (
    <div
      ref={shellRef}
      className="fixed left-1/2 top-[4.25rem] z-[45] hidden -translate-x-1/2 lg:block"
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
        className={cn(
          "overflow-hidden rounded-[1.55rem] border border-paper/15 bg-ink/95 shadow-[0_22px_65px_rgba(0,0,0,0.55)] backdrop-blur-xl",
          open ? "w-[600px]" : "w-[380px]",
        )}
      >
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="coucou-notch-panel"
          className="flex min-h-[52px] w-full items-center gap-3 px-3 text-left transition hover:bg-paper/[0.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lime"
        >
          <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lime/10">
            <Pet
              mood={mood}
              color={profile?.petColor ?? "lime"}
              kind={profile?.petKind ?? "blob"}
              accessory={resolvedAccessory}
              size={34}
              float={false}
              name={profile?.petName ?? "Bhai"}
            />
            <span className="absolute -right-0.5 top-0 h-2.5 w-2.5 rounded-full border-2 border-ink bg-lime" />
          </span>

          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <span className="text-[12px] font-semibold text-paper/85">Coucou</span>
              <span className="rounded-full border border-line px-1.5 py-0.5 text-[8px] uppercase tracking-[0.14em] text-paper/30">
                study notch
              </span>
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-paper/35">
              {nextBlock ? `Next: ${nextBlock.title}` : openTodos ? `${openTodos} task${openTodos === 1 ? "" : "s"} waiting` : "Shelf kholo, ek chapter uthao."}
            </span>
          </span>

          <span className="flex shrink-0 items-center gap-2 text-[10px] text-paper/40">
            <span className="flex items-center gap-1">
              <Flame className="h-3 w-3 text-lime" /> {streak}
            </span>
            {openTodos ? (
              <span className="flex items-center gap-1">
                <ListTodo className="h-3 w-3 text-tangerine" /> {openTodos}
              </span>
            ) : null}
            {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              id="coucou-notch-panel"
              key="panel"
              initial={reduce ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={reduce ? undefined : { height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
              className="overflow-hidden border-t border-line"
            >
              <div className="p-3.5">
                <div className="flex items-start justify-between gap-3 rounded-2xl border border-lime/15 bg-lime/[0.055] px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="mono-label text-lime/70">Coucou check-in · {profile?.petName ?? "bhai"}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-paper/50">
                      {nextBlock
                        ? `Next up: ${nextBlock.title}. ${nextBlock.minutes} min. Chhota shuru, phir momentum.`
                        : "Plan clear hai. Ek chapter revise karo ya notch task finish karo."}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-line bg-ink px-2 py-1 text-[9px] text-paper/40">
                    {focusMinutesToday} focus min
                  </span>
                </div>

                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr]">
                  <section className="rounded-2xl border border-line bg-ink-2 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="mono-label text-paper/30">Notch tasks</p>
                        <p className="mt-0.5 text-[9px] text-paper/25">Tiny things, out of your head.</p>
                      </div>
                      {todos.some((todo) => todo.done) ? (
                        <button
                          type="button"
                          onClick={clearDone}
                          className="text-[9px] text-paper/30 transition hover:text-lime"
                        >
                          Clear done
                        </button>
                      ) : null}
                    </div>

                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        addTodo();
                      }}
                      className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-line bg-ink px-2"
                    >
                      <Plus className="h-3 w-3 shrink-0 text-lime" />
                      <input
                        ref={inputRef}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder="Add a 10-minute task"
                        maxLength={80}
                        className="h-9 min-w-0 flex-1 bg-transparent text-[10px] text-paper outline-none placeholder:text-paper/20"
                      />
                      <button
                        type="submit"
                        disabled={!draft.trim()}
                        className="rounded-full bg-lime px-2.5 py-1 text-[9px] font-bold text-ink disabled:opacity-30"
                      >
                        Add
                      </button>
                    </form>

                    <div className="mt-2 max-h-36 space-y-1 overflow-y-auto pr-0.5">
                      {todos.length ? (
                        todos.map((todo) => (
                          <div key={todo.id} className="group flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-paper/[0.04]">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={todo.done}
                              onClick={() => toggleTodo(todo.id)}
                              className={cn(
                                "grid h-4 w-4 shrink-0 place-items-center rounded border transition",
                                todo.done ? "border-lime bg-lime text-ink" : "border-paper/20 text-transparent hover:border-lime/60",
                              )}
                            >
                              <Check className="h-2.5 w-2.5" />
                            </button>
                            <span className={cn("min-w-0 flex-1 truncate text-[10px]", todo.done ? "text-paper/25 line-through" : "text-paper/60")}>
                              {todo.text}
                            </span>
                            <button
                              type="button"
                              onClick={() => setTodos((items) => items.filter((item) => item.id !== todo.id))}
                              aria-label={`Remove ${todo.text}`}
                              className="text-paper/15 opacity-0 transition hover:text-tangerine group-hover:opacity-100"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-xl border border-dashed border-line px-3 py-4 text-center">
                          <p className="text-[10px] text-paper/35">No task. Add one small next step.</p>
                        </div>
                      )}
                    </div>
                  </section>

                  <section className="rounded-2xl border border-line bg-ink-2 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="mono-label text-paper/30">Study songs</p>
                        <p className="mt-0.5 text-[9px] text-paper/25">No lyrics. No bundled audio.</p>
                      </div>
                      <Music2 className="h-3.5 w-3.5 text-lime/60" />
                    </div>
                    <div className="mt-2.5 space-y-1.5">
                      {studySongs.map((song) => (
                        <a
                          key={song.title}
                          href={song.href}
                          target="_blank"
                          rel="noreferrer"
                          className="group flex items-center gap-2 rounded-xl border border-line bg-ink px-2.5 py-2 transition hover:border-lime/35 hover:bg-lime/[0.04]"
                        >
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lime/10 text-lime">
                            <Play className="h-2.5 w-2.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[10px] font-semibold text-paper/70">{song.title}</span>
                            <span className="block truncate text-[8px] text-paper/25">{song.note}</span>
                          </span>
                          <ArrowUpRight className="h-3 w-3 shrink-0 text-paper/20 transition group-hover:text-lime" />
                        </a>
                      ))}
                    </div>
                    <Link
                      href="/app/focus"
                      className="mt-2 flex items-center justify-between rounded-xl border border-dashed border-line px-2.5 py-2 text-[9px] text-paper/35 transition hover:border-lime/30 hover:text-lime"
                    >
                      Start a focus session <ArrowRight className="h-3 w-3" />
                    </Link>
                  </section>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                  {miniApps.map((app) => {
                    const Icon = app.icon;
                    return (
                      <Link
                        key={app.href}
                        href={app.href}
                        className="flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-line text-[10px] font-semibold text-paper/45 transition hover:border-lime/35 hover:text-lime"
                      >
                        <Icon className="h-3 w-3" /> {app.label}
                      </Link>
                    );
                  })}
                </div>

                <p className="mt-2 text-center text-[8px] leading-relaxed text-paper/20">
                  Coucou stays on the desktop app. Music opens in your browser.
                </p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
