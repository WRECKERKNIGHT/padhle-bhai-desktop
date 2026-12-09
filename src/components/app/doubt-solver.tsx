"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  ImagePlus,
  Loader2,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { prepareImage } from "@/lib/image";
import { speakPet, stopPetVoice } from "@/lib/pet-voice";
import { useStore } from "@/lib/store";
import { coachPrompts } from "@/lib/upgrades";
import { cn } from "@/lib/utils";

type DoubtSolution = {
  academic: boolean;
  subject: string;
  concept: string;
  method: string[];
  hints: string[];
  answer: string;
  commonMistake: string;
  practice: string;
  refusal: string;
};

const subjects = ["Auto", "Physics", "Chemistry", "Maths", "Biology"];

type TeacherStep = {
  kicker: string;
  body: string;
  tone: "concept" | "method" | "hint" | "answer" | "mistake" | "practice";
};

function buildTeacherSteps(solution: DoubtSolution): TeacherStep[] {
  const steps: TeacherStep[] = [{ kicker: "Pehle concept", body: solution.concept, tone: "concept" }];
  solution.method.forEach((step, index) => {
    steps.push({ kicker: `Step ${index + 1}`, body: step, tone: "method" });
  });
  solution.hints.forEach((hint, index) => {
    steps.push({ kicker: `Hint ${index + 1}`, body: hint, tone: "hint" });
  });
  steps.push({ kicker: "Final answer", body: solution.answer, tone: "answer" });
  if (solution.commonMistake?.trim()) {
    steps.push({ kicker: "Yeh galti mat karna", body: solution.commonMistake, tone: "mistake" });
  }
  if (solution.practice?.trim()) {
    steps.push({ kicker: "Aage ka practice", body: solution.practice, tone: "practice" });
  }
  return steps.filter((step) => step.body?.trim());
}

const toneChip: Record<TeacherStep["tone"], string> = {
  concept: "border-cyan-300/40 bg-cyan-300/10 text-cyan-200",
  method: "border-lime/40 bg-lime/10 text-lime",
  hint: "border-butter/40 bg-butter/10 text-butter",
  answer: "border-lime/50 bg-lime/15 text-lime",
  mistake: "border-tangerine/40 bg-tangerine/10 text-tangerine",
  practice: "border-violet-400/40 bg-violet-400/10 text-violet-200",
};

function TeacherBoard({
  solution,
  onNew,
}: {
  solution: DoubtSolution;
  onNew: () => void;
}) {
  const steps = useMemo(() => buildTeacherSteps(solution), [solution]);
  const [step, setStep] = useState(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const current = steps[Math.min(step, steps.length - 1)];
  const last = step >= steps.length - 1;

  useEffect(() => {
    if (!voiceOn || !current) return;
    speakPet(`${current.kicker}. ${current.body}`);
    return () => stopPetVoice();
  }, [current, voiceOn]);

  useEffect(() => stopPetVoice, []);

  function go(next: number) {
    setStep(Math.max(0, Math.min(steps.length - 1, next)));
  }

  return (
    <section className="mt-5 overflow-hidden rounded-[1.75rem] border border-line bg-gradient-to-br from-ink-2 via-ink to-ink" aria-live="polite">
      <div className="flex items-center gap-3 border-b border-line/70 bg-ink/60 px-4 py-3 sm:px-6">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-lime/30 bg-lime/10 text-2xl animate-float">
          🧑‍🏫
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-paper">
            <GraduationCap className="h-3.5 w-3.5 text-lime" /> Bhai ka class
          </p>
          <p className="truncate text-[11px] text-paper/45">Step by step, Hinglish mein. Koi jaldi nahi.</p>
        </div>
        <button
          type="button"
          onClick={() => setVoiceOn((value) => !value)}
          aria-pressed={voiceOn}
          aria-label={voiceOn ? "Mute voice" : "Unmute voice"}
          className={cn(
            "grid h-9 w-9 place-items-center rounded-full border transition",
            voiceOn ? "border-lime/40 bg-lime/10 text-lime" : "border-line text-paper/40",
          )}
        >
          {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      <div className="px-4 py-5 sm:px-6 sm:py-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider", toneChip[current.tone])}>
            {current.kicker}
          </span>
          <span className="font-mono text-[10px] text-paper/35">
            {step + 1} / {steps.length}
          </span>
        </div>

        <div
          key={step}
          className="pb-pop rounded-2xl border border-line bg-ink px-4 py-4 sm:px-5 sm:py-5"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)",
            backgroundSize: "18px 18px",
          }}
        >
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-paper/85">{current.body}</p>
        </div>

        <div className="mt-4 flex gap-1">
          {steps.map((item, index) => (
            <button
              key={`${index}-${item.kicker}`}
              type="button"
              onClick={() => go(index)}
              aria-label={`Go to ${item.kicker}`}
              className={cn(
                "h-1.5 flex-1 rounded-full transition",
                index <= step ? "bg-lime" : "bg-paper/12",
                index === step && "bg-lime shadow-[0_0_10px_rgba(190,255,80,0.6)]",
              )}
            />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => go(step - 1)} disabled={step === 0}>
            <ChevronLeft className="h-4 w-4" /> Peeche
          </Button>
          {last ? (
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onNew}>
                <RotateCcw className="h-3.5 w-3.5" /> Naya doubt
              </Button>
              <ButtonLink href="/app/practice" size="sm">
                Practice <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
          ) : (
            <Button type="button" size="sm" onClick={() => go(step + 1)}>
              Aage <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

export function DoubtSolver({ variant = "text" }: { variant?: "text" | "lens" }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [question, setQuestion] = useState("");
  const [subject, setSubject] = useState("Auto");
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<DoubtSolution | null>(null);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasCoachCards = useStore((state) => state.ownedUpgrades.includes("coach-cards"));

  const lens = variant === "lens";

  async function pickImage(file: File | undefined) {
    if (!file) return;
    setReading(true);
    setError(null);
    try {
      setImage(await prepareImage(file));
      setResult(null);
    } catch (pickError) {
      setError(pickError instanceof Error ? pickError.message : "Photo process nahi hui.");
    } finally {
      setReading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function submit() {
    if (busy) return;
    if (!question.trim() && !image) {
      setError(lens ? "Question ki clear photo lo, ya thoda text likho." : "Doubt likho, ya photo attach karo.");
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/ai/doubt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          subject: subject === "Auto" ? "General" : subject,
          image: image ?? undefined,
        }),
      });
      const payload = (await response.json()) as { solution?: DoubtSolution; error?: string };
      if (!response.ok || !payload.solution) throw new Error(payload.error ?? "Doubt solve nahi hua.");
      setResult(payload.solution);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Doubt solve nahi hua.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setQuestion("");
    setImage(null);
    setResult(null);
    setError(null);
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-label text-lime">{lens ? "Lens mode" : "Doubt Solver"}</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">
            {lens ? (
              <>
                Photo bhej. <span className="serif italic text-paper/50">Concept samajh.</span>
              </>
            ) : (
              <>
                Atka hai? <span className="serif italic text-paper/50">Poochh le.</span>
              </>
            )}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-paper/50">
            Sirf padhai ke doubts. Pehle concept, phir method, phir hints, aur end mein final answer.
            Hinglish mein, bina lecture diye.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-lime/25 bg-lime/10 px-3 py-1.5 text-[10px] font-semibold text-lime">
          <ShieldCheck className="h-3 w-3" /> Academic only
        </span>
      </div>

      <section className="ink-card mt-6 p-4 sm:p-6">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture={lens ? "environment" : undefined}
          className="hidden"
          onChange={(event) => pickImage(event.target.files?.[0])}
        />

        {lens ? (
          image ? (
            <div className="relative overflow-hidden rounded-3xl border border-line bg-ink">
              <div className="relative aspect-[4/3] w-full sm:aspect-[16/9]">
                <Image src={image} alt="Question preview" fill unoptimized className="object-contain" />
              </div>
              <div className="absolute right-3 top-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="rounded-full border border-paper/20 bg-ink/80 px-3 py-1.5 text-[10px] font-semibold text-paper backdrop-blur"
                >
                  Change photo
                </button>
                <button
                  type="button"
                  onClick={() => setImage(null)}
                  aria-label="Remove photo"
                  className="grid h-8 w-8 place-items-center rounded-full border border-paper/20 bg-ink/80 text-paper backdrop-blur"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={reading}
              className="group grid w-full place-items-center rounded-3xl border border-dashed border-paper/20 bg-ink px-6 py-12 text-center transition hover:border-lime/60 hover:bg-lime/5"
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-ink-2 text-lime">
                {reading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ScanLine className="h-6 w-6" />}
              </span>
              <span className="display mt-4 text-2xl">{reading ? "Photo padh rahe hain..." : "Camera ya gallery se photo lo"}</span>
              <span className="mt-2 max-w-sm text-xs leading-relaxed text-paper/40">
                Question, diagram ya formula sheet. Clear photo mein text seedha dikhna chahiye.
              </span>
              <span className="mt-4 inline-flex h-9 items-center gap-2 rounded-full bg-lime px-4 text-xs font-semibold text-ink">
                <Camera className="h-3.5 w-3.5" /> Scan question
              </span>
            </button>
          )
        ) : null}

        <label className={cn("mt-4 block", lens && !image && "mt-6")}>
          <span className="text-xs text-paper/45">
            {lens ? "Photo ke saath extra note (optional)" : "Apna doubt"}
          </span>
          <textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value.slice(0, 2000))}
            rows={lens ? 3 : 6}
            placeholder={
              lens
                ? "Example: Is question mein normal reaction kahan lagega?"
                : "Example: Projectile motion mein range maximum kab hoti hai? Formula se samjha."
            }
            className="mt-1.5 w-full resize-none rounded-2xl border border-line bg-ink px-4 py-3 text-sm leading-relaxed text-paper outline-none transition placeholder:text-paper/20 focus:border-lime"
          />
        </label>

        {hasCoachCards ? (
          <div className="mt-3 rounded-2xl border border-lime/25 bg-lime/[0.05] p-3">
            <p className="mono-label text-lime">Coach cards</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {coachPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setQuestion(prompt)}
                  className="rounded-full border border-line bg-ink px-3 py-1.5 text-left text-[10px] text-paper/55 transition hover:border-lime/50 hover:text-lime"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {subjects.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSubject(item)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11px] transition",
                subject === item
                  ? "border-lime bg-lime text-ink font-semibold"
                  : "border-line text-paper/45 hover:border-lime/40 hover:text-paper",
              )}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <div className="flex items-center gap-2">
            {!lens ? (
              <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={reading || busy}>
                {reading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                {image ? "Photo attached" : "Attach photo"}
              </Button>
            ) : null}
            {image && !lens ? <span className="text-[10px] text-lime">Photo ready</span> : null}
          </div>
          <Button type="button" onClick={submit} disabled={busy} size="md">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {busy ? "Bhai soch raha hai..." : "Solve my doubt"}
          </Button>
        </div>
      </section>

      {error ? (
        <p className="mt-4 flex items-start gap-2 rounded-2xl border border-paper/20 bg-paper/5 px-4 py-3 text-xs leading-relaxed text-paper/65">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime" />
          {error}
        </p>
      ) : null}

      {result ? (
        result.academic ? (
          <TeacherBoard solution={result} onNew={reset} />
        ) : (
          <section className="ink-card mt-5 p-6" aria-live="polite">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-paper/5 text-paper/50">
                <BookOpen className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Yeh doubt padhai ka nahi hai.</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-paper/50">
                  {result.refusal || "Bhai sirf academic doubts solve karta hai. Chalo, padhai par wapas."}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={reset}>
                <RotateCcw className="h-3.5 w-3.5" /> Ask a study doubt
              </Button>
              <ButtonLink href="/app" size="sm">
                Back to desk <ArrowRight className="h-3.5 w-3.5" />
              </ButtonLink>
            </div>
          </section>
        )
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] leading-relaxed text-paper/25">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3 w-3 text-lime/60" /> No relationship, gossip, medical or illegal doubts.
        </span>
        <span>AI can be wrong. Verify with your notes or teacher.</span>
        {lens ? (
          <Link href="/app/doubt" className="text-paper/40 underline-offset-4 hover:text-lime hover:underline">
            Prefer typing?
          </Link>
        ) : (
          <Link href="/app/lens" className="text-paper/40 underline-offset-4 hover:text-lime hover:underline">
            Open Lens mode
          </Link>
        )}
      </div>
    </div>
  );
}
