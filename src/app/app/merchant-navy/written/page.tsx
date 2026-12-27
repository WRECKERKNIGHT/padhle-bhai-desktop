"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, BarChart3, CheckCircle2, CircleAlert, ClipboardCheck, RotateCcw, Search, Send, Shuffle, Target } from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavySetupCard,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { askPet } from "@/components/practice/ask-pet";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import { VividStat, VividStatGrid } from "@/components/ui/vivid";
import { merchantNavyCompanies, merchantNavyWrittenQuestions } from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 12;

type DrillMode = "full" | "quick" | "custom";
type View = "test" | "result";

const modes: { id: DrillMode; label: string; size: number; note: string }[] = [
  { id: "full", label: "Full syllabus", size: 200, note: "200-question IMUCET-style mock" },
  { id: "quick", label: "Quick drill", size: 25, note: "25 mixed questions" },
  { id: "custom", label: "Custom", size: 50, note: "Choose count, topic, company" },
];

const customSizes = [25, 50, 100, 200];

function shuffle<T>(items: T[], seed: number) {
  const out = [...items];
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i -= 1) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickBalanced<T extends { topic: string }>(items: T[], size: number, seed: number) {
  if (items.length <= size) return shuffle(items, seed);
  const buckets = new Map<string, T[]>();
  for (const item of items) {
    const key = item.topic || "Mixed";
    const list = buckets.get(key) ?? [];
    list.push(item);
    buckets.set(key, list);
  }
  const keys = shuffle([...buckets.keys()], seed);
  const pools = new Map(keys.map((key, i) => [key, shuffle(buckets.get(key) ?? [], seed + i + 1)]));
  const out: T[] = [];
  while (out.length < size) {
    let added = false;
    for (const key of keys) {
      const pool = pools.get(key);
      const next = pool?.shift();
      if (!next) continue;
      out.push(next);
      added = true;
      if (out.length >= size) break;
    }
    if (!added) break;
  }
  return out;
}

function pickSession<T extends { topic: string }>(items: T[], size: number, seed: number, balanced: boolean) {
  if (balanced) return pickBalanced(items, size, seed);
  return shuffle(items, seed).slice(0, size);
}

function pct(value: number, total: number) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function MerchantNavyWrittenPageContent() {
  const mounted = useMounted();
  const searchParams = useSearchParams();
  const initialCompany = searchParams.get("company") ?? "All companies";
  const initialTopic = searchParams.get("topic") ?? "All";
  const [topic, setTopic] = useState(initialTopic);
  const [company, setCompany] = useState(initialCompany);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<DrillMode>(initialCompany !== "All companies" || initialTopic !== "All" ? "custom" : "quick");
  const [customSize, setCustomSize] = useState(50);
  const [seed, setSeed] = useState(1);
  const [page, setPage] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState(false);
  const [view, setView] = useState<View>("test");

  const writtenCompanies = useMemo(
    () => merchantNavyCompanies.filter((c) => (c.writtenQuestionCount ?? 0) > 0),
    [],
  );
  const topics = useMemo(
    () => ["All", ...Array.from(new Set(merchantNavyWrittenQuestions.map((item) => item.topic))).sort()],
    [],
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return merchantNavyWrittenQuestions.filter((item) => {
      if (mode === "custom" && topic !== "All" && item.topic !== topic) return false;
      if (mode === "custom" && company !== "All companies" && !item.companies?.includes(company)) return false;
      if (mode === "custom" && q && !item.question.toLowerCase().includes(q) && !item.options.some((o) => o.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [company, mode, query, topic]);
  const activeMode = modes.find((item) => item.id === mode) ?? modes[1];
  const sessionSize = mode === "custom" ? customSize : activeMode.size;
  const questions = useMemo(
    () => pickSession(filtered, sessionSize, seed, mode === "full"),
    [filtered, mode, seed, sessionSize],
  );

  const safeIndex = Math.min(index, Math.max(questions.length - 1, 0));
  const active = questions[safeIndex];
  const chosen = active ? answers[active.id] : undefined;
  const answeredCount = questions.filter((item) => answers[item.id] !== undefined).length;
  const keyedQuestions = questions.filter((item) => item.answer !== null);
  const keyedAnswered = keyedQuestions.filter((item) => answers[item.id] !== undefined);
  const correctCount = keyedQuestions.filter((item) => answers[item.id] === item.answer).length;
  const wrongCount = keyedAnswered.filter((item) => answers[item.id] !== item.answer).length;
  const skippedCount = questions.length - answeredCount;
  const accuracy = pct(correctCount, keyedAnswered.length);
  const scorePct = pct(correctCount, keyedQuestions.length);
  const totalPages = Math.max(1, Math.ceil(questions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageQuestions = questions.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const topicBreakdown = useMemo(() => {
    const map = new Map<string, { topic: string; total: number; keyed: number; correct: number; wrong: number; attempted: number }>();
    for (const item of questions) {
      const row = map.get(item.topic) ?? { topic: item.topic, total: 0, keyed: 0, correct: 0, wrong: 0, attempted: 0 };
      row.total += 1;
      if (item.answer !== null) row.keyed += 1;
      const ans = answers[item.id];
      if (ans !== undefined) {
        row.attempted += 1;
        if (item.answer !== null && ans === item.answer) row.correct += 1;
        if (item.answer !== null && ans !== item.answer) row.wrong += 1;
      }
      map.set(item.topic, row);
    }
    return [...map.values()].sort((a, b) => b.wrong - a.wrong || b.total - a.total);
  }, [answers, questions]);

  const weakTopics = topicBreakdown.filter((row) => row.wrong > 0).slice(0, 5);
  const reviewItems = questions.filter((item) => {
    const ans = answers[item.id];
    if (ans === undefined) return true;
    if (item.answer === null) return false;
    return ans !== item.answer;
  }).slice(0, 30);

  if (!mounted) return <PageLoader label="Mock test ready kar rahe hain" />;

  function resetSession(next?: { mode?: DrillMode; topic?: string; company?: string; query?: string; customSize?: number; newSeed?: boolean }) {
    if (next?.mode !== undefined) setMode(next.mode);
    if (next?.topic !== undefined) setTopic(next.topic);
    if (next?.company !== undefined) setCompany(next.company);
    if (next?.query !== undefined) setQuery(next.query);
    if (next?.customSize !== undefined) setCustomSize(next.customSize);
    if (next?.newSeed) setSeed((value) => value + 1);
    setAnswers({});
    setIndex(0);
    setPage(0);
    setRevealed(false);
    setView("test");
  }

  function jumpTo(itemIndex: number) {
    setIndex(itemIndex);
    setPage(Math.floor(itemIndex / PAGE_SIZE));
    setRevealed(answers[questions[itemIndex]?.id] !== undefined);
  }

  function choose(optionIndex: number) {
    if (!active || revealed || view === "result") return;
    setAnswers((current) => ({ ...current, [active.id]: optionIndex }));
    setRevealed(true);
  }

  function next() {
    if (!questions.length) return;
    const nextIndex = (safeIndex + 1) % questions.length;
    setIndex(nextIndex);
    setPage(Math.floor(nextIndex / PAGE_SIZE));
    setRevealed(answers[questions[nextIndex]?.id] !== undefined);
  }

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="Mock Test (IMU-CET)"
        title={
          <>
            Full syllabus. <span className="serif italic">Real check.</span>
          </>
        }
        body={`${merchantNavyWrittenQuestions.length.toLocaleString("en-IN")} MCQs in the bank. Take a full IMUCET-style mock or build a custom drill, then see where you actually lost marks.`}
        actions={
          <>
            <ButtonLink href="/app/merchant-navy/study" variant="outline" size="md">
              Study guide
            </ButtonLink>
            <ButtonLink href="/app/merchant-navy" size="md">
              Control room
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/written" />

      <VividStatGrid className="mt-6">
        <VividStat tone="lime" icon={ClipboardCheck} value={`${answeredCount}/${questions.length}`} label="Answered" hint={activeMode.label} />
        <VividStat tone="sky" icon={CheckCircle2} value={`${correctCount}`} label="Correct" hint={`${keyedQuestions.length} keyed`} />
        <VividStat tone="tangerine" icon={Target} value={`${accuracy}%`} label="Accuracy" hint="Answered keyed Qs" />
        <VividStat tone="berry" icon={BarChart3} value={`${scorePct}%`} label="Score" hint={`${wrongCount} wrong / ${skippedCount} skipped`} />
      </VividStatGrid>

      <section className="ink-card mt-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mono-label text-lime">Choose your mock</p>
            <h2 className="display text-2xl">{questions.length} questions in this test</h2>
            <p className="mt-1 text-xs text-paper/45">{filtered.length.toLocaleString("en-IN")} matching questions in the bank. Full syllabus picks a balanced mix.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => resetSession({ newSeed: true })} variant="outline" size="sm">
              <Shuffle className="h-3.5 w-3.5" /> New set
            </Button>
            <Button onClick={() => resetSession()} variant="ghost" size="sm" disabled={!answeredCount && view === "test"}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </Button>
            {view === "test" ? (
              <Button onClick={() => setView("result")} variant="primary" size="sm" disabled={answeredCount === 0}>
                Submit test
              </Button>
            ) : (
              <Button onClick={() => setView("test")} variant="outline" size="sm">
                Back to test
              </Button>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => resetSession({ mode: item.id, topic: item.id === "full" ? "All" : topic, company: item.id === "full" ? "All companies" : company })}
              aria-pressed={mode === item.id}
              className={cn(
                "rounded-2xl border p-3 text-left transition",
                mode === item.id ? "border-lime bg-lime/10" : "border-line hover:border-lime/50",
              )}
            >
              <p className="text-sm font-bold text-paper">{item.label}</p>
              <p className="mt-1 text-[11px] text-paper/45">{item.note}</p>
            </button>
          ))}
        </div>

        {mode === "custom" ? (
          <div className="mt-4 grid gap-3 md:grid-cols-[1fr_220px_220px]">
            <label className="relative block">
              <span className="sr-only">Search questions</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/35" />
              <input
                type="search"
                value={query}
                onChange={(event) => resetSession({ query: event.target.value, mode: "custom" })}
                placeholder="Search concept, company term, or option..."
                className="min-h-11 w-full rounded-xl border border-line bg-ink-2 pl-10 pr-4 text-sm text-paper placeholder:text-paper/30 focus:border-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
              />
            </label>
            <label className="block">
              <span className="sr-only">Question count</span>
              <select
                value={customSize}
                onChange={(event) => resetSession({ customSize: Number(event.target.value), mode: "custom" })}
                className="min-h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-sm text-paper focus:border-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
              >
                {customSizes.map((size) => <option key={size} value={size}>{size} questions</option>)}
              </select>
            </label>
            <label className="block">
              <span className="sr-only">Filter by company</span>
              <select
                value={company}
                onChange={(event) => resetSession({ company: event.target.value, mode: "custom" })}
                className="min-h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-sm text-paper focus:border-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
              >
                <option value="All companies">All companies ({writtenCompanies.length} packs)</option>
                {writtenCompanies.map((c) => (
                  <option key={c.id} value={c.shortName}>{c.shortName} ({c.writtenQuestionCount})</option>
                ))}
              </select>
            </label>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-line bg-ink-2 p-4 text-xs text-paper/55">
            {mode === "full"
              ? "Full syllabus mode mixes topics across the bank for an IMUCET-style paper. Use Custom when you want one topic or one company pack."
              : "Quick drill gives a short mixed set. Switch to Full syllabus for a 200-question mock or Custom for topic/company practice."}
          </div>
        )}

        {mode === "custom" ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {topics.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => resetSession({ topic: item, mode: "custom" })}
                aria-pressed={topic === item}
                className={cn(
                  "min-h-10 rounded-full border px-3.5 text-[11px] font-semibold transition",
                  topic === item ? "border-lime bg-lime text-ink" : "border-line text-paper/45 hover:border-lime/50 hover:text-paper",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        ) : null}
      </section>

      {view === "result" ? (
        <section className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="ink-card p-5 sm:p-6">
            <p className="mono-label text-lime">Mock analysis</p>
            <h2 className="display mt-2 text-3xl">Your test report</h2>
            <p className="mt-2 text-sm text-paper/55">Score is counted on questions with a verified answer key. PET-check questions stay separate.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-ink-2 p-4">
                <p className="mono-label text-paper/35">Score</p>
                <p className="mt-2 text-3xl font-black text-lime">{correctCount}/{keyedQuestions.length}</p>
                <p className="mt-1 text-xs text-paper/45">{scorePct}% on keyed questions</p>
              </div>
              <div className="rounded-2xl border border-line bg-ink-2 p-4">
                <p className="mono-label text-paper/35">Accuracy</p>
                <p className="mt-2 text-3xl font-black text-sky">{accuracy}%</p>
                <p className="mt-1 text-xs text-paper/45">{keyedAnswered.length} keyed questions attempted</p>
              </div>
              <div className="rounded-2xl border border-line bg-ink-2 p-4">
                <p className="mono-label text-paper/35">Attempted</p>
                <p className="mt-2 text-3xl font-black text-paper">{answeredCount}/{questions.length}</p>
                <p className="mt-1 text-xs text-paper/45">{skippedCount} skipped</p>
              </div>
              <div className="rounded-2xl border border-line bg-ink-2 p-4">
                <p className="mono-label text-paper/35">Needs review</p>
                <p className="mt-2 text-3xl font-black text-berry">{wrongCount + skippedCount}</p>
                <p className="mt-1 text-xs text-paper/45">{wrongCount} wrong, {skippedCount} skipped</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="mono-label text-paper/35">Topic breakdown</p>
              <div className="mt-3 space-y-2">
                {topicBreakdown.slice(0, 10).map((row) => (
                  <div key={row.topic} className="rounded-xl border border-line bg-ink-2 p-3">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-semibold text-paper">{row.topic}</span>
                      <span className="text-paper/45">{row.correct}/{row.keyed || row.total} correct ? {row.wrong} wrong</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper/10">
                      <div className="h-full rounded-full bg-lime" style={{ width: `${pct(row.correct, row.keyed || row.total)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="ink-card p-5">
              <p className="mono-label text-berry">Weak areas first</p>
              <div className="mt-3 space-y-2">
                {weakTopics.length ? weakTopics.map((row) => (
                  <div key={row.topic} className="flex items-center justify-between rounded-xl border border-line bg-ink-2 px-3 py-2 text-xs">
                    <span className="text-paper/75">{row.topic}</span>
                    <span className="font-semibold text-berry">{row.wrong} wrong</span>
                  </div>
                )) : <p className="text-sm text-paper/55">No wrong keyed answers in this set. Try a bigger full-syllabus mock.</p>}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={() => resetSession({ newSeed: true })} size="sm">New mock</Button>
                <Button onClick={() => resetSession({ mode: "custom", topic: weakTopics[0]?.topic ?? "All" })} variant="outline" size="sm" disabled={!weakTopics[0]}>Practice weak topic</Button>
              </div>
            </div>

            <div className="ink-card p-5">
              <p className="mono-label text-sky">Review queue</p>
              <div className="mt-3 space-y-2">
                {reviewItems.length ? reviewItems.map((item, i) => {
                  const ans = answers[item.id];
                  return (
                    <button key={item.id} type="button" onClick={() => { const idx = questions.findIndex((q) => q.id === item.id); jumpTo(idx >= 0 ? idx : 0); setView("test"); }} className="w-full rounded-xl border border-line bg-ink-2 p-3 text-left transition hover:border-lime/50">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-paper/35">{item.topic} ? {ans === undefined ? "Skipped" : "Wrong"}</p>
                      <p className="mt-1 text-xs text-paper/75">{i + 1}. {item.question}</p>
                    </button>
                  );
                }) : <p className="text-sm text-paper/55">Nothing to review.</p>}
              </div>
            </div>
          </div>
        </section>
      ) : active ? (
        <section className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <div className="ink-card p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="mono-label text-sky">
                    {active.topic} ? {safeIndex + 1}/{questions.length}
                  </p>
                  <h2 className="display mt-2 text-2xl leading-snug sm:text-3xl">{active.question}</h2>
                </div>
                <span className="shrink-0 rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/35">
                  {active.answer === null ? "PET check" : "1 mark"}
                </span>
              </div>
              {active.companies?.length ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {active.companies.slice(0, 5).map((c) => (
                    <span key={c} className="rounded-full border border-line px-2 py-0.5 text-[10px] text-paper/45">{c}</span>
                  ))}
                  {active.companies.length > 5 ? (
                    <span className="rounded-full border border-line px-2 py-0.5 text-[10px] text-paper/35">+{active.companies.length - 5} more</span>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-6 space-y-2">
                {active.options.map((option, optionIndex) => {
                  const isAnswer = optionIndex === active.answer;
                  const isChosen = chosen === optionIndex;
                  const stateClass = revealed
                    ? active.answer !== null && isAnswer
                      ? "border-lime bg-lime/15 text-paper"
                      : isChosen
                        ? active.answer !== null
                          ? "border-berry bg-berry/10 text-paper"
                          : "border-sky bg-sky/10 text-paper"
                        : "border-line text-paper/25"
                    : "border-line text-paper/55 hover:border-lime/50 hover:text-paper";
                  return (
                    <button
                      key={`${option}-${optionIndex}`}
                      type="button"
                      onClick={() => choose(optionIndex)}
                      disabled={revealed}
                      aria-pressed={isChosen}
                      className={cn(
                        "flex min-h-14 w-full items-center gap-3 rounded-xl border px-4 text-left text-sm transition",
                        stateClass,
                      )}
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-current text-[10px] font-bold">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span className="flex-1">{option}</span>
                      {revealed && active.answer !== null && isAnswer ? <CheckCircle2 className="h-4 w-4 shrink-0 text-lime" /> : null}
                      {revealed && active.answer !== null && isChosen && !isAnswer ? <CircleAlert className="h-4 w-4 shrink-0 text-berry" /> : null}
                    </button>
                  );
                })}
              </div>

              {revealed ? (
                <div className={cn("mt-5 rounded-2xl border p-4", active.answer !== null && chosen === active.answer ? "border-lime/40 bg-lime/10" : "border-sky/40 bg-sky/10")}>
                  <p className="text-xs font-bold">
                    {active.answer === null
                      ? "No verified answer key in the source pack. Ask PET to check your method."
                      : chosen === active.answer
                        ? "Correct. Lock it in."
                        : `Not quite. Answer: ${String.fromCharCode(65 + active.answer)}.`}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-paper/55">{active.explanation}</p>
                </div>
              ) : null}

              <div className="mt-5 flex flex-wrap gap-2">
                <Button onClick={next} variant={revealed ? "primary" : "outline"} size="md" disabled={questions.length < 2}>
                  {revealed ? "Next question" : "Skip for now"} <ArrowRight className="h-4 w-4" />
                </Button>
                <Button onClick={() => setView("result")} variant="primary" size="md">
                  Finish & analyse
                </Button>
                <Button
                  onClick={() =>
                    askPet({
                      prompt: active.petPrompt,
                      subject: "Merchant Navy",
                      topic: active.topic,
                      options: active.options,
                    })
                  }
                  variant="ghost"
                  size="md"
                >
                  Ask PET <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <section className="ink-card p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="mono-label text-lime">Question navigator</p>
                <p className="text-[11px] text-paper/30">Page {safePage + 1} of {totalPages}</p>
              </div>
              <div className="mt-3 grid grid-cols-6 gap-2 sm:grid-cols-12">
                {pageQuestions.map((item, offset) => {
                  const itemIndex = safePage * PAGE_SIZE + offset;
                  const value = answers[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jumpTo(itemIndex)}
                      aria-current={itemIndex === safeIndex ? "true" : undefined}
                      className={cn(
                        "grid h-9 place-items-center rounded-lg border text-[10px] font-bold transition",
                        itemIndex === safeIndex ? "border-lime ring-2 ring-lime/50" : "border-line",
                        value === undefined
                          ? "text-paper/30 hover:border-lime/40"
                          : item.answer === null
                            ? "bg-sky/15 text-sky"
                            : value === item.answer
                              ? "border-lime bg-lime text-ink"
                              : "border-berry bg-berry/15 text-berry",
                      )}
                      aria-label={`Question ${itemIndex + 1}: ${value === undefined ? "unanswered" : item.answer === null ? "attempted, PET check" : value === item.answer ? "correct" : "wrong"}`}
                    >
                      {itemIndex + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <Button size="sm" variant="outline" onClick={() => { const p = Math.max(0, safePage - 1); setPage(p); setIndex(p * PAGE_SIZE); setRevealed(answers[questions[p * PAGE_SIZE]?.id] !== undefined); }} disabled={safePage === 0}>
                  Previous
                </Button>
                <Button size="sm" variant="outline" onClick={() => { const p = Math.min(totalPages - 1, safePage + 1); setPage(p); setIndex(p * PAGE_SIZE); setRevealed(answers[questions[p * PAGE_SIZE]?.id] !== undefined); }} disabled={safePage >= totalPages - 1}>
                  Next page <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </section>
          </div>

          <div className="space-y-4">
            <MerchantNavyPetGuide
              title="No key? Ask PET."
              body="Some source questions have no verified key. Solve the concept, then let PET check your reasoning."
              prompt={active.petPrompt}
              actions={[
                { label: "Explain simply", prompt: `Explain this simply: ${active.question}` },
                { label: "Check my option", prompt: `Check my reasoning for: ${active.question}` },
              ]}
              tone="berry"
            />
            <MerchantNavySetupCard compact />
          </div>
        </section>
      ) : (
        <section className="ink-card mt-6 p-8 text-center">
          <p className="display text-2xl">No questions in this filter.</p>
          <p className="mt-2 text-xs text-paper/40">Clear the search or pick another filter.</p>
        </section>
      )}
    </div>
  );
}

export default function MerchantNavyWrittenPage() {
  return (
    <Suspense fallback={<PageLoader label="Mock test khul raha hai" />}>
      <MerchantNavyWrittenPageContent />
    </Suspense>
  );
}
