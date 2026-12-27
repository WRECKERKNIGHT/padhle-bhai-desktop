"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, CircleAlert, RotateCcw, Send, Shuffle, Sparkles } from "lucide-react";
import {
  MerchantNavyHeader,
  MerchantNavyPetGuide,
  MerchantNavySetupCard,
  MerchantNavyTabs,
} from "@/components/merchant-navy/merchant-navy-ui";
import { askPet } from "@/components/practice/ask-pet";
import { Button, ButtonLink } from "@/components/ui/button";
import { toneStyles, type Tone } from "@/lib/accents";
import type { InterviewRating } from "@/lib/interview";
import {
  loadMerchantNavyInterviewHistory,
  merchantNavyCompanies,
  merchantNavyInterviewQuestionsFor,
  saveMerchantNavyInterviewHistory,
  type MerchantNavyInterviewQuestion,
  type MerchantNavyInterviewRecord,
} from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

function scoreTone(score: number): Tone {
  if (score >= 8) return "lime";
  if (score >= 6) return "butter";
  return "berry";
}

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

export function MerchantNavyInterviewCoach() {
  const searchParams = useSearchParams();
  const companyParam = searchParams.get("company")?.trim() ?? "";
  const mounted = useMounted();
  const [company, setCompany] = useState(companyParam || "All companies");
  const [type, setType] = useState("All");
  const [selectedId, setSelectedId] = useState<string>("");
  const [answer, setAnswer] = useState("");
  const [rating, setRating] = useState<InterviewRating | null>(null);
  const [source, setSource] = useState<"ai" | "local" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [seed, setSeed] = useState(1);
  const [historyState, setHistoryState] = useState<MerchantNavyInterviewRecord[] | null>(null);
  const history = historyState ?? (mounted ? loadMerchantNavyInterviewHistory() : []);

  const byCompany = useMemo(() => merchantNavyInterviewQuestionsFor(company), [company]);
  const types = useMemo(() => ["All", ...Array.from(new Set(byCompany.map((item) => item.type)))], [byCompany]);
  const pool = useMemo(
    () => (type === "All" ? byCompany : byCompany.filter((item) => item.type === type)),
    [byCompany, type],
  );
  const questions = useMemo(() => pickSession(pool, 25, seed), [pool, seed]);
  const active: MerchantNavyInterviewQuestion | undefined =
    questions.find((item) => item.id === selectedId) ?? questions[0] ?? byCompany[0];
  const companyOptions = useMemo(() => ["All companies", ...merchantNavyCompanies.map((item) => item.shortName)], []);

  function resetAnswer() {
    setAnswer("");
    setRating(null);
    setSource(null);
    setError("");
  }

  async function rate() {
    if (!active || answer.trim().length < 10 || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/ai/interview/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: active.question,
          answer,
          modelAnswer: active.modelAnswer,
          keyPoints: active.keyPoints,
          hints: active.hints,
          mistakes: active.mistakes,
          company: active.company,
          followUp: active.followUp,
        }),
      });
      const payload = (await response.json()) as { rating?: InterviewRating; source?: "ai" | "local"; error?: string };
      if (!response.ok || !payload.rating) throw new Error(payload.error ?? "PET ne rate nahi kar paaya.");
      setRating(payload.rating);
      setSource(payload.source ?? "local");
      const record: MerchantNavyInterviewRecord = {
        id: `mn-${Date.now().toString(36)}`,
        question: active.question,
        answer: answer.trim().slice(0, 2000),
        score: payload.rating.score,
        verdict: payload.rating.verdict,
        strengths: payload.rating.strengths,
        gaps: payload.rating.gaps,
        correctedAnswer: payload.rating.correctedAnswer,
        followUp: payload.rating.followUp,
        at: new Date().toISOString(),
      };
      const next = [record, ...history].slice(0, 30);
      setHistoryState(next);
      saveMerchantNavyInterviewHistory(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "PET ne rate nahi kar paaya.");
    } finally {
      setBusy(false);
    }
  }

  function nextQuestion() {
    const index = questions.findIndex((item) => item.id === active?.id);
    const next = questions[(index + 1) % questions.length];
    setSelectedId(next?.id ?? "");
    resetAnswer();
  }

  function newSession() {
    setSeed((value) => value + 1);
    setSelectedId("");
    resetAnswer();
  }

  return (
    <div className="mx-auto max-w-6xl">
      <MerchantNavyHeader
        kicker="Mock interview"
        title={
          <>
            Say it before <span className="serif italic">the panel asks.</span>
          </>
        }
        body="Pick a company, answer out loud or type, then let PET rate the answer. You get a 25-question round from a much bigger bank so it stays focused."
        actions={
          <>
            <ButtonLink className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" href="/app/merchant-navy/interview-prep" variant="outline" size="md">
              Interview prep
            </ButtonLink>
            <ButtonLink className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" href="/app/merchant-navy/written" size="md">
              Mock Test (IMU-CET)
            </ButtonLink>
          </>
        }
      />
      <MerchantNavyTabs active="/app/merchant-navy/interview/mock" />

      {companyParam ? (
        <div className="ink-card mt-4 flex flex-col gap-2 border-sky/40 p-3 text-xs text-paper/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Company lane: <span className="font-semibold text-sky">{companyParam}</span>. Common questions are included with company-specific ones.
          </p>
          <ButtonLink className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" href="/app/merchant-navy/interview/mock" variant="ghost" size="sm">
            Clear lane
          </ButtonLink>
        </div>
      ) : null}

      <section className="ink-card mt-6 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <label className="block min-w-0 flex-1">
            <span className="mono-label text-paper/35">Company</span>
            <select
              value={company}
              onChange={(event) => {
                setCompany(event.target.value);
                setType("All");
                setSelectedId("");
                resetAnswer();
              }}
              className="mt-2 h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-sm text-paper outline-none focus:border-lime focus-visible:ring-2 focus-visible:ring-lime"
            >
              {companyOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            {types.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setType(item);
                  setSelectedId("");
                  resetAnswer();
                }}
                aria-pressed={type === item}
                className={cn(
                  "min-h-10 rounded-full border px-3.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tangerine",
                  type === item
                    ? "border-tangerine bg-tangerine text-ink"
                    : "border-line text-paper/45 hover:border-tangerine/60 hover:text-paper",
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-xs text-paper/45">Round: <span className="font-semibold text-paper/70">{questions.length}</span> questions from <span className="font-semibold text-paper/70">{pool.length}</span> matching this lane.</p>
          <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" onClick={newSession} variant="outline" size="sm">
            <Shuffle className="h-3.5 w-3.5" /> New round
          </Button>
        </div>
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="ink-card p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="mono-label text-lime">Question {questions.findIndex((item) => item.id === active?.id) + 1} of {questions.length}</p>
              <h2 className="display mt-1 text-3xl leading-tight">{active?.question ?? "No question found."}</h2>
            </div>
            <span className="rounded-full border border-line px-3 py-1 text-[10px] uppercase tracking-wider text-paper/40">
              {active?.difficulty ?? "—"} · {active?.type ?? "—"}
            </span>
          </div>

          {active ? (
            <>
              <p className="mt-3 text-xs leading-relaxed text-paper/45">{active.concept}</p>
              <div className="mt-5 rounded-2xl border border-line bg-paper/[0.03] p-4">
                <p className="mono-label text-sky">Answer frame</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {active.answerFrame.map((frame) => (
                    <span key={frame} className="rounded-full bg-paper/5 px-2.5 py-1 text-[10px] text-paper/50">
                      {frame}
                    </span>
                  ))}
                </div>
              </div>

              <label className="mt-5 block">
                <span className="mono-label text-paper/35">Your answer</span>
                <textarea
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value.slice(0, 4000))}
                  placeholder="Type the answer you would say in the interview..."
                  className="mt-2 h-44 w-full rounded-2xl border border-line bg-ink-2 p-4 text-sm leading-relaxed text-paper outline-none focus:border-lime focus-visible:ring-2 focus-visible:ring-lime"
                />
                <span className="mt-1 block text-right text-[10px] text-paper/25">{answer.trim().split(/\s+/).filter(Boolean).length} words</span>
              </label>

              {error ? (
                <p className="mt-3 flex items-start gap-2 rounded-xl border border-berry/40 bg-berry/10 p-3 text-xs text-berry">
                  <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" onClick={rate} disabled={busy || answer.trim().length < 10} size="md">
                  {busy ? "PET is reading..." : "Rate my answer"} <Send className="h-4 w-4" />
                </Button>
                <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" onClick={nextQuestion} variant="outline" size="md" disabled={questions.length < 2}>
                  Next question <ArrowRight className="h-4 w-4" />
                </Button>
                <Button className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime" onClick={resetAnswer} variant="ghost" size="md" disabled={!answer && !rating}>
                  <RotateCcw className="h-4 w-4" /> Reset
                </Button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => askPet({ prompt: `Give me hints for this Merchant Navy interview question: ${active.question}. Do not give the full answer.`, subject: "Merchant Navy" })}
                  className="min-h-10 rounded-full border border-line px-3.5 text-[11px] text-paper/50 transition hover:border-sky hover:text-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky"
                >
                  Give me hints
                </button>
                <button
                  type="button"
                  onClick={() => askPet({ prompt: `Rate my answer like a Merchant Navy sponsor interview panel: ${active.question}. My answer: ${answer.slice(0, 1200)}`, subject: "Merchant Navy" })}
                  className="min-h-10 rounded-full border border-line px-3.5 text-[11px] text-paper/50 transition hover:border-lime hover:text-lime focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime"
                >
                  Ask PET in chat
                </button>
              </div>

              <details className="mt-5 rounded-2xl border border-line p-4">
                <summary className="cursor-pointer text-xs font-semibold text-paper/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime">Show model answer and traps</summary>
                <p className="mt-3 text-xs leading-relaxed text-paper/60">{active.modelAnswer}</p>
                <p className="mt-3 mono-label text-berry">Common traps</p>
                <ul className="mt-2 space-y-1">
                  {active.mistakes.map((mistake) => (
                    <li key={mistake} className="text-xs leading-relaxed text-paper/45">• {mistake}</li>
                  ))}
                </ul>
                <p className="mt-3 mono-label text-lime">Follow-up</p>
                <p className="mt-1 text-xs text-paper/55">{active.followUp}</p>
              </details>
            </>
          ) : null}
        </section>

        <div className="space-y-4">
          {rating ? (
            <section className={cn("rounded-[1.5rem] border-2 border-ink p-5 text-ink", toneStyles[scoreTone(rating.score)].bg, toneStyles[scoreTone(rating.score)].solidShadow)}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="mono-label text-ink/55">PET rating · {source === "ai" ? "AI coach" : "offline coach"}</p>
                  <p className="display mt-1 text-4xl">{rating.score}<span className="text-2xl">/10</span></p>
                </div>
                <Sparkles className="h-7 w-7" />
              </div>
              <p className="mt-2 text-sm font-semibold">{rating.verdict}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-ink/20 bg-paper/45 p-3">
                  <p className="mono-label text-ink/50">Strengths</p>
                  {rating.strengths.map((item) => (
                    <p key={item} className="mt-1.5 flex gap-1.5 text-[11px] leading-relaxed">
                      <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0" /> {item}
                    </p>
                  ))}
                </div>
                <div className="rounded-xl border border-ink/20 bg-paper/45 p-3">
                  <p className="mono-label text-ink/50">Fix next</p>
                  {rating.gaps.map((item) => (
                    <p key={item} className="mt-1.5 flex gap-1.5 text-[11px] leading-relaxed">
                      <CircleAlert className="mt-0.5 h-3 w-3 shrink-0" /> {item}
                    </p>
                  ))}
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-ink/20 bg-paper/45 p-3">
                <p className="mono-label text-ink/50">Better version</p>
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed">{rating.correctedAnswer}</p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-ink/20 bg-paper/45 p-3">
                <p className="text-xs font-semibold">Next panel question: {rating.followUp}</p>
                <button
                  type="button"
                  onClick={() => askPet({ prompt: `Help me answer this follow-up: ${rating.followUp}`, subject: "Merchant Navy" })}
                  className="min-h-10 shrink-0 rounded-full border-2 border-ink px-3 text-[10px] font-bold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  Ask PET
                </button>
              </div>
            </section>
          ) : (
            <MerchantNavyPetGuide
              title="Answers are not monologues."
              body="Start with the direct answer. Add two reasons. Close with what you will actually do on board. PET will mark the gaps."
              prompt="Teach me how to answer a Merchant Navy sponsorship interview question in 60 seconds."
              actions={[
                { label: "Write my intro", prompt: "Write a 60-second Merchant Navy self-introduction for a Class 12 PCM student." },
                { label: "Safety questions", prompt: "Give me 5 safety-first answers for Merchant Navy sponsor interviews." },
              ]}
              tone="sky"
            />
          )}

          <section className="ink-card p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="mono-label text-lime">Practice log</p>
                <h2 className="display text-xl">Recent answers</h2>
              </div>
              <span className="text-[10px] text-paper/30">{history.length} saved</span>
            </div>
            {history.length ? (
              <div className="mt-3 space-y-2">
                {history.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCompany("All companies");
                      setType("All");
                      setSelectedId("");
                      setAnswer(item.answer);
                      setRating({
                        score: item.score,
                        verdict: item.verdict,
                        strengths: item.strengths,
                        gaps: item.gaps,
                        correctedAnswer: item.correctedAnswer,
                        followUp: item.followUp,
                      });
                      setSource("local");
                    }}
                    className="flex w-full items-start justify-between gap-3 rounded-xl border border-line p-3 text-left transition hover:border-lime/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[11px] font-semibold text-paper/70">{item.question}</span>
                      <span className="mt-0.5 block truncate text-[10px] text-paper/30">{item.answer}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-lime px-2 py-0.5 text-[10px] font-bold text-ink">{item.score}/10</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs leading-relaxed text-paper/35">
                No answers yet. Rate one answer and it stays here for revision.
              </p>
            )}
          </section>

          <MerchantNavySetupCard compact />
        </div>
      </div>
    </div>
  );
}
