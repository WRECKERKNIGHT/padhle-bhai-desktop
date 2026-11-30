"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Clock,
  Flame,
  Heart,
  RotateCcw,
  Shield,
  Skull,
  Swords,
  Target,
  Trophy,
} from "lucide-react";
import { MemeSticker } from "@/components/brand/meme-stickers";
import { Button, ButtonLink } from "@/components/ui/button";
import { MathText } from "@/components/ui/math-text";
import { publishedQuestions, examSlugsForQuestion } from "@/lib/question-bank";
import { useStore } from "@/lib/store";
import { chapterForTopic, chaptersFor, syllabusSubjects } from "@/lib/syllabus";
import { useMounted } from "@/lib/use-mounted";
import { cn, percent } from "@/lib/utils";
import type { BossResult, BossTier, Difficulty, Question } from "@/lib/types";

type Phase = "setup" | "active" | "result";

type TierConfig = {
  id: BossTier;
  label: string;
  questions: number;
  minutes: number;
  lives: number;
  hint: string;
};

const tiers: TierConfig[] = [
  { id: "warmup", label: "Warm-up", questions: 6, minutes: 10, lives: 4, hint: "Easy first. Learn the pattern." },
  { id: "boss", label: "Boss", questions: 10, minutes: 10, lives: 3, hint: "The honest fight." },
  { id: "nightmare", label: "Nightmare", questions: 12, minutes: 8, lives: 2, hint: "Hard first. No mercy." },
];

const difficultyRank: Record<Difficulty, number> = { easy: 0, medium: 1, hard: 2 };

function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function bossNameFor(chapter: string) {
  return `${chapter} Boss`;
}

function poolFor(exam: string, subject: string, chapter: string) {
  const needle = chapter.toLowerCase();
  return publishedQuestions.filter((question) => {
    if (question.subject !== subject) return false;
    if (!examSlugsForQuestion(question).includes(exam)) return false;
    const topic = question.topic.toLowerCase();
    return (
      topic === needle ||
      topic.includes(needle) ||
      needle.includes(topic) ||
      chapterForTopic(question.topic) === chapter
    );
  });
}

export function BossArena() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const bossResults = useStore((state) => state.bossResults);
  const recordBoss = useStore((state) => state.recordBoss);
  const recordAnswer = useStore((state) => state.recordAnswer);
  const rewindTokens = useStore((state) => state.rewindTokens);
  const consumeRewind = useStore((state) => state.consumeRewind);

  const exam = profile?.exam ?? "jee-main";
  const subjects = syllabusSubjects(exam);
  const [subject, setSubject] = useState(subjects[0] ?? "Physics");
  const initialChapters = chaptersFor(exam, subjects[0] ?? "Physics");
  const [chapter, setChapter] = useState(initialChapters[0]?.name ?? "");
  const [tier, setTier] = useState<BossTier>("boss");
  const [phase, setPhase] = useState<Phase>("setup");
  const [session, setSession] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [bossHp, setBossHp] = useState(100);
  const [lives, setLives] = useState(3);
  const [remaining, setRemaining] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState<{ question: Question; chosen: number }[]>([]);
  const [result, setResult] = useState<BossResult | null>(null);
  const stats = useRef({ correct: 0, wrong: 0, answered: 0, bossHp: 100, lives: 3 });
  const finished = useRef(false);
  const questionStartedAt = useRef(0);

  const chapters = useMemo(() => chaptersFor(exam, subject), [exam, subject]);
  const tierConfig = tiers.find((item) => item.id === tier) ?? tiers[1];
  const pool = useMemo(() => poolFor(exam, subject, chapter), [chapter, exam, subject]);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    const total = session.length;
    const won = stats.current.bossHp <= 0;
    const bossResult: BossResult = {
      id: `boss-${Date.now()}`,
      chapter,
      subject,
      bossName: bossNameFor(chapter),
      tier,
      total,
      correct: stats.current.correct,
      wrong: stats.current.wrong,
      skipped: Math.max(0, total - stats.current.answered),
      hpLeft: stats.current.bossHp,
      maxHp: 100,
      livesLeft: stats.current.lives,
      won,
      durationSec: Math.max(0, tierConfig.minutes * 60 - remaining),
      at: new Date().toISOString(),
    };
    recordBoss(bossResult);
    setResult(bossResult);
    setPhase("result");
  }, [chapter, recordBoss, remaining, session.length, subject, tier, tierConfig.minutes]);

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
    const timer = window.setTimeout(() => finish(), 0);
    return () => window.clearTimeout(timer);
  }, [finish, phase, remaining]);

  function chooseSubject(next: string) {
    setSubject(next);
    const nextChapters = chaptersFor(exam, next);
    setChapter(nextChapters[0]?.name ?? "");
  }

  function begin() {
    const tierPool = shuffle(pool).sort((left, right) => {
      if (tier === "warmup") return difficultyRank[left.difficulty] - difficultyRank[right.difficulty];
      if (tier === "nightmare") return difficultyRank[right.difficulty] - difficultyRank[left.difficulty];
      return 0;
    });
    const picked = tierPool.slice(0, Math.min(tierConfig.questions, tierPool.length));
    if (picked.length === 0) return;
    stats.current = { correct: 0, wrong: 0, answered: 0, bossHp: 100, lives: tierConfig.lives };
    finished.current = false;
    setSession(picked);
    setIndex(0);
    setSelected(null);
    setSubmitted(false);
    setBossHp(100);
    setLives(tierConfig.lives);
    setRemaining(tierConfig.minutes * 60);
    setCorrectCount(0);
    setWrongAnswers([]);
    setResult(null);
    questionStartedAt.current = Date.now();
    setPhase("active");
  }

  function lockAnswer() {
    const question = session[index];
    if (!question || selected === null || submitted) return;
    const correct = selected === question.answer;
    const durationSec = Math.max(1, Math.round((Date.now() - questionStartedAt.current) / 1000));
    const damage = Math.ceil(100 / Math.max(session.length, 1));
    const nextHp = correct ? Math.max(0, stats.current.bossHp - damage) : stats.current.bossHp;
    const nextLives = correct ? stats.current.lives : Math.max(0, stats.current.lives - 1);
    stats.current = {
      correct: stats.current.correct + (correct ? 1 : 0),
      wrong: stats.current.wrong + (correct ? 0 : 1),
      answered: stats.current.answered + 1,
      bossHp: nextHp,
      lives: nextLives,
    };
    setBossHp(nextHp);
    setLives(nextLives);
    setCorrectCount((current) => current + (correct ? 1 : 0));
    if (!correct) setWrongAnswers((current) => [...current, { question, chosen: selected }]);
    recordAnswer({
      questionId: question.id,
      correct,
      xp: question.xp,
      subject: question.subject,
      topic: question.topic,
      difficulty: question.difficulty,
      durationSec,
        mode: "battle",
    });
    setSubmitted(true);
  }

  function next() {
    const ended = index + 1 >= session.length || stats.current.bossHp <= 0 || stats.current.lives <= 0;
    if (ended) {
      finish();
      return;
    }
    setIndex((current) => current + 1);
    setSelected(null);
    setSubmitted(false);
    questionStartedAt.current = Date.now();
  }

  if (!mounted) {
    return (
      <div className="mx-auto max-w-5xl animate-pulse">
        <div className="h-4 w-36 rounded-full bg-paper/10" />
        <div className="mt-4 h-80 rounded-[1.5rem] bg-paper/5" />
      </div>
    );
  }

  if (phase === "active") {
    const question = session[index];
    if (!question) return null;
    const ended = bossHp <= 0 || lives <= 0 || index + 1 >= session.length;
    const chosen = selected !== null ? question.options[selected] : null;
    return (
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="mono-label text-lime">Boss fight</p>
            <h1 className="display mt-1 text-2xl sm:text-3xl">{bossNameFor(chapter)}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 items-center gap-1.5 rounded-full border border-line px-4 font-mono text-sm font-semibold text-paper/70">
              <Clock className="h-3.5 w-3.5" /> {formatTime(remaining)}
            </span>
            <span className="flex h-9 items-center gap-1 rounded-full border border-line px-3">
              {Array.from({ length: tierConfig.lives }).map((_, heart) => (
                <Heart
                  key={heart}
                  className={cn("h-3.5 w-3.5", heart < lives ? "fill-lime text-lime" : "text-paper/20")}
                />
              ))}
            </span>
          </div>
        </div>

        <section className="mt-4 rounded-3xl border border-line bg-ink-2 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime/10 text-lime">
                <Skull className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">{bossNameFor(chapter)}</p>
                <p className="text-[10px] text-paper/35">
                  {subject} · {chapter} · {tierConfig.label}
                </p>
              </div>
            </div>
            <span className="mono-label text-lime">{bossHp} HP</span>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-paper/10">
            <div
              className={cn("h-full rounded-full transition-all duration-500", bossHp <= 25 ? "bg-paper" : "bg-lime")}
              style={{ width: `${bossHp}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] text-paper/30">
            <span>
              {correctCount}/{session.length} correct · {lives} lives left
            </span>
            <span>Question {index + 1} of {session.length}</span>
          </div>
        </section>

        <section className="paper-card mt-4 p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-lime">
              {question.subject}
            </span>
            <span className="rounded-full border border-ink/15 px-2.5 py-1 text-[10px] font-medium text-ink/50">
              {question.topic}
            </span>
            <span className="ml-auto mono-label text-ink/35">{question.difficulty}</span>
          </div>

          <MathText className="mt-6 block font-serif text-[21px] leading-[1.65] text-ink sm:text-[23px]">
            {question.prompt}
          </MathText>

          <div className="mt-6 grid gap-2.5">
            {question.options.map((option, optionIndex) => {
              const isAnswer = submitted && question.answer === optionIndex;
              const isPicked = selected === optionIndex;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelected(optionIndex)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition",
                    submitted && isAnswer && "border-ink bg-ink text-paper",
                    submitted && isPicked && !isAnswer && "border-ink/30 bg-ink/10 text-ink/45",
                    submitted && !isAnswer && !isPicked && "border-ink/10 opacity-40",
                    !submitted && isPicked && "border-ink bg-ink text-paper",
                    !submitted && !isPicked && "border-ink/15 bg-white/40 text-ink hover:border-ink/45 hover:bg-white/70",
                  )}
                  aria-pressed={isPicked}
                >
                  <span
                    className={cn(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] font-bold",
                      isPicked ? "border-current" : "border-ink/20",
                    )}
                  >
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <MathText className="flex-1 font-serif text-[15px] leading-relaxed">{option}</MathText>
                </button>
              );
            })}
          </div>

          {submitted ? (
            <div className="mt-4 rounded-2xl border border-ink/15 bg-ink/5 px-4 py-3">
              <p className={cn("text-[11px] font-semibold", selected === question.answer ? "text-ink" : "text-ink/50")}>
                {selected === question.answer ? "Hit. Boss HP down." : "Miss. Boss ne ek life le li."}
              </p>
              <MathText className="mt-1 block font-serif text-[13px] leading-relaxed text-ink/65">
                {question.explanation}
              </MathText>
              <div className="mt-3 flex justify-end">
                <Button onClick={next} size="sm">
                  {ended ? "See result" : "Next hit"} <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-4">
              <span className="text-[11px] text-ink/35">
                {chosen ? "One answer. Then the boss hits back." : "Pick an option to attack."}
              </span>
              <Button onClick={lockAnswer} disabled={selected === null} size="sm">
                <Swords className="h-3.5 w-3.5" /> Lock answer
              </Button>
            </div>
          )}
        </section>
      </div>
    );
  }

  if (phase === "result" && result) {
    const accuracy = percent(result.correct, result.total);
    return (
      <div className="mx-auto max-w-4xl">
        <div className="ink-card relative overflow-hidden p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-lime/10 blur-3xl" />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="mono-label text-lime">{result.won ? "Boss down" : "Boss survived"}</p>
              <h1 className="display mt-2 text-4xl sm:text-5xl">
                {result.won ? "Chapter cleared." : "Ek aur round."}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-paper/50">
                {result.won
                  ? `${result.bossName} gir gaya. ${result.correct}/${result.total} hits, ${accuracy}% accuracy.`
                  : `${result.bossName} ne ${result.hpLeft} HP bacha li. Weak spots neeche hain — wahi wapas karo.`}
              </p>
            </div>
            <MemeSticker art={result.won ? "trophy" : "flame"} tone="lime" rotate={4} className="h-24 w-24" />
          </div>

          <div className="mt-6 grid gap-2 sm:grid-cols-4">
            {[
              { label: "Boss HP left", value: `${result.hpLeft}/100` },
              { label: "Correct", value: `${result.correct}/${result.total}` },
              { label: "Accuracy", value: `${accuracy}%` },
              { label: "Time", value: `${Math.round(result.durationSec / 60)} min` },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-line bg-ink px-4 py-3">
                <p className="mono-label text-paper/30">{item.label}</p>
                <p className="mt-1 text-lg font-semibold">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={() => setPhase("setup")} size="md">
              <RotateCcw className="h-4 w-4" /> Fight again
            </Button>
            {rewindTokens > 0 ? (
              <Button
                onClick={() => {
                  if (consumeRewind()) begin();
                }}
                variant="outline"
                size="md"
              >
                <RotateCcw className="h-4 w-4" /> Boss Rewind ({rewindTokens})
              </Button>
            ) : null}
            <ButtonLink href={`/app/practice?subject=${encodeURIComponent(result.subject)}&chapter=${encodeURIComponent(result.chapter)}`} variant="outline" size="md">
              Practice this chapter <ArrowRight className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/app/boss" variant="ghost" size="md">
              Boss arena
            </ButtonLink>
          </div>
        </div>

        {wrongAnswers.length > 0 ? (
          <section className="mt-6 ink-card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <p className="mono-label text-paper/35">Weak spots from this fight</p>
              <span className="text-[11px] text-paper/30">{wrongAnswers.length} misses</span>
            </div>
            <ul className="mt-4 space-y-2">
              {wrongAnswers.map(({ question, chosen }) => (
                <li key={question.id} className="rounded-2xl border border-line px-4 py-3">
                  <MathText className="block text-xs leading-relaxed text-paper/65">{question.prompt}</MathText>
                  <p className="mt-2 text-[10px] text-paper/30">
                    You chose <MathText>{question.options[chosen]}</MathText> · Correct{" "}
                    <MathText className="text-lime">{question.options[question.answer]}</MathText>
                  </p>
                  <MathText className="mt-2 block font-serif text-[12px] leading-relaxed text-paper/50">
                    {question.explanation}
                  </MathText>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    );
  }

  const history = bossResults.slice(0, 6);
  const enough = pool.length >= 3;
  return (
    <div className="mx-auto max-w-5xl">
      <p className="mono-label text-lime">Chapter Boss Fights</p>
      <h1 className="display mt-2 text-4xl sm:text-5xl">Chapter ko boss banao.</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-paper/50">
        Ek chapter. Ek boss. Correct answers uski HP girate hain, wrong answers teri lives. Timer khatam
        mat hone de. No ranks, no public board — sirf chapter ke saath one-on-one.
      </p>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="ink-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-lime" />
            <h2 className="text-sm font-semibold">Pick the fight</h2>
          </div>

          <p className="mono-label mt-5 text-paper/35">Subject</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {subjects.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => chooseSubject(item)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[11px] transition",
                  subject === item ? "border-lime bg-lime text-ink" : "border-line text-paper/45 hover:border-paper/35",
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <label className="mt-5 block">
            <span className="mono-label text-paper/35">Chapter</span>
            <select
              value={chapter}
              onChange={(event) => setChapter(event.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-line bg-ink px-3 text-sm text-paper outline-none focus:border-lime"
            >
              {chapters.map((item) => (
                <option key={item.name} value={item.name} className="bg-ink">
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <p className="mono-label mt-5 text-paper/35">Difficulty</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {tiers.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTier(item.id)}
                className={cn(
                  "rounded-2xl border px-3 py-3 text-left transition",
                  tier === item.id ? "border-lime bg-lime/10" : "border-line hover:border-paper/35",
                )}
                aria-pressed={tier === item.id}
              >
                <span className="block text-xs font-semibold">{item.label}</span>
                <span className="mt-0.5 block text-[10px] text-paper/35">{item.hint}</span>
              </button>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-line bg-ink p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lime/10 text-lime">
                  <Skull className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{bossNameFor(chapter)}</p>
                  <p className="text-[10px] text-paper/35">{chapter} · {subject}</p>
                </div>
              </div>
              <span className="mono-label text-lime">100 HP</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-line px-2 py-2">
                <p className="text-lg font-semibold">{Math.min(tierConfig.questions, pool.length)}</p>
                <p className="text-[10px] text-paper/30">questions</p>
              </div>
              <div className="rounded-xl border border-line px-2 py-2">
                <p className="text-lg font-semibold">{tierConfig.minutes}</p>
                <p className="text-[10px] text-paper/30">minutes</p>
              </div>
              <div className="rounded-xl border border-line px-2 py-2">
                <p className="text-lg font-semibold">{tierConfig.lives}</p>
                <p className="text-[10px] text-paper/30">lives</p>
              </div>
            </div>
          </div>

          {!enough ? (
            <p className="mt-3 rounded-xl border border-paper/15 bg-paper/5 px-3 py-2 text-[11px] text-paper/55">
              Is chapter mein abhi {pool.length} question{pool.length === 1 ? "" : "s"} hain. Kam se kam 3 chahiye.
            </p>
          ) : null}

          <Button onClick={begin} disabled={!enough} size="lg" className="mt-5 w-full sm:w-auto">
            <Flame className="h-4 w-4" /> Start the boss fight
          </Button>
        </section>

        <aside className="space-y-4">
          <div className="rounded-[1.5rem] border border-line bg-ink-2 p-5">
            <div className="flex items-center gap-2 text-lime">
              <Shield className="h-4 w-4" />
              <p className="text-sm font-semibold">How the fight works</p>
            </div>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-paper/45">
              <li>· Correct answer = boss HP down.</li>
              <li>· Wrong answer = one life gone.</li>
              <li>· Boss HP 0 = chapter cleared.</li>
              <li>· Timer 0 or lives 0 = boss survives.</li>
            </ul>
          </div>

          <div className="rounded-[1.5rem] border border-line p-5">
            <div className="flex items-center justify-between">
              <p className="mono-label text-paper/30">Boss history</p>
              <Target className="h-4 w-4 text-paper/25" />
            </div>
            {history.length === 0 ? (
              <p className="mt-3 text-xs text-paper/30">No fights yet. Pick a chapter and start.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {history.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-2 text-[11px]">
                    <span className="min-w-0 truncate text-paper/55">{item.chapter}</span>
                    <span className={cn("shrink-0", item.won ? "text-lime" : "text-paper/30")}>
                      {item.won ? "cleared" : `${item.hpLeft} HP`} · {item.correct}/{item.total}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-[1.5rem] border border-line p-5">
            <div className="flex items-center gap-2 text-paper/50">
              <Trophy className="h-4 w-4" />
              <p className="text-xs font-semibold">Win condition</p>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-paper/35">
              Boss ko harane ke liye chapter ke questions ko accuracy se maaro. Speed bonus nahi hai —
              sahi answer hi damage hai.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
