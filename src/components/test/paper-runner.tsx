"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  FileText,
  Flag,
  Layers,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Share2,
  Target,
  X,
} from "lucide-react";
import { MemeSticker } from "@/components/brand/meme-stickers";
import { Button, ButtonLink } from "@/components/ui/button";
import { MathText } from "@/components/ui/math-text";
import { examBlueprint, examBySlug, examPattern, exams } from "@/lib/content";
import { buildMockQuestions, mockQuestionCount } from "@/lib/practice-engine";
import { examSubjects } from "@/lib/question-bank";
import { useStore } from "@/lib/store";
import { useFocusGuard } from "@/lib/use-focus-guard";
import { useMounted } from "@/lib/use-mounted";
import { cn, percent } from "@/lib/utils";
import type { Difficulty, MockResult, MockSubjectScore, Question } from "@/lib/types";

type Phase = "setup" | "active" | "result";

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function PaperRunner() {
  const mounted = useMounted();
  const recordMock = useStore((state) => state.recordMock);
  const recordAnswer = useStore((state) => state.recordAnswer);
  const profileExam = useStore((state) => state.profile?.exam ?? "jee-main");

  const [phase, setPhase] = useState<Phase>("setup");
  const [exam, setExam] = useState(profileExam);
  const [size, setSize] = useState(() => examBlueprint(profileExam).defaultPaperSize);
  const [minutes, setMinutes] = useState(() => examBlueprint(profileExam).defaultPaperMinutes);
  const [difficulty, setDifficulty] = useState<Difficulty | "All">("All");
  const [pyqOnly, setPyqOnly] = useState(false);
  const [session, setSession] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [result, setResult] = useState<MockResult | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [shared, setShared] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paperFullscreen, setPaperFullscreen] = useState(false);
  const paperShellRef = useRef<HTMLDivElement>(null);

  const handleViolation = useCallback(
    (_reason: string, count: number) => {
      if (count > 0 && count % 3 === 0) setRemaining(minutes * 60);
    },
    [minutes],
  );

  const guard = useFocusGuard({
    active: phase === "active",
    shellRef: paperShellRef,
    onViolation: handleViolation,
  });

  useEffect(() => {
    function onFullscreenChange() {
      setPaperFullscreen(document.fullscreenElement === paperShellRef.current);
    }
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const currentBlueprint = examBlueprint(exam);
  const pattern = examPattern(exam);
  const marking = pattern.marking;
  const markingCorrect = marking.correct;
  const markingWrong = marking.wrong;
  const subjects = useMemo(() => examSubjects(exam), [exam]);
  const available = useMemo(
    () => mockQuestionCount(subjects, { exam, difficulty, pyqOnly }),
    [difficulty, exam, pyqOnly, subjects],
  );
  const effectiveSize = Math.min(size, available);
  const perSection = Math.ceil(effectiveSize / Math.max(subjects.length, 1));

  const finish = useCallback(
    (finalAnswers: Record<string, number | null>, finalSession: Question[], elapsedSec: number) => {
      if (finalSession.length === 0) return;
      const attempted = finalSession.filter(
        (question) => finalAnswers[question.id] !== null && finalAnswers[question.id] !== undefined,
      );
      const correct = finalSession.filter((question) => finalAnswers[question.id] === question.answer);
      const wrong = attempted.filter((question) => finalAnswers[question.id] !== question.answer);
      const subjectNames = Array.from(new Set(finalSession.map((question) => question.subject)));
      const subjectBreakdown: MockSubjectScore[] = subjectNames.map((subject) => {
        const items = finalSession.filter((question) => question.subject === subject);
        return {
          subject,
          attempted: items.filter(
            (question) => finalAnswers[question.id] !== null && finalAnswers[question.id] !== undefined,
          ).length,
          correct: items.filter((question) => finalAnswers[question.id] === question.answer).length,
          wrong: items.filter(
            (question) =>
              finalAnswers[question.id] !== null &&
              finalAnswers[question.id] !== undefined &&
              finalAnswers[question.id] !== question.answer,
          ).length,
          skipped: items.filter(
            (question) => finalAnswers[question.id] === null || finalAnswers[question.id] === undefined,
          ).length,
        };
      });

      attempted.forEach((question) => {
        recordAnswer({
          questionId: question.id,
          correct: finalAnswers[question.id] === question.answer,
          xp: question.xp,
          subject: question.subject,
          topic: question.topic,
          difficulty: question.difficulty,
          durationSec: Math.max(1, Math.round(elapsedSec / Math.max(attempted.length, 1))),
          mode: "mock",
        });
      });

      const paper: MockResult = {
        id: `paper-${Date.now()}`,
        takenAt: new Date().toISOString(),
        label: `Paper Mode · ${finalSession.length}Q · ${Math.max(1, Math.round(elapsedSec / 60))} min`,
        durationSec: elapsedSec,
        total: finalSession.length,
        attempted: attempted.length,
        correct: correct.length,
        wrong: wrong.length,
        skipped: finalSession.length - attempted.length,
        score: correct.length * markingCorrect + wrong.length * markingWrong,
        maxScore: finalSession.length * markingCorrect,
        subjectBreakdown,
      };

      recordMock(paper);
      setResult(paper);
      setPhase("result");
    },
    [markingCorrect, markingWrong, recordAnswer, recordMock],
  );

  useEffect(() => {
    if (phase !== "active") return;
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
  }, [phase]);

  useEffect(() => {
    if (phase !== "active" || remaining > 0) return;
    const timer = window.setTimeout(() => finish(answers, session, minutes * 60), 0);
    return () => window.clearTimeout(timer);
  }, [answers, finish, minutes, phase, remaining, session]);

  function begin() {
    const built = subjects.flatMap((subject) =>
      buildMockQuestions(perSection, [subject], {
        exam,
        difficulty,
        pyqOnly,
        mix: pattern.difficultyMix,
      }),
    );
    const picked = built.slice(0, effectiveSize);
    if (picked.length === 0) {
      setError("Is exam ke liye paper bank khaali hai. Doosra exam ya PYQ-only off karke dekho.");
      return;
    }
    const initialAnswers: Record<string, number | null> = {};
    picked.forEach((question) => {
      initialAnswers[question.id] = null;
    });
    setError(null);
    setSession(picked);
    setAnswers(initialAnswers);
    setMarked({});
    setIndex(0);
    setRemaining(minutes * 60);
    setResult(null);
    setPhase("active");
    guard.resetGuard();
    window.setTimeout(() => void guard.relock(), 0);
  }

  async function togglePaperFullscreen() {
    try {
      if (document.fullscreenElement === paperShellRef.current) await document.exitFullscreen();
      else await paperShellRef.current?.requestFullscreen?.();
    } catch {
      setPaperFullscreen(false);
    }
  }

  function submitNow() {
    const unanswered = session.filter((question) => answers[question.id] === null).length;
    if (unanswered > 0 && !window.confirm(`${unanswered} questions are still blank. Submit the paper?`)) return;
    finish(answers, session, minutes * 60 - remaining);
  }

  async function shareResult() {
    if (!result) return;
    const text = `PADHLE MITTAR Paper Mode: ${result.score}/${result.maxScore} (${percent(result.correct, result.attempted)}% accuracy). ${result.correct} correct, ${result.wrong} wrong, ${result.skipped} skipped.`;
    const url = `${window.location.origin}/app/test/paper`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "PADHLE MITTAR Paper Mode", text, url });
        return;
      } catch {}
    }
    await navigator.clipboard?.writeText(`${text} ${url}`);
    setShared(true);
    window.setTimeout(() => setShared(false), 1600);
  }

  const question = session[index];
  const total = session.length;
  const answeredCount = session.filter(
    (item) => answers[item.id] !== null && answers[item.id] !== undefined,
  ).length;
  const markedCount = Object.values(marked).filter(Boolean).length;
  const activeSubject = question?.subject ?? "";
  const sectionQuestions = session
    .map((item, itemIndex) => ({ item, itemIndex }))
    .filter((entry) => entry.item.subject === activeSubject);
  const sectionAnswered = sectionQuestions.filter(
    (entry) => answers[entry.item.id] !== null && answers[entry.item.id] !== undefined,
  ).length;

  const review = useMemo(() => {
    if (!result) return [];
    return session.map((item) => ({
      question: item,
      chosen: answers[item.id] ?? null,
      correct: answers[item.id] === item.answer,
    }));
  }, [answers, result, session]);

  const weakTopics = useMemo(() => {
    if (!result) return [];
    const counts = new Map<string, number>();
    review.forEach((row) => {
      if (row.correct) return;
      counts.set(row.question.topic, (counts.get(row.question.topic) ?? 0) + 1);
    });
    return [...counts.entries()]
      .sort((left, right) => right[1] - left[1])
      .slice(0, 4)
      .map(([topic, misses]) => ({ topic, misses }));
  }, [result, review]);

  if (!mounted) {
    return (
      <div className="mx-auto max-w-4xl animate-pulse">
        <div className="h-4 w-36 rounded-full bg-paper/10" />
        <div className="mt-4 h-80 rounded-[1.5rem] bg-paper/5" />
      </div>
    );
  }

  if (phase === "setup") {
    return (
      <div className="mx-auto max-w-5xl">
        <p className="mono-label text-lime">Test Center · Paper Mode</p>
        <h1 className="display mt-2 text-4xl sm:text-5xl">Poora paper. Ek baithak.</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-paper/50">
          {pattern.headline}. Section tabs, question palette, mark for review, one timer and no explanations until
          you submit. Lock mode goes full screen with the paper and three switches reset the timer.
        </p>

        <div className="mt-5 rounded-2xl border border-lime/25 bg-lime/5 p-4">
          <p className="mono-label text-lime">Pattern snapshot · {examBySlug(exam)?.name}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {pattern.stats.map((item) => (
              <span key={item.label} className="rounded-full border border-line bg-ink px-3 py-1 text-[10px] text-paper/50">
                {item.label}: <span className="text-paper/75">{item.value}</span>
              </span>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-paper/45">{pattern.formatNote}</p>
          <p className="mt-2 text-[10px] leading-relaxed text-paper/30">
            {pattern.difficultyBasis} Mix: {Math.round(pattern.difficultyMix.easy)}% easy ·{" "}
            {Math.round(pattern.difficultyMix.medium)}% medium ·{" "}
            {Math.round(pattern.difficultyMix.hard)}% hard.
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="ink-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-lime" />
              <h2 className="text-sm font-semibold">Paper settings</h2>
            </div>

            <label className="mt-5 block">
              <span className="mono-label text-paper/35">Exam</span>
              <select
                value={exam}
                onChange={(event) => {
                  const next = event.target.value;
                  const nextBlueprint = examBlueprint(next);
                  setExam(next);
                  setSize(nextBlueprint.defaultPaperSize);
                  setMinutes(nextBlueprint.defaultPaperMinutes);
                }}
                className="mt-2 h-11 w-full rounded-xl border border-line bg-ink px-3 text-sm text-paper outline-none focus:border-lime"
              >
                {exams.map((item) => (
                  <option key={item.slug} value={item.slug} className="bg-ink">
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            <p className="mono-label mt-5 text-paper/35">Paper size</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {currentBlueprint.paperSizes.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSize(item)}
                  className={cn(
                    "rounded-2xl border px-3 py-3 text-left transition",
                    size === item ? "border-lime bg-lime/10" : "border-line hover:border-paper/35",
                  )}
                  aria-pressed={size === item}
                >
                  <span className="block text-sm font-semibold">{item}Q</span>
                  <span className="mt-0.5 block text-[10px] text-paper/35">{item} questions</span>
                </button>
              ))}
            </div>

            <p className="mono-label mt-5 text-paper/35">Timer</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {currentBlueprint.paperDurations.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMinutes(item)}
                  className={cn(
                    "rounded-2xl border px-3 py-3 text-left transition",
                    minutes === item ? "border-lime bg-lime/10" : "border-line hover:border-paper/35",
                  )}
                  aria-pressed={minutes === item}
                >
                  <span className="block text-sm font-semibold">{item} min</span>
                  <span className="mt-0.5 block text-[10px] text-paper/35">
                    {item >= 180 ? "Full paper" : item >= 90 ? "Half paper" : "Sprint"}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-5">
              <span className="mono-label text-paper/35">Difficulty</span>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {(["All", "easy", "medium", "hard"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setDifficulty(item)}
                    className={cn(
                      "rounded-xl border px-2 py-2 text-[11px] capitalize transition",
                      difficulty === item ? "border-lime bg-lime/10 text-lime" : "border-line text-paper/40",
                    )}
                    aria-pressed={difficulty === item}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <label className="mt-5 flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-ink px-3 py-2.5 text-xs text-paper/55">
              <input
                type="checkbox"
                checked={pyqOnly}
                onChange={(event) => setPyqOnly(event.target.checked)}
                className="h-4 w-4 accent-lime"
              />
              PYQ-style / past-paper pattern only
            </label>

            <div className="mt-5 rounded-2xl border border-line bg-ink p-4">
              <div className="flex items-center justify-between">
                <p className="mono-label text-paper/30">Pattern sections</p>
                <span className="text-[11px] text-lime">{effectiveSize}Q · {minutes} min</span>
              </div>
              <ul className="mt-3 space-y-2">
                {pattern.sections.map((section) => (
                  <li key={section.name} className="flex items-center justify-between gap-3 text-[11px]">
                    <span className="text-paper/55">{section.name}</span>
                    <span className="text-right text-paper/30">{section.questions}Q · {section.detail}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[10px] leading-relaxed text-paper/30">
                Bank sections: {subjects.join(", ") || "none"} · {available} available ·{" "}
                {difficulty === "All" ? "all levels" : `${difficulty} level`}
                {pyqOnly ? " · PYQ pattern" : ""}
                {available < size ? ` · scaled set: ${available} of ${size} questions` : ""}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[11px]">
                <span className="text-paper/35">Marking</span>
                <span className="text-right text-paper/55">{marking.label}</span>
              </div>
            </div>

            {error ? (
              <p className="mt-3 rounded-xl border border-paper/15 bg-paper/5 px-3 py-2 text-xs text-paper/60">{error}</p>
            ) : null}

            <Button onClick={begin} size="lg" className="mt-5 w-full sm:w-auto">
              <Play className="h-4 w-4" /> Start the paper
            </Button>
          </section>

          <aside className="space-y-4">
            <div className="rounded-[1.5rem] border border-line bg-ink-2 p-5">
              <MemeSticker art="clock" tone="lime" rotate={-5} className="h-16 w-16" />
              <p className="mt-4 text-sm font-medium text-paper/75">Paper mode rules.</p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-paper/40">
                <li>· One rough sheet. One pen. No tabs.</li>
                <li>· Section tabs switch, but the timer does not pause.</li>
                <li>· Mark questions you want to revisit.</li>
                <li>· Submit par explanation aur section split milega.</li>
              </ul>
            </div>
            <div className="rounded-[1.5rem] border border-line p-5">
              <div className="flex items-center gap-2 text-paper/50">
                <Layers className="h-4 w-4" />
                <p className="text-xs font-semibold">What gets saved</p>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-paper/35">
                Score, accuracy, section split, weak chapters and every miss in the Mistake Bank. Last 20 papers
                stay on this device.
              </p>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  if (phase === "result" && result) {
    const accuracy = percent(result.correct, result.attempted);
    return (
      <div className="mx-auto max-w-4xl">
        <div className="ink-card relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-lime/10 blur-3xl" />
          <p className="mono-label text-lime">Paper submitted</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-end gap-2">
              <span className="display text-7xl leading-none text-lime">{result.score}</span>
              <span className="mb-1 text-2xl text-paper/30">/ {result.maxScore}</span>
            </div>
            <MemeSticker art={result.score >= result.maxScore * 0.5 ? "trophy" : "book"} tone="lime" rotate={4} className="h-20 w-20" />
          </div>
          <p className="mt-3 text-sm text-paper/55">
            {accuracy}% accuracy · {result.correct} correct · {result.wrong} wrong · {result.skipped} skipped ·{" "}
            {Math.round(result.durationSec / 60)} min
          </p>

          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {result.subjectBreakdown.map((row) => (
              <li key={row.subject} className="rounded-2xl border border-line bg-ink px-4 py-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-paper/70">{row.subject}</span>
                  <span className="text-paper/40">{row.correct}/{row.attempted}</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper/10">
                  <div
                    className="h-full rounded-full bg-lime"
                    style={{ width: `${percent(row.correct, Math.max(row.attempted, 1))}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>

          {weakTopics.length > 0 ? (
            <div className="mt-5 rounded-2xl border border-line bg-ink px-4 py-3">
              <div className="flex items-center gap-2 text-lime">
                <Target className="h-4 w-4" />
                <p className="text-xs font-semibold">Weak chapters to revisit</p>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {weakTopics.map((item) => (
                  <span key={item.topic} className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/50">
                    {item.topic} · {item.misses}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={shareResult} variant="outline" size="md">
              <Share2 className="h-4 w-4" />
              {shared ? "Copied" : "Share result"}
            </Button>
            <Button onClick={() => setPhase("setup")} variant="outline" size="md">
              <RotateCcw className="h-4 w-4" />
              Another paper
            </Button>
            <ButtonLink href="/app/mistakes" size="md">
              Review mistakes <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/app/test" variant="ghost" size="md">
              Test center
            </ButtonLink>
          </div>
        </div>

        <section className="mt-6 ink-card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <p className="mono-label text-paper/35">Full paper review</p>
            <span className="text-[11px] text-paper/30">Tap to open the explanation</span>
          </div>
          <ul className="mt-4 space-y-2">
            {review.map((row) => {
              const open = Boolean(expanded[row.question.id]);
              return (
                <li key={row.question.id} className="rounded-2xl border border-line">
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((current) => ({ ...current, [row.question.id]: !current[row.question.id] }))
                    }
                    className="flex w-full items-start gap-3 px-4 py-3 text-left"
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full",
                        row.correct ? "bg-lime text-ink" : "bg-paper/10 text-paper/50",
                      )}
                    >
                      {row.correct ? <Check className="h-3 w-3" strokeWidth={3} /> : <X className="h-3 w-3" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <MathText className="block truncate text-xs text-paper/65">{row.question.prompt}</MathText>
                      <span className="mt-0.5 block text-[10px] text-paper/30">
                        {row.question.subject} · {row.question.topic} · {row.question.difficulty}
                      </span>
                    </span>
                    <span className="mono-label shrink-0 text-paper/25">
                      {row.chosen === null ? "blank" : row.correct ? "correct" : "wrong"}
                    </span>
                  </button>
                  {open ? (
                    <div className="border-t border-line px-4 py-3 text-xs leading-relaxed text-paper/60">
                      <p>
                        <span className="text-paper/40">Correct:</span>{" "}
                        <MathText className="text-lime">{row.question.options[row.question.answer]}</MathText>
                      </p>
                      {row.chosen !== null && !row.correct ? (
                        <p className="mt-1">
                          <span className="text-paper/40">You chose:</span>{" "}
                          <MathText>{row.question.options[row.chosen]}</MathText>
                        </p>
                      ) : null}
                      <MathText className="mt-2 block font-serif">{row.question.explanation}</MathText>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div
      ref={paperShellRef}
      className={cn(
        "mx-auto max-w-4xl",
        paperFullscreen && "h-dvh w-screen max-w-none overflow-y-auto bg-ink px-4 py-4",
      )}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-ink-2 px-3 py-2">
        <p className="mono-label flex items-center gap-1.5 text-lime">
          <Lock className="h-3.5 w-3.5" /> Paper lock · {guard.violations}/3 switches
        </p>
        <button
          type="button"
          onClick={togglePaperFullscreen}
          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[11px] text-paper/45 transition hover:border-lime hover:text-lime"
        >
          {paperFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          {paperFullscreen ? "Exit lock full screen" : "Lock full screen"}
        </button>
      </div>

      {guard.warning || guard.reenterNeeded ? (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-tangerine/40 bg-tangerine/10 px-3 py-2 text-[11px] text-tangerine">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span className="flex-1">{guard.warning ?? "Fullscreen band ho gaya. Paper me wapas aa."}</span>
          {guard.reenterNeeded ? (
            <button type="button" onClick={() => void guard.relock()} className="rounded-full border border-tangerine/50 px-2.5 py-1 text-[10px]">
              Wapas paper me aa
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={submitNow}
          className="inline-flex items-center gap-1.5 text-xs text-paper/40 hover:text-paper"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Submit & exit
        </button>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "flex h-9 items-center gap-1.5 rounded-full border px-4 font-mono text-sm font-semibold",
              remaining <= 60 ? "border-lime bg-lime/10 text-lime" : "border-line text-paper/70",
            )}
          >
            <Clock className="h-3.5 w-3.5" /> {formatTime(remaining)}
          </span>
          <span className="rounded-full border border-line px-3 py-1.5 text-[11px] text-paper/45">
            {answeredCount}/{total} answered
          </span>
        </div>
      </div>

      <div className="mt-3 flex gap-1 overflow-x-auto pb-1">
        {subjects.map((subject) => {
          const section = session.filter((item) => item.subject === subject);
          if (section.length === 0) return null;
          const answered = section.filter(
            (item) => answers[item.id] !== null && answers[item.id] !== undefined,
          ).length;
          const active = subject === activeSubject;
          return (
            <button
              key={subject}
              type="button"
              onClick={() => {
                const first = session.findIndex((item) => item.subject === subject);
                if (first >= 0) setIndex(first);
              }}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] transition",
                active ? "border-lime bg-lime text-ink" : "border-line text-paper/45 hover:border-paper/35",
              )}
            >
              {subject}
              <span className={cn("text-[10px]", active ? "text-ink/55" : "text-paper/25")}>
                {answered}/{section.length}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex gap-1 overflow-x-auto pb-1">
        {sectionQuestions.map(({ item, itemIndex }) => {
          const isAnswered = answers[item.id] !== null && answers[item.id] !== undefined;
          const isMarked = Boolean(marked[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(itemIndex)}
              className={cn(
                "relative grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-[11px] font-semibold transition",
                itemIndex === index
                  ? "border-lime bg-lime text-ink"
                  : isAnswered
                    ? "border-lime/40 bg-lime/10 text-lime"
                    : "border-line text-paper/40 hover:border-paper/35",
              )}
              aria-label={`Question ${itemIndex + 1}${isMarked ? ", marked" : ""}`}
            >
              {itemIndex + 1}
              {isMarked ? <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-paper" /> : null}
            </button>
          );
        })}
      </div>

      <div className="paper-card mt-4 p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-lime">
            {question.subject}
          </span>
          <span className="rounded-full border border-ink/15 px-2.5 py-1 text-[10px] font-medium text-ink/50">
            {question.topic}
          </span>
          <span className="ml-auto mono-label text-ink/35">
            Q{index + 1} · {question.difficulty}
          </span>
        </div>

        <MathText className="mt-6 block font-serif text-[21px] leading-[1.65] text-ink sm:text-[23px]">
          {question.prompt}
        </MathText>

        <div className="mt-6 grid gap-2.5">
          {question.options.map((option, optionIndex) => {
            const chosen = answers[question.id] === optionIndex;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition",
                  chosen
                    ? "border-ink bg-ink text-paper"
                    : "border-ink/15 bg-white/40 text-ink hover:border-ink/45 hover:bg-white/70",
                )}
                aria-pressed={chosen}
              >
                <span
                  className={cn(
                    "grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] font-bold",
                    chosen ? "border-current" : "border-ink/20",
                  )}
                >
                  {String.fromCharCode(65 + optionIndex)}
                </span>
                <MathText className="flex-1 font-serif text-[15px] leading-relaxed">{option}</MathText>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-4">
          <button
            type="button"
            onClick={() => setAnswers((current) => ({ ...current, [question.id]: null }))}
            className="text-[11px] text-ink/40 hover:text-ink"
          >
            Clear response
          </button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMarked((current) => ({ ...current, [question.id]: !current[question.id] }))}
              className="border-ink/20 text-ink/60 hover:border-ink hover:text-ink"
            >
              <Flag className={cn("h-3.5 w-3.5", marked[question.id] && "fill-current text-ink")} />
              {marked[question.id] ? "Marked" : "Mark"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIndex((current) => Math.max(0, current - 1))}
              disabled={index === 0}
              className="border-ink/20 text-ink/60 hover:border-ink hover:text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Button>
            {index >= total - 1 ? (
              <Button onClick={submitNow} size="sm">
                Submit <Check className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button onClick={() => setIndex((current) => current + 1)} size="sm">
                Next <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-[11px] text-paper/30">
        {sectionAnswered}/{sectionQuestions.length} answered in {activeSubject} · {markedCount} marked · timer auto-submits at zero
      </p>
    </div>
  );
}
