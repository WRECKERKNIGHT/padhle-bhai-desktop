"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Clock, RotateCcw, SlidersHorizontal, Sparkles, X, Zap } from "lucide-react";
import { MemeSticker } from "@/components/brand/meme-stickers";
import { Pet } from "@/components/pet/pet";
import { AskPetButton } from "@/components/practice/ask-pet";
import { Button, ButtonLink } from "@/components/ui/button";
import { MathText } from "@/components/ui/math-text";
import { exams } from "@/lib/content";
import { pickLine } from "@/lib/memes";
import { buildSession, sessionReason, type PracticeMode } from "@/lib/practice-engine";
import { examSubjects } from "@/lib/question-bank";
import { useStore } from "@/lib/store";
import { chaptersFor } from "@/lib/syllabus";
import { useMounted } from "@/lib/use-mounted";
import { cn, percent } from "@/lib/utils";
import { priorityLabels, weightForChapter } from "@/lib/weightage";
import type { Difficulty, PetMood, Question } from "@/lib/types";

type Result = { id: string; correct: boolean };
type Phase = "setup" | "active" | "done";

type PracticeConfig = {
  exam: string;
  subject: string;
  chapter: string;
  difficulty: Difficulty | "All";
  count: number;
  minutes: number;
  pyqOnly: boolean;
};

const letters = ["A", "B", "C", "D", "E", "F"];
const counts = [5, 10, 15, 20, 30];
const timeOptions = [0, 10, 20, 30, 45];
const difficulties: (Difficulty | "All")[] = ["All", "easy", "medium", "hard"];

const targetLabels: Record<string, string> = {
  "top-1": "Top 1%",
  "top-5": "Top 5%",
  "top-10": "Top 10%",
  "top-20": "Top 20%",
  improve: "Improve",
};

const modes: { id: PracticeMode; label: string; hint: string }[] = [
  { id: "daily", label: "Adaptive", hint: "Mistakes, weak topics and due cards." },
  { id: "quick", label: "Quick", hint: "A short burst. No ceremony." },
  { id: "mistakes", label: "Mistake vault", hint: "Only the ones that got you." },
  { id: "weak", label: "Weak spots", hint: "Accuracy below 80% or recently wrong." },
];

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function SessionSkeleton() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse">
      <div className="h-4 w-40 rounded-full bg-paper/10" />
      <div className="mt-4 h-72 rounded-[1.5rem] bg-paper/5" />
      <div className="mt-4 h-24 rounded-2xl bg-paper/5" />
    </div>
  );
}

export function PracticeRunner() {
  const mounted = useMounted();
  const params = useSearchParams();
  const subjectParam = params.get("subject");
  const chapterParam = params.get("chapter");
  const examParam = params.get("exam");
  const difficultyParam = params.get("difficulty");
  const pyqParam = params.get("pyq") === "1";
  const recordAnswer = useStore((state) => state.recordAnswer);
  const mistakes = useStore((state) => state.mistakes);
  const attempts = useStore((state) => state.attempts);
  const targetPercentile = useStore((state) => state.profile?.targetPercentile);
  const profileExam = useStore((state) => state.profile?.exam ?? "jee-main");
  const spotlight = useStore((state) => state.spotlight);
  const consumeSpotlight = useStore((state) => state.consumeSpotlight);

  const initialDifficulty: Difficulty | "All" =
    difficultyParam === "easy" || difficultyParam === "medium" || difficultyParam === "hard"
      ? difficultyParam
      : "All";

  const [config, setConfig] = useState<PracticeConfig>(() => ({
    exam: examParam ?? profileExam,
    subject: subjectParam ?? "All",
    chapter: chapterParam ?? "",
    difficulty: initialDifficulty,
    count: 10,
    minutes: 0,
    pyqOnly: pyqParam,
  }));
  const [phase, setPhase] = useState<Phase>("setup");
  const [mode, setMode] = useState<PracticeMode>("daily");
  const [session, setSession] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [finished, setFinished] = useState(false);
  const [reaction, setReaction] = useState<string>("");
  const [remaining, setRemaining] = useState(0);
  const [sessionSpotlight, setSessionSpotlight] = useState<string | null>(null);
  const questionStartedAt = useRef(0);

  const start = useCallback(
    (nextMode: PracticeMode, nextConfig = config) => {
      const built = buildSession({
        mode: nextMode,
        count: nextConfig.count,
        mistakes,
        attempts,
        exam: nextConfig.exam,
        subject: nextConfig.subject,
        chapter: nextConfig.chapter || undefined,
        difficulty: nextConfig.difficulty,
        pyqOnly: nextConfig.pyqOnly,
        targetPercentile,
        spotlightTopic: spotlight?.topic,
      });
      if (spotlight && spotlight.uses > 0) {
        setSessionSpotlight(spotlight.topic);
        consumeSpotlight();
      } else {
        setSessionSpotlight(null);
      }
      setConfig(nextConfig);
      setMode(nextMode);
      setSession(built);
      setIndex(0);
      setSelected(null);
      setSubmitted(false);
      setResults([]);
      setFinished(false);
      setReaction("");
      setRemaining(nextConfig.minutes * 60);
      questionStartedAt.current = Date.now();
      setPhase("active");
    },
    [attempts, config, consumeSpotlight, mistakes, spotlight, targetPercentile],
  );

  useEffect(() => {
    if (phase !== "active" || config.minutes <= 0 || finished) return;
    const timer = window.setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [config.minutes, finished, phase]);

  useEffect(() => {
    if (phase !== "active" || config.minutes <= 0 || remaining > 0 || finished) return;
    const timer = window.setTimeout(() => setFinished(true), 0);
    return () => window.clearTimeout(timer);
  }, [config.minutes, finished, phase, remaining]);

  const question = session?.[index];
  const total = session?.length ?? 0;
  const isCorrect = Boolean(submitted && question && selected === question.answer);

  const submit = useCallback(() => {
    if (!question || selected === null || submitted) return;
    const correct = selected === question.answer;
    const durationSec = Math.max(1, Math.round((Date.now() - questionStartedAt.current) / 1000));
    recordAnswer({
      questionId: question.id,
      correct,
      xp: question.xp,
      subject: question.subject,
      topic: question.topic,
      difficulty: question.difficulty,
      durationSec,
      mode: config.pyqOnly ? "pyq" : "practice",
    });
    setResults((current) => [...current, { id: question.id, correct }]);
    setReaction(pickLine(correct ? "correct" : "wrong"));
    setSubmitted(true);
  }, [config.pyqOnly, question, recordAnswer, selected, submitted]);

  const advance = useCallback(() => {
    if (index >= total - 1) {
      setFinished(true);
      return;
    }
    setIndex((current) => current + 1);
    setSelected(null);
    setSubmitted(false);
    setReaction("");
    questionStartedAt.current = Date.now();
  }, [index, total]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (phase !== "active" || finished || !question) return;
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      if (!submitted) {
        const number = Number(event.key);
        if (Number.isInteger(number) && number >= 1 && number <= question.options.length) {
          setSelected(number - 1);
        }
        if (event.key === "Enter" && selected !== null) {
          event.preventDefault();
          submit();
        }
      } else if (event.key === "Enter") {
        event.preventDefault();
        advance();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, finished, phase, question, selected, submit, submitted]);

  if (!mounted) return <SessionSkeleton />;

  if (phase === "setup") {
    const subjects = examSubjects(config.exam);
    const chapters = config.subject === "All" ? [] : chaptersFor(config.exam, config.subject);
    const selectedWeight =
      config.subject !== "All" && config.chapter
        ? weightForChapter(config.exam, config.subject, config.chapter)
        : null;

    return (
      <div className="mx-auto max-w-3xl">
        <p className="mono-label text-lime">Practice builder</p>
        <h1 className="display mt-2 text-4xl sm:text-5xl">Tumhara paper. Tumhare rules.</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/50">
          Exam, subject, chapter, difficulty, count aur time choose karo. Phir sirf wahi questions aayenge.
        </p>

        <div className="ink-card mt-6 p-5 sm:p-7">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-lime" />
            <p className="mono-label text-paper/40">Session settings</p>
          </div>

          <label className="mt-5 block">
            <span className="mono-label text-paper/35">Exam</span>
            <select
              value={config.exam}
              onChange={(event) =>
                setConfig((current) => ({ ...current, exam: event.target.value, subject: "All", chapter: "" }))
              }
              className="mt-2 h-11 w-full rounded-2xl border border-line bg-ink px-3 text-sm text-paper outline-none focus:border-lime"
            >
              {exams.map((exam) => (
                <option key={exam.slug} value={exam.slug} className="bg-ink">
                  {exam.name}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-5">
            <span className="mono-label text-paper/35">Subject</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {["All", ...subjects].map((subject) => (
                <button
                  key={subject}
                  type="button"
                  onClick={() => setConfig((current) => ({ ...current, subject, chapter: "" }))}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs transition",
                    config.subject === subject ? "border-lime bg-lime text-ink" : "border-line text-paper/50",
                  )}
                >
                  {subject}
                </button>
              ))}
            </div>
          </div>

          {config.subject !== "All" ? (
            <label className="mt-5 block">
              <span className="mono-label text-paper/35">Chapter</span>
              <select
                value={config.chapter}
                onChange={(event) => setConfig((current) => ({ ...current, chapter: event.target.value }))}
                className="mt-2 h-11 w-full rounded-2xl border border-line bg-ink px-3 text-sm text-paper outline-none focus:border-lime"
              >
                <option value="" className="bg-ink">
                  All chapters
                </option>
                {chapters.map((chapter) => (
                  <option key={chapter.name} value={chapter.name} className="bg-ink">
                    {chapter.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          {selectedWeight ? (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-ink px-3 py-2 text-[11px] text-paper/45">
              <span className="rounded-full bg-lime/15 px-2 py-0.5 font-semibold text-lime">
                {priorityLabels[selectedWeight.priority]}
              </span>
              <span>{selectedWeight.weightPct}% weightage</span>
              <span>·</span>
              <span>~{selectedWeight.avgMinutes} min</span>
              <span>·</span>
              <span>{selectedWeight.pyqCount} PYQ-style hits</span>
            </div>
          ) : null}

          <div className="mt-5">
            <span className="mono-label text-paper/35">Difficulty</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {difficulties.map((difficulty) => (
                <button
                  key={difficulty}
                  type="button"
                  onClick={() => setConfig((current) => ({ ...current, difficulty }))}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs capitalize transition",
                    config.difficulty === difficulty ? "border-lime bg-lime text-ink" : "border-line text-paper/50",
                  )}
                >
                  {difficulty}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <span className="mono-label text-paper/35">Questions</span>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {counts.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setConfig((current) => ({ ...current, count }))}
                    className={cn(
                      "rounded-xl border px-1 py-2 text-xs font-semibold transition",
                      config.count === count ? "border-lime bg-lime/10 text-lime" : "border-line text-paper/50",
                    )}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="mono-label text-paper/35">Time limit</span>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {timeOptions.map((minutes) => (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() => setConfig((current) => ({ ...current, minutes }))}
                    className={cn(
                      "rounded-xl border px-1 py-2 text-xs font-semibold transition",
                      config.minutes === minutes ? "border-lime bg-lime/10 text-lime" : "border-line text-paper/50",
                    )}
                  >
                    {minutes ? `${minutes}m` : "Off"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-2 rounded-2xl border border-line bg-ink px-3 py-2.5 text-xs text-paper/55">
            <input
              type="checkbox"
              checked={config.pyqOnly}
              onChange={(event) => setConfig((current) => ({ ...current, pyqOnly: event.target.checked }))}
              className="h-4 w-4 accent-lime"
            />
            Only PYQ-style / past-paper pattern questions
          </label>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-paper/35">
              {config.count} questions · {config.minutes ? `${config.minutes} min` : "no timer"} ·{" "}
              {targetPercentile ? `${targetLabels[targetPercentile] ?? targetPercentile} target` : "adaptive mix"}
            </p>
            <Button onClick={() => start("daily")} size="md" className="w-full sm:w-auto">
              Start practice <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {modes.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => start(item.id)}
              className="rounded-2xl border border-line bg-ink-2 p-4 text-left transition hover:border-lime/40"
            >
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-paper/35">{item.hint}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (session === null) return <SessionSkeleton />;

  if (session.length === 0) {
    return (
      <div className="mx-auto max-w-3xl">
        <div className="ink-card relative overflow-hidden p-8 text-center">
          <MemeSticker art="broom" tone="lime" className="mx-auto h-20 w-20" />
          <h1 className="display mt-5 text-3xl">No questions match.</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-paper/45">
            Is filter mein bank khaali hai. Exam, chapter ya PYQ filter thoda kholo.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button onClick={() => setPhase("setup")} size="md">
              Change filters <SlidersHorizontal className="h-4 w-4" />
            </Button>
            <ButtonLink href="/app" variant="ghost" size="md">
              Back to desk
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    const score = results.filter((result) => result.correct).length;
    const accuracy = percent(score, results.length);
    const xp = results.reduce((sum, result) => {
      const item = session.find((entry) => entry.id === result.id);
      return sum + (result.correct ? item?.xp ?? 40 : 10);
    }, 0);
    const mood: PetMood = accuracy >= 70 ? "happy" : accuracy >= 40 ? "idle" : "sad";
    const line =
      accuracy >= 80
        ? "Phod diya. Ab isko repeat mat kar, aage badh."
        : accuracy >= 50
          ? "Theek hai. Vault mein kuch naya maal gaya."
          : "Aaj nahi hua. Par data mil gaya — kal isi se shuru.";

    return (
      <div className="mx-auto max-w-3xl">
        <div className="ink-card relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-lime/10 blur-3xl" />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="mono-label text-lime">Session complete</p>
              <div className="mt-4 flex items-end gap-2">
                <span className="display text-7xl leading-none text-lime">{score}</span>
                <span className="mb-1 text-2xl text-paper/30">/ {results.length}</span>
              </div>
            </div>
            <MemeSticker
              art={accuracy >= 70 ? "trophy" : accuracy >= 40 ? "chai" : "book"}
              tone={accuracy >= 70 ? "lime" : "paper"}
              rotate={4}
              className="hidden h-20 w-20 sm:inline-grid"
            />
          </div>
          <p className="mt-3 text-sm text-paper/55">
            {accuracy}% accuracy · <span className="text-lime">+{xp} XP</span> · {line}
          </p>

          <ul className="mt-6 divide-y divide-line border-y border-line">
            {results.map((result, resultIndex) => {
              const item = session.find((entry) => entry.id === result.id);
              if (!item) return null;
              return (
                <li key={result.id} className="flex items-center gap-3 py-3">
                  <span
                    className={cn(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-full",
                      result.correct ? "bg-lime text-ink" : "bg-paper/10 text-paper/50",
                    )}
                  >
                    {result.correct ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <X className="h-3.5 w-3.5" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs text-paper/60">
                    {resultIndex + 1}. {item.prompt}
                  </span>
                  <span className="mono-label shrink-0 text-paper/25">{item.subject}</span>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={() => start(mode)} variant="outline" size="md">
              <RotateCcw className="h-4 w-4" />
              Run it again
            </Button>
            <Button onClick={() => start("mistakes")} size="md">
              Fix the wrong ones
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button onClick={() => setPhase("setup")} variant="ghost" size="md">
              Change filters
            </Button>
            <ButtonLink href="/app" variant="ghost" size="md">
              Back to desk
            </ButtonLink>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-3 text-xs text-paper/40">
          <Pet mood={mood} color="lime" size={86} name="Bhai" float={false} />
          {mood === "happy"
            ? "Pet is doing a little dance. Embarrassing, honestly."
            : mood === "idle"
              ? "Pet says: thoda aur. Not bad."
              : "Pet is sitting in the corner. Fix the mistakes."}
        </div>
      </div>
    );
  }

  if (!question) return <SessionSkeleton />;

  const progress = ((index + (submitted ? 1 : 0)) / total) * 100;
  const reason = sessionReason(question, mistakes, attempts);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setPhase("setup")}
          className="inline-flex items-center gap-1.5 text-xs text-paper/40 hover:text-paper"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Exit
        </button>
        <div className="flex items-center gap-2">
          {config.minutes > 0 ? (
            <span
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-full border px-3 font-mono text-xs font-semibold",
                remaining <= 60 ? "border-lime bg-lime/10 text-lime" : "border-line text-paper/60",
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              {formatTime(remaining)}
            </span>
          ) : null}
          <span className="mono-label text-paper/40">
            {index + 1} / {total} · {reason}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {modes.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => start(item.id)}
            title={item.hint}
            className={cn(
              "rounded-full border px-3 py-1.5 text-[11px] font-medium transition",
              mode === item.id
                ? "border-lime bg-lime text-ink"
                : "border-line text-paper/50 hover:border-paper/35 hover:text-paper",
            )}
            aria-pressed={mode === item.id}
          >
            {item.label}
          </button>
        ))}
        <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-paper/30">
          <Sparkles className="h-3 w-3 text-lime/70" />
          {targetPercentile ? `${targetLabels[targetPercentile] ?? targetPercentile} target` : "adaptive"}
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-paper/10">
        <div className="h-full rounded-full bg-lime transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      {sessionSpotlight ? (
        <div className="mt-3 flex items-center gap-2 rounded-2xl border border-lime/30 bg-lime/10 px-3 py-2 text-[11px] text-lime">
          <Sparkles className="h-3.5 w-3.5" />
          Spotlight active: {sessionSpotlight}
        </div>
      ) : null}

      <div className="paper-card mt-6 p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-lime">
            {question.subject}
          </span>
          <span className="rounded-full border border-ink/15 px-2.5 py-1 text-[10px] font-medium text-ink/50">
            {question.topic}
          </span>
          {question.pyqYear ? (
            <span className="rounded-full border border-ink/15 px-2.5 py-1 text-[10px] font-medium text-ink/50">
              PYQ-style {question.pyqYear}
            </span>
          ) : null}
          <span className="ml-auto mono-label text-ink/35">{question.difficulty}</span>
        </div>

        <MathText className="mt-6 block font-serif text-[21px] leading-[1.65] text-ink sm:text-[23px]">
          {question.prompt}
        </MathText>

        <div className="mt-6 grid gap-2.5">
          {question.options.map((option, optionIndex) => {
            const chosen = selected === optionIndex;
            const correctOption = submitted && optionIndex === question.answer;
            const wrongChoice = submitted && chosen && optionIndex !== question.answer;
            return (
              <button
                key={option}
                type="button"
                disabled={submitted}
                onClick={() => setSelected(optionIndex)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition",
                  correctOption
                    ? "border-ink bg-lime font-semibold text-ink"
                    : wrongChoice
                      ? "border-ink/20 bg-ink/[0.04] text-ink/40 line-through"
                      : chosen
                        ? "border-ink bg-ink text-paper"
                        : "border-ink/15 bg-white/40 text-ink hover:border-ink/45 hover:bg-white/70",
                  submitted && !correctOption && !wrongChoice && "opacity-45",
                )}
                aria-pressed={chosen}
              >
                <span
                  className={cn(
                    "grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] font-bold",
                    chosen || correctOption ? "border-current" : "border-ink/20",
                  )}
                >
                  {letters[optionIndex]}
                </span>
                <MathText className="flex-1 font-serif text-[15px] leading-relaxed">{option}</MathText>
                {correctOption && <Check className="h-4 w-4" strokeWidth={3} />}
                {wrongChoice && <X className="h-4 w-4" />}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <AskPetButton
            payload={{
              prompt: question.prompt,
              subject: question.subject,
              topic: question.topic,
              options: question.options,
            }}
          />
          <span className="text-[10px] text-ink/35">1–4 to pick · Enter to check</span>
        </div>

        <div className="mt-5 flex flex-col-reverse items-start justify-between gap-3 border-t border-ink/10 pt-4 sm:flex-row sm:items-center">
          <p className="text-[11px] text-ink/35">
            {config.subject === "All" ? "Mixed subjects" : config.subject}
            {config.chapter ? ` · ${config.chapter}` : ""}
          </p>
          {submitted ? (
            <Button onClick={advance} size="md" className="w-full sm:w-auto">
              {index >= total - 1 ? "See results" : "Next question"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={submit} disabled={selected === null} size="md" className="w-full sm:w-auto">
              Check answer
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {submitted && (
        <div
          className={cn(
            "mt-4 rounded-2xl border p-5",
            isCorrect ? "border-lime/35 bg-lime/10" : "border-line bg-ink-2",
          )}
        >
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "grid h-7 w-7 place-items-center rounded-full",
                isCorrect ? "bg-lime text-ink" : "bg-paper/10 text-paper/60",
              )}
            >
              {isCorrect ? <Check className="h-4 w-4" strokeWidth={3} /> : <X className="h-4 w-4" />}
            </span>
            <p className="text-sm font-semibold">
              {isCorrect ? (
                "Sahi hai."
              ) : (
                <>
                  Nahi. Correct answer: <MathText>{question.options[question.answer]}</MathText>.
                </>
              )}
            </p>
            <span className="ml-auto flex items-center gap-1 text-xs text-lime">
              <Zap className="h-3.5 w-3.5" />+{isCorrect ? question.xp : 10} XP
            </span>
          </div>
          <p className="mt-2 text-sm font-medium text-lime/80">{reaction}</p>
          <MathText className="mt-3 block font-serif text-[15px] leading-relaxed text-paper/60">
            {question.explanation}
          </MathText>
        </div>
      )}
    </div>
  );
}
