"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  Check,
  Coffee,
  Lightbulb,
  Lock,
  Play,
  Save,
  Send,
  ShieldCheck,
  Timer,
  X,
} from "lucide-react";
import { Pet } from "@/components/pet/pet";
import { Button } from "@/components/ui/button";
import { MathText } from "@/components/ui/math-text";
import { lectureBreakQuestions, lectureFocusDefaults } from "@/lib/lecture-focus";
import { sendStudyWin } from "@/lib/native/notifications";
import { useStore } from "@/lib/store";
import { useFocusGuard } from "@/lib/use-focus-guard";
import type { LectureFocusSession, Question } from "@/lib/types";
import { cn } from "@/lib/utils";

type LectureLockInput = {
  videoId: string;
  title: string;
  channel: string;
  subject: string;
  chapter?: string;
};

type Props = {
  lecture: LectureLockInput;
  onClose: () => void;
};

type Phase = "setup" | "focus" | "break" | "return" | "failed";

type AnswerState = Record<string, { selected: number; correct: boolean }>;

function formatClock(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatTimestamp(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function LectureFocus({ lecture, onClose }: Props) {
  const profile = useStore((state) => state.profile);
  const recordLecture = useStore((state) => state.recordLecture);
  const recordLectureFocus = useStore((state) => state.recordLectureFocus);
  const upsertNote = useStore((state) => state.upsertNote);

  const focusSeconds = lectureFocusDefaults.focusMinutes * 60;
  const breakSeconds = lectureFocusDefaults.breakMinutes * 60;

  const [phase, setPhase] = useState<Phase>("setup");
  const [focusRemaining, setFocusRemaining] = useState(focusSeconds);
  const [breakRemaining, setBreakRemaining] = useState(breakSeconds);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [failureReason, setFailureReason] = useState("Tab chhoda");
  const [noteText, setNoteText] = useState("");
  const [noteSaved, setNoteSaved] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<AnswerState>({});
  const [saved, setSaved] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [askText, setAskText] = useState("");
  const [askAnswer, setAskAnswer] = useState<string | null>(null);
  const [askBusy, setAskBusy] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);

  const startedAtRef = useRef<string | null>(null);
  const answersRef = useRef<AnswerState>({});
  const quizRef = useRef<Question[]>([]);
  const focusDoneRef = useRef(false);
  const savedRef = useRef(false);
  const failedRef = useRef(false);
  const failureReasonRef = useRef("Tab chhoda");
  const violationsCountRef = useRef(0);
  const phaseRef = useRef<Phase>("setup");

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const saveSession = useCallback(() => {
    if (savedRef.current || !startedAtRef.current) return;
    savedRef.current = true;
    const currentQuiz = quizRef.current;
    const currentAnswers = answersRef.current;
    const sessionAnswers = currentQuiz
      .filter((question) => currentAnswers[question.id])
      .map((question) => ({
        questionId: question.id,
        selected: currentAnswers[question.id].selected,
        correct: currentAnswers[question.id].correct,
        at: new Date().toISOString(),
      }));
    const quizCorrect = sessionAnswers.filter((answer) => answer.correct).length;
    const elapsedFocus = Math.max(0, focusSeconds - focusRemaining);
    const session: LectureFocusSession = {
      id: `lf-${Date.now().toString(36)}`,
      videoId: lecture.videoId,
      title: lecture.title,
      channel: lecture.channel,
      subject: lecture.subject,
      chapter: lecture.chapter,
      startedAt: startedAtRef.current,
      focusMinutes: focusDoneRef.current
        ? lectureFocusDefaults.focusMinutes
        : Math.max(0, Math.round(elapsedFocus / 60)),
      breakMinutes: lectureFocusDefaults.breakMinutes,
      watchedSec: focusDoneRef.current ? focusSeconds : elapsedFocus,
      distractions: violationsCountRef.current,
      quizTotal: currentQuiz.length,
      quizCorrect,
      completed: focusDoneRef.current && !failedRef.current,
      failed: failedRef.current,
      failureReason: failedRef.current ? failureReasonRef.current : undefined,
      answers: sessionAnswers,
      endedAt: new Date().toISOString(),
    };
    recordLectureFocus(session);
    setSaved(true);
  }, [focusRemaining, focusSeconds, lecture, recordLectureFocus]);

  const beginBreak = useCallback(() => {
    focusDoneRef.current = true;
    setPhase("break");
    setBreakRemaining(breakSeconds);
    setEndsAt(Date.now() + breakSeconds * 1000);
    const questions = lectureBreakQuestions({
      subject: lecture.subject,
      title: lecture.title,
      chapter: lecture.chapter,
    });
    quizRef.current = questions;
    setQuiz(questions);
    answersRef.current = {};
    setAnswers({});
    recordLecture({
      videoId: lecture.videoId,
      title: lecture.title,
      channel: lecture.channel,
      subject: lecture.subject,
      chapter: lecture.chapter,
      watchedSec: focusSeconds,
      completed: true,
      updatedAt: new Date().toISOString(),
    });
    void sendStudyWin("Lecture lock cleared", `${lecture.title} done. Break is earned.`);
  }, [breakSeconds, focusSeconds, lecture, recordLecture]);

  const handleViolation = useCallback(
    (reason: string, count: number) => {
      failureReasonRef.current = reason;
      setFailureReason(reason);
      violationsCountRef.current = count;
      if (count >= lectureFocusDefaults.maxDistractions) {
        failedRef.current = true;
        setPhase("failed");
        setEndsAt(null);
        setFocusRemaining(focusSeconds);
        setBreakRemaining(breakSeconds);
        setCooldownRemaining(lectureFocusDefaults.cooldownSeconds);
        if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
        saveSession();
      }
    },
    [breakSeconds, focusSeconds, saveSession],
  );

  const guard = useFocusGuard({
    active: phase === "focus" || phase === "break",
    shellRef,
    onViolation: handleViolation,
  });

  useEffect(() => {
    if ((phase !== "focus" && phase !== "break") || endsAt === null) return;
    let stopped = false;
    function tick() {
      if (stopped || endsAt === null) return;
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      if (phase === "focus") {
        setFocusRemaining(left);
        if (left <= 0) {
          stopped = true;
          beginBreak();
        }
      } else {
        setBreakRemaining(left);
        if (left <= 0) {
          stopped = true;
          setPhase("return");
          setEndsAt(null);
        }
      }
    }
    tick();
    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [beginBreak, endsAt, phase]);

  useEffect(() => {
    if (phase !== "failed" || cooldownRemaining <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownRemaining((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownRemaining, phase]);

  useEffect(() => {
    if (phase === "return") saveSession();
  }, [phase, saveSession]);

  useEffect(() => {
    return () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    };
  }, []);

  function startLock() {
    savedRef.current = false;
    setSaved(false);
    startedAtRef.current = new Date().toISOString();
    answersRef.current = {};
    setAnswers({});
    quizRef.current = [];
    setQuiz([]);
    violationsCountRef.current = 0;
    guard.resetGuard();
    focusDoneRef.current = false;
    failedRef.current = false;
    failureReasonRef.current = "Tab chhoda";
    setFailureReason("Tab chhoda");
    setCooldownRemaining(0);
    setFocusRemaining(focusSeconds);
    setBreakRemaining(breakSeconds);
    setNoteText("");
    setNoteSaved(null);
    setAskOpen(false);
    setAskText("");
    setAskAnswer(null);
    setPhase("focus");
    setEndsAt(Date.now() + focusSeconds * 1000);
    void guard.relock();
  }

  const finish = useCallback(() => {
    saveSession();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    onClose();
  }, [onClose, saveSession]);

  function abort() {
    if (!window.confirm("Session chhod de? Jo focus kiya woh diary me log ho jayega.")) return;
    finish();
  }

  function nextBlock() {
    saveSession();
    savedRef.current = false;
    startLock();
  }

  function chooseAnswer(question: Question, index: number) {
    if (answersRef.current[question.id]) return;
    const next = {
      ...answersRef.current,
      [question.id]: { selected: index, correct: index === question.answer },
    };
    answersRef.current = next;
    setAnswers(next);
  }

  async function askInLock() {
    const question = askText.trim().slice(0, 500);
    if (!question || askBusy) return;
    setAskBusy(true);
    setAskAnswer(null);
    try {
      const response = await fetch("/api/ai/doubt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, subject: lecture.subject }),
      });
      const data = (await response.json()) as { solution?: string; error?: string };
      setAskAnswer(data.solution ?? data.error ?? "Jawab nahi mila. Phrase badal kar try karo.");
    } catch {
      setAskAnswer("Network issue. Lock me hi reh kar ek baar aur try karo.");
    } finally {
      setAskBusy(false);
    }
  }

  function saveLockNote() {
    if (!noteText.trim()) return;
    const elapsed = Math.max(0, focusSeconds - focusRemaining);
    const stamp = formatTimestamp(elapsed);
    upsertNote({
      id: `lecture-${lecture.videoId}-${Math.floor(elapsed)}`,
      title: `${lecture.title} · ${stamp}`,
      body: `[${stamp}] ${noteText.trim()}\n\nLecture: ${lecture.title}\nChannel: ${lecture.channel}\nURL: https://www.youtube.com/watch?v=${lecture.videoId}`,
      subject: lecture.subject,
      chapter: lecture.chapter ?? lecture.title,
      tags: ["lecture", lecture.videoId],
      updatedAt: new Date().toISOString(),
      kind: "short",
      pinned: false,
    });
    setNoteSaved(stamp);
    setNoteText("");
    window.setTimeout(() => setNoteSaved(null), 2200);
  }

  const quizCorrect = Object.values(answers).filter((answer) => answer.correct).length;
  const petColor = profile?.petColor ?? "lime";
  const petKind = profile?.petKind ?? "blob";
  const petName = profile?.petName ?? "Bhai";
  const petMood = phase === "focus" ? "focus" : phase === "break" ? "hype" : "proud";

  return (
    <div
      ref={shellRef}
      role="dialog"
      aria-modal="true"
      aria-label="Lecture focus lock"
      className="fixed inset-0 z-[90] overflow-y-auto bg-ink px-4 py-5 sm:px-8 sm:py-7"
    >
      <div className="mx-auto flex min-h-full max-w-3xl flex-col">
        <div className="flex items-center justify-between gap-3">
          <p className="mono-label flex items-center gap-1.5 text-lime">
            <Lock className="h-3.5 w-3.5" /> Lecture lock
          </p>
          {phase === "setup" ? (
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[11px] text-paper/45 transition hover:border-paper/35 hover:text-paper"
            >
              <X className="h-3.5 w-3.5" /> Cancel
            </button>
          ) : phase === "focus" || phase === "break" ? (
            <button
              type="button"
              onClick={abort}
              className="flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[11px] text-paper/45 transition hover:border-tangerine/50 hover:text-tangerine"
            >
              <X className="h-3.5 w-3.5" /> End session
            </button>
          ) : null}
        </div>

        {phase === "setup" ? (
          <div className="flex flex-1 flex-col justify-center py-10">
            <div className="grid gap-6 sm:grid-cols-[1fr_180px] sm:items-center">
              <div>
                <h1 className="display text-4xl leading-tight sm:text-5xl">45 minute. No casual exit.</h1>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-paper/50">
                  Ek lecture. Phone neeche. 45 minute ke baad 15 minute ka break, aur break me usi lecture
                  par 3 sawaal. Break khatam? Wapas padhai.
                </p>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  <div className="rounded-2xl border border-lime/30 bg-lime/5 p-3">
                    <Timer className="h-4 w-4 text-lime" />
                    <p className="display mt-2 text-2xl">45m</p>
                    <p className="text-[10px] text-paper/35">locked focus</p>
                  </div>
                  <div className="rounded-2xl border border-line p-3">
                    <Coffee className="h-4 w-4 text-butter" />
                    <p className="display mt-2 text-2xl">15m</p>
                    <p className="text-[10px] text-paper/35">break</p>
                  </div>
                  <div className="rounded-2xl border border-line p-3">
                    <Brain className="h-4 w-4 text-tangerine" />
                    <p className="display mt-2 text-2xl">3</p>
                    <p className="text-[10px] text-paper/35">break sawaal</p>
                  </div>
                </div>
              </div>
              <div className="flex justify-center sm:justify-end">
                <Pet mood="idle" color={petColor} kind={petKind} name={petName} size={160} />
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-line bg-ink-2 p-4">
              <p className="text-sm font-semibold">{lecture.title}</p>
              <p className="mt-1 text-[11px] text-paper/35">
                {lecture.channel} · {lecture.subject}
                {lecture.chapter ? ` · ${lecture.chapter}` : ""}
              </p>
              <ul className="mt-3 space-y-1.5 text-[11px] text-paper/45">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime" /> Fullscreen lock, 3-switch
                  gate aur 60-second cooldown.
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-tangerine" /> Ek baar bahar gaye to warning
                  milegi aur lock wapas andar aayega. Teesri baar timer reset.
                </li>
                <li className="flex items-start gap-2">
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-butter" /> Lock ke andar hi Bhai se doubt
                  poochh sakta hai. Bahar jaana padega nahi.
                </li>
                <li className="flex items-start gap-2">
                  <Brain className="mt-0.5 h-3.5 w-3.5 shrink-0 text-butter" /> Break quiz lecture ke topic se
                  aayega, random GK se nahi.
                </li>
              </ul>
            </div>

            <Button onClick={startLock} size="lg" className="mt-5 w-full">
              <Play className="h-4 w-4" /> Start 45-minute lecture lock
            </Button>
            <p className="mt-3 text-center text-[10px] leading-relaxed text-paper/25">
              Web par doosri apps block nahi hoti. Fullscreen + tab tracking + return gate hi honest version
              hai. Native Android lock baad me.
            </p>
          </div>
        ) : null}

        {phase === "focus" ? (
          <div className="flex flex-1 flex-col justify-center py-6">
            <div className="flex items-center justify-between gap-3">
              <p className="mono-label flex items-center gap-1.5 text-lime">
                <Lock className="h-3.5 w-3.5" /> Locked in
              </p>
              <p className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/35">
                {guard.violations}/{lectureFocusDefaults.maxDistractions} switches
              </p>
            </div>

            {guard.warning || guard.reenterNeeded ? (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-tangerine/40 bg-tangerine/10 px-3 py-2 text-[11px] text-tangerine">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span className="flex-1">{guard.warning ?? "Fullscreen band ho gaya. Lecture me wapas aa."}</span>
                {guard.reenterNeeded ? (
                  <button type="button" onClick={() => void guard.relock()} className="rounded-full border border-tangerine/50 px-2.5 py-1 text-[10px]">
                    Wapas lecture me aa
                  </button>
                ) : null}
              </div>
            ) : null}

            <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-ink-2">
              <div className="aspect-video w-full bg-ink">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${lecture.videoId}`}
                  title={lecture.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  className="h-full w-full"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-col items-center text-center">
              <p className="display text-6xl tabular-nums sm:text-8xl">{formatClock(focusRemaining)}</p>
              <p className="mt-2 max-w-xl text-sm text-paper/55">{lecture.title}</p>
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-ink-2 px-4 py-3">
                <Pet mood={petMood} color={petColor} kind={petKind} name={petName} size={54} float={false} />
                <p className="max-w-xs text-left text-[11px] leading-relaxed text-paper/45">
                  Main yahin baitha hoon. 45 poore hone par break milega, tab tak screen se aankh mat hata.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAskOpen((current) => !current)}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[11px] text-paper/50 transition hover:border-lime hover:text-lime"
              >
                <Lightbulb className="h-3.5 w-3.5" /> {askOpen ? "Doubt band karo" : "Bhai se poochho (lock me)"}
              </button>

              {askOpen ? (
                <div className="mt-3 w-full max-w-xl rounded-2xl border border-line bg-ink-2 p-3 text-left">
                  <label className="mono-label text-paper/35" htmlFor="lock-doubt">
                    Lecture se related doubt
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="lock-doubt"
                      value={askText}
                      onChange={(event) => setAskText(event.target.value.slice(0, 500))}
                      placeholder="Equation ya concept likho"
                      className="h-10 flex-1 rounded-xl border border-line bg-ink px-3 text-xs text-paper outline-none focus:border-lime"
                    />
                    <Button onClick={askInLock} disabled={!askText.trim() || askBusy} size="sm">
                      <Send className="h-3.5 w-3.5" /> {askBusy ? "..." : "Ask"}
                    </Button>
                  </div>
                  {askAnswer ? (
                    <p className="mt-2 rounded-xl border border-line bg-ink px-3 py-2 text-[11px] leading-relaxed text-paper/60">
                      {askAnswer}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-3 w-full max-w-xl rounded-2xl border border-line bg-ink-2 p-3 text-left">
                <div className="flex items-center justify-between gap-2">
                  <p className="mono-label text-paper/35">Timestamp note</p>
                  <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] tabular-nums text-lime/80">
                    {formatTimestamp(focusSeconds - focusRemaining)}
                  </span>
                </div>
                <textarea
                  value={noteText}
                  onChange={(event) => setNoteText(event.target.value.slice(0, 600))}
                  rows={2}
                  placeholder="Jo samajh aaya, ek line mein likh..."
                  className="mt-2 w-full resize-none rounded-xl border border-line bg-ink px-3 py-2 text-[11px] leading-relaxed text-paper outline-none transition focus:border-lime"
                />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Button onClick={saveLockNote} disabled={!noteText.trim()} size="sm">
                    <Save className="h-3.5 w-3.5" /> Save at {formatTimestamp(focusSeconds - focusRemaining)}
                  </Button>
                  {noteSaved ? (
                    <span className="text-[10px] text-lime/80">Saved at {noteSaved}</span>
                  ) : (
                    <span className="text-[10px] text-paper/30">Goes to Notes with a lecture tag.</span>
                  )}
                </div>
              </div>

              <p className="mt-4 text-[10px] text-paper/25">
                Lecture 45 minute par watched mark hogi. Break me 3 sawaal aayenge.
              </p>
            </div>
          </div>
        ) : null}

        {phase === "break" ? (
          <div className="flex-1 py-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="mono-label flex items-center gap-1.5 text-butter">
                  <Coffee className="h-3.5 w-3.5" /> Break unlocked
                </p>
                <h2 className="display mt-1 text-3xl sm:text-4xl">15 minute. Dimag thanda.</h2>
              </div>
              <div className="text-right">
                <p className="display text-4xl tabular-nums text-butter">{formatClock(breakRemaining)}</p>
                <p className="text-[10px] text-paper/30">break left</p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-ink-2 p-3">
              <Pet mood="hype" color={petColor} kind={petKind} name={petName} size={62} float={false} />
              <div className="min-w-0">
                <p className="text-xs font-semibold">Break quiz: jo abhi dekha</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-paper/40">
                  {quiz.length} sawaal · {lecture.title}
                  {lecture.chapter ? ` · ${lecture.chapter}` : ""}
                </p>
              </div>
              <div className="ml-auto shrink-0 text-right">
                <p className="display text-xl text-lime">{quizCorrect}/{quiz.length}</p>
                <p className="text-[9px] text-paper/30">correct</p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {quiz.map((question, index) => {
                const answer = answers[question.id];
                return (
                  <div key={question.id} className="rounded-2xl border border-line bg-ink-2 p-4">
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-lime/15 text-[10px] font-semibold text-lime">
                        {index + 1}
                      </span>
                      <MathText className="block font-serif text-sm leading-relaxed text-paper/75">
                        {question.prompt}
                      </MathText>
                    </div>
                    <div className="mt-3 grid gap-1.5">
                      {question.options.map((option, optionIndex) => {
                        const isChosen = answer?.selected === optionIndex;
                        const isCorrect = question.answer === optionIndex;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => chooseAnswer(question, optionIndex)}
                            disabled={Boolean(answer)}
                            className={cn(
                              "flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-[11px] transition",
                              !answer && "border-line text-paper/55 hover:border-lime/50 hover:text-paper",
                              answer && isCorrect && "border-lime bg-lime/10 text-lime",
                              answer && isChosen && !isCorrect && "border-tangerine bg-tangerine/10 text-tangerine",
                              answer && !isCorrect && !isChosen && "border-line text-paper/25",
                            )}
                          >
                            <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-current text-[8px]">
                              {String.fromCharCode(65 + optionIndex)}
                            </span>
                            <MathText className="flex-1 text-left font-serif">{option}</MathText>
                            {answer && isCorrect ? <Check className="ml-auto h-3.5 w-3.5 shrink-0" /> : null}
                          </button>
                        );
                      })}
                    </div>
                    {answer ? (
                      <p className="mt-2 rounded-xl border border-line bg-ink px-3 py-2 text-[10px] leading-relaxed text-paper/45">
                        {answer.correct ? "Sahi. " : "Nahi. "}
                        <MathText className="font-serif">{question.explanation}</MathText>
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-center text-[10px] text-paper/25">
              Break khatam hote hi return gate khulega. Jaldi bhaagne ka option nahi.
            </p>
          </div>
        ) : null}

        {phase === "failed" ? (
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-full border border-tangerine/40 bg-tangerine/10">
              <AlertTriangle className="h-7 w-7 text-tangerine" />
            </div>
            <p className="mono-label mt-4 text-tangerine">Lock failed</p>
            <h2 className="display mt-2 text-4xl sm:text-5xl">Teen switches. Timer reset.</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-paper/50">
              {failureReason}. Browser web lock app switch physically block nahi kar sakta. Isliye 3
              switches par session fail hota hai, timer reset hota hai aur 60-second cooldown chalta hai.
            </p>
            <p className="display mt-5 text-5xl tabular-nums text-tangerine">{formatClock(cooldownRemaining)}</p>
            <p className="mt-1 text-[10px] text-paper/30">cooldown</p>
            <div className="mt-5 flex w-full max-w-md flex-col gap-2 sm:flex-row">
              <Button onClick={startLock} disabled={cooldownRemaining > 0} size="lg" className="flex-1">
                <Play className="h-4 w-4" /> Restart lock
              </Button>
              <Button onClick={finish} variant="outline" size="lg" className="flex-1">
                End for today <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : null}

        {phase === "return" ? (
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <Pet mood="proud" color={petColor} kind={petKind} name={petName} size={180} />
            <p className="mono-label mt-4 text-lime">Break over</p>
            <h2 className="display mt-2 text-4xl sm:text-5xl">Wapas padhai?</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-paper/50">
              15 minute ho gaye. Ab do hi raaste hain: agla 45-minute block, ya aaj ka session end. Scroll
              karne ka teesra option nahi hai.
            </p>

            <div className="mt-5 grid w-full max-w-md grid-cols-3 gap-2">
              <div className="rounded-2xl border border-line p-3">
                <p className="mono-label text-paper/30">Quiz</p>
                <p className="display mt-1 text-xl text-lime">{quizCorrect}/{quiz.length || 0}</p>
              </div>
              <div className="rounded-2xl border border-line p-3">
                <p className="mono-label text-paper/30">Focus</p>
                <p className="display mt-1 text-xl">45m</p>
              </div>
              <div className="rounded-2xl border border-line p-3">
                <p className="mono-label text-paper/30">Tabs</p>
                <p className="display mt-1 text-xl">{guard.violations}</p>
              </div>
            </div>

            {saved ? (
              <p className="mt-3 flex items-center gap-1.5 text-[10px] text-paper/30">
                <Check className="h-3 w-3 text-lime" /> Session pet diary me save ho gaya.
              </p>
            ) : null}

            <div className="mt-5 flex w-full max-w-md flex-col gap-2 sm:flex-row">
              <Button onClick={nextBlock} size="lg" className="flex-1">
                <Play className="h-4 w-4" /> Next 45-min block
              </Button>
              <Button onClick={finish} variant="outline" size="lg" className="flex-1">
                End for today <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
