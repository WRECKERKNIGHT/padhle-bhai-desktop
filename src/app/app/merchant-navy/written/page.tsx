"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, CircleAlert, ClipboardCheck, RotateCcw, Search, Send, Shuffle } from "lucide-react";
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

type DrillMode = "quick" | "company" | "topic" | "all";

const modes: { id: DrillMode; label: string; size: number; note: string }[] = [
  { id: "quick", label: "Quick drill", size: 20, note: "20 mixed questions" },
  { id: "company", label: "Company pack", size: 30, note: "30 from selected company" },
  { id: "topic", label: "Topic drill", size: 25, note: "25 from one topic" },
  { id: "all", label: "Browse bank", size: Number.MAX_SAFE_INTEGER, note: "All matches, 12 per page" },
];

function pickSession<T>(items: T[], size: number, seed: number) {
  if (items.length <= size) return items;
  const out = [...items];
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i -= 1) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.slice(0, size);
}

function MerchantNavyWrittenPageContent() {
  const mounted = useMounted();
  const searchParams = useSearchParams();
  const initialCompany = searchParams.get("company") ?? "All companies";
  const initialTopic = searchParams.get("topic") ?? "All";
  const [topic, setTopic] = useState(initialTopic);
  const [company, setCompany] = useState(initialCompany);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<DrillMode>(initialCompany !== "All companies" ? "company" : initialTopic !== "All" ? "topic" : "quick");
  const [seed, setSeed] = useState(1);
  const [page, setPage] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState(false);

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
      if (topic !== "All" && item.topic !== topic) return false;
      if (company !== "All companies" && !item.companies?.includes(company)) return false;
      if (q && !item.question.toLowerCase().includes(q) && !item.options.some((o) => o.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [company, query, topic]);
  const activeMode = modes.find((item) => item.id === mode) ?? modes[0];
  const questions = useMemo(() => pickSession(filtered, activeMode.size, seed), [activeMode.size, filtered, seed]);

  const safeIndex = Math.min(index, Math.max(questions.length - 1, 0));
  const active = questions[safeIndex];
  const chosen = active ? answers[active.id] : undefined;
  const answeredCount = questions.filter((item) => answers[item.id] !== undefined).length;
  const keyedCount = questions.filter((item) => item.answer !== null).length;
  const correctCount = questions.filter((item) => item.answer !== null && answers[item.id] === item.answer).length;
  const accuracy = answeredCount && keyedCount ? Math.round((correctCount / Math.min(answeredCount, keyedCount)) * 100) : 0;
  const totalPages = Math.max(1, Math.ceil(questions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageQuestions = questions.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  if (!mounted) return <PageLoader label="Written drill ready kar rahe hain" />;

  function filterBy(next: { topic?: string; company?: string; query?: string; mode?: DrillMode }) {
    if (next.topic !== undefined) setTopic(next.topic);
    if (next.company !== undefined) setCompany(next.company);
    if (next.query !== undefined) setQuery(next.query);
    if (next.mode !== undefined) setMode(next.mode);
    setIndex(0);
    setPage(0);
    setRevealed(false);
  }

  function jumpTo(itemIndex: number) {
    setIndex(itemIndex);
    setPage(Math.floor(itemIndex / PAGE_SIZE));
    setRevealed(answers[questions[itemIndex]?.id] !== undefined);
  }

  function choose(optionIndex: number) {
    if (!active || revealed) return;
    setAnswers((current) => ({ ...current, [active.id]: optionIndex }));
    setRevealed(true);
  }

  function next() {
    if (!questions.length) return;
    const nextIndex = (safeIndex + 1) % questions.length;
    setIndex(nextIndex);
    setPage(Math.floor(nextIndex / PAGE_SIZE));
    setRevealed(false);
  }

  function reset() {
    setAnswers({});
    setIndex(0);
    setPage(0);
    setRevealed(false);
  }

  function newSession() {
    setSeed((value) => value + 1);
    reset();
  }

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="Written drill"
        title={
          <>
            Big bank. <span className="serif italic">Calm method.</span>
          </>
        }
        body={`${merchantNavyWrittenQuestions.length.toLocaleString("en-IN")} MCQs are here, but you never see them at once. Pick a small drill, solve one question at a time, then generate a fresh set.`}
        actions={
          <>
            <ButtonLink href="/app/merchant-navy/interview-prep" variant="outline" size="md">
              Interview prep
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
        <VividStat tone="sky" icon={CheckCircle2} value={`${correctCount}`} label="Correct" hint={`${keyedCount} with key`} />
        <VividStat tone="tangerine" icon={CircleAlert} value={`${accuracy}%`} label="Accuracy" hint="Keyed questions" />
      </VividStatGrid>

      <section className="ink-card mt-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mono-label text-lime">Start with one small drill</p>
            <h2 className="display text-2xl">{questions.length} questions in this session</h2>
            <p className="mt-1 text-xs text-paper/45">{filtered.length} matching questions in the bank. No need to touch them all today.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={newSession} variant="outline" size="sm">
              <Shuffle className="h-3.5 w-3.5" /> New set
            </Button>
            <Button onClick={reset} variant="ghost" size="sm" disabled={!answeredCount}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset answers
            </Button>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => filterBy({ mode: item.id })}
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

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_220px]">
          <label className="relative block">
            <span className="sr-only">Search written questions</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/35" />
            <input
              type="search"
              value={query}
              onChange={(event) => filterBy({ query: event.target.value })}
              placeholder="Search a concept, company term, or option..."
              className="min-h-11 w-full rounded-xl border border-line bg-ink-2 pl-10 pr-4 text-sm text-paper placeholder:text-paper/30 focus:border-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
            />
          </label>
          <label className="block">
            <span className="sr-only">Filter by company</span>
            <select
              value={company}
              onChange={(event) => filterBy({ company: event.target.value, mode: event.target.value === "All companies" ? "quick" : "company" })}
              className="min-h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-sm text-paper focus:border-lime focus:outline-none focus-visible:ring-2 focus-visible:ring-lime"
            >
              <option value="All companies">All companies ({writtenCompanies.length} packs)</option>
              {writtenCompanies.map((c) => (
                <option key={c.id} value={c.shortName}>{c.shortName} ({c.writtenQuestionCount})</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {topics.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => filterBy({ topic: item, mode: item === "All" ? mode : "topic" })}
              aria-pressed={topic === item}
              className={cn(
                "min-h-10 rounded-full border px-3.5 text-[11px] font-semibold transition",
                topic === item
                  ? "border-lime bg-lime text-ink"
                  : "border-line text-paper/45 hover:border-lime/50 hover:text-paper",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {active ? (
        <section className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4">
            <div className="ink-card p-4 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="mono-label text-sky">
                    {active.topic} • {safeIndex + 1}/{questions.length}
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
                <Button size="sm" variant="outline" onClick={() => { setPage(Math.max(0, safePage - 1)); setIndex(Math.max(0, (safePage - 1) * PAGE_SIZE)); setRevealed(false); }} disabled={safePage === 0}>
                  Previous
                </Button>
                <Button size="sm" variant="outline" onClick={() => { const p = Math.min(totalPages - 1, safePage + 1); setPage(p); setIndex(p * PAGE_SIZE); setRevealed(false); }} disabled={safePage >= totalPages - 1}>
                  Next page <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </section>
          </div>

          <div className="space-y-4">
            <MerchantNavyPetGuide
              title="No key? Ask PET."
              body="Company pack MCQs often come without an answer key. Solve the concept, then let PET check your reasoning."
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
          <p className="mt-2 text-xs text-paper/40">Clear the search or pick another company.</p>
        </section>
      )}
    </div>
  );
}

export default function MerchantNavyWrittenPage() {
  return (
    <Suspense fallback={<PageLoader label="Written bank khul rahi hai" />}>
      <MerchantNavyWrittenPageContent />
    </Suspense>
  );
}
