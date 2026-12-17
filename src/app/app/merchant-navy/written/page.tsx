"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, CircleAlert, ClipboardCheck, RotateCcw, Send } from "lucide-react";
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
import { merchantNavyWrittenQuestions } from "@/lib/merchant-navy";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

export default function MerchantNavyWrittenPage() {
  const mounted = useMounted();
  const [topic, setTopic] = useState("All");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState(false);

  const topics = useMemo(
    () => ["All", ...Array.from(new Set(merchantNavyWrittenQuestions.map((item) => item.topic)))],
    [],
  );
  const questions = useMemo(
    () => (topic === "All" ? merchantNavyWrittenQuestions : merchantNavyWrittenQuestions.filter((item) => item.topic === topic)),
    [topic],
  );
  const active = questions[Math.min(index, Math.max(questions.length - 1, 0))];
  const chosen = active ? answers[active.id] : undefined;
  const answeredCount = questions.filter((item) => answers[item.id] !== undefined).length;
  const correctCount = questions.filter((item) => answers[item.id] === item.answer).length;
  const accuracy = answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0;

  if (!mounted) return <PageLoader label="Written drill ready kar rahe hain" />;

  function selectTopic(next: string) {
    setTopic(next);
    setIndex(0);
    setRevealed(false);
  }

  function choose(optionIndex: number) {
    if (!active || revealed) return;
    setAnswers((current) => ({ ...current, [active.id]: optionIndex }));
    setRevealed(true);
  }

  function next() {
    if (!questions.length) return;
    setRevealed(false);
    setIndex((current) => (current + 1) % questions.length);
  }

  function reset() {
    setAnswers({});
    setIndex(0);
    setRevealed(false);
  }

  return (
    <div className="mx-auto max-w-5xl">
      <MerchantNavyHeader
        kicker="Written drill"
        title={
          <>
            Small paper. <span className="serif italic">Real habits.</span>
          </>
        }
        body="IMU-CET and sponsor written tests punish rush, not lack of effort. Answer one, read why, ask PET, then move on."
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
        <VividStat tone="lime" icon={ClipboardCheck} value={`${answeredCount}/${questions.length}`} label="Answered" hint="This lane" />
        <VividStat tone="sky" icon={CheckCircle2} value={`${correctCount}`} label="Correct" hint="No guess credit" />
        <VividStat tone="tangerine" icon={CircleAlert} value={`${accuracy}%`} label="Accuracy" hint={answeredCount ? "Live" : "Start now"} />
      </VividStatGrid>

      <section className="ink-card mt-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mono-label text-lime">Topic lane</p>
            <h2 className="display text-2xl">Pick one. Finish it.</h2>
          </div>
          <Button onClick={reset} variant="ghost" size="sm" disabled={!answeredCount}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {topics.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => selectTopic(item)}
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
        <section className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="ink-card p-4 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="mono-label text-sky">
                  {active.topic} • {Math.min(index, Math.max(questions.length - 1, 0)) + 1}/{questions.length}
                </p>
                <h2 className="display mt-2 text-2xl leading-snug sm:text-3xl">{active.question}</h2>
              </div>
              <span className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/35">1 mark</span>
            </div>

            <div className="mt-6 space-y-2">
              {active.options.map((option, optionIndex) => {
                const isAnswer = optionIndex === active.answer;
                const isChosen = chosen === optionIndex;
                const stateClass = revealed
                  ? isAnswer
                    ? "border-lime bg-lime/15 text-paper"
                    : isChosen
                      ? "border-berry bg-berry/10 text-paper"
                      : "border-line text-paper/25"
                  : "border-line text-paper/55 hover:border-lime/50 hover:text-paper";
                return (
                  <button
                    key={option}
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
                    {revealed && isAnswer ? <CheckCircle2 className="h-4 w-4 shrink-0 text-lime" /> : null}
                    {revealed && isChosen && !isAnswer ? <CircleAlert className="h-4 w-4 shrink-0 text-berry" /> : null}
                  </button>
                );
              })}
            </div>

            {revealed ? (
              <div className={cn("mt-5 rounded-2xl border p-4", chosen === active.answer ? "border-lime/40 bg-lime/10" : "border-berry/40 bg-berry/10")}>
                <p className="text-xs font-bold">
                  {chosen === active.answer ? "Correct. Lock it in." : `Not quite. Answer: ${String.fromCharCode(65 + active.answer)}.`}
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
                    prompt: `${active.petPrompt} Options: ${active.options.map((option, optionIndex) => `${String.fromCharCode(65 + optionIndex)}. ${option}`).join(" | ")}`,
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

          <div className="space-y-4">
            <MerchantNavyPetGuide
              title="Wrong answer? Good."
              body="That is the moment PET is most useful. Ask for the concept, not just the option."
              prompt={active.petPrompt}
              actions={[
                { label: "Explain simply", prompt: `Explain this simply: ${active.question}` },
                { label: "Give a memory trick", prompt: `Give me a memory trick for: ${active.question}` },
              ]}
              tone="berry"
            />
            <MerchantNavySetupCard compact />
            <section className="ink-card p-4">
              <p className="mono-label text-lime">Answer key</p>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {questions.map((item, itemIndex) => {
                  const value = answers[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setIndex(itemIndex);
                        setRevealed(value !== undefined);
                      }}
                      className={cn(
                        "grid h-10 place-items-center rounded-lg border text-[10px] font-bold transition",
                        value === undefined
                          ? "border-line text-paper/30 hover:border-lime/40"
                          : value === item.answer
                            ? "border-lime bg-lime text-ink"
                            : "border-berry bg-berry/15 text-berry",
                      )}
                      aria-label={`Question ${itemIndex + 1}: ${value === undefined ? "unanswered" : value === item.answer ? "correct" : "wrong"}`}
                    >
                      {itemIndex + 1}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </section>
      ) : null}
    </div>
  );
}
