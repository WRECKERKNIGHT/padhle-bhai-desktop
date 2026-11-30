"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Copy,
  ImagePlus,
  Lightbulb,
  Loader2,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { prepareImage } from "@/lib/image";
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

export function DoubtSolver({ variant = "text" }: { variant?: "text" | "lens" }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [question, setQuestion] = useState("");
  const [subject, setSubject] = useState("Auto");
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<DoubtSolution | null>(null);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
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

  async function copyAnswer() {
    if (!result?.answer) return;
    try {
      await navigator.clipboard.writeText(result.answer);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Copy nahi hua. Answer select karke copy karo.");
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
          <div className="mt-5 space-y-3" aria-live="polite">
            <section className="ink-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="mono-label text-lime">Step 1 / Concept</p>
                <span className="rounded-full border border-line px-2.5 py-1 text-[10px] text-paper/40">{result.subject}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-paper/80">{result.concept}</p>
            </section>

            <section className="ink-card p-5 sm:p-6">
              <p className="mono-label text-lime">Step 2 / Kaise solve karein</p>
              <ol className="mt-3 space-y-2.5">
                {result.method.map((step, index) => (
                  <li key={`${index}-${step}`} className="flex gap-3 text-sm leading-relaxed text-paper/75">
                    <span className="mono-label mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-lime/30 text-[9px] text-lime">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </section>

            <section className="rounded-3xl border border-lime/25 bg-lime/[0.04] p-5 sm:p-6">
              <p className="mono-label flex items-center gap-1.5 text-lime">
                <Lightbulb className="h-3.5 w-3.5" /> Step 3 / Hints
              </p>
              <div className="mt-3 space-y-2">
                {result.hints.map((hint, index) => (
                  <p key={`${index}-${hint}`} className="rounded-2xl border border-line bg-ink px-4 py-2.5 text-xs leading-relaxed text-paper/65">
                    <span className="font-semibold text-lime">Hint {index + 1}: </span>
                    {hint}
                  </p>
                ))}
              </div>
            </section>

            <section className="ink-card overflow-hidden">
              <div className="border-b border-line bg-lime/[0.06] px-5 py-3 sm:px-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="mono-label flex items-center gap-1.5 text-lime">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Step 4 / Final answer
                  </p>
                  <button
                    type="button"
                    onClick={copyAnswer}
                    className="inline-flex items-center gap-1.5 text-[10px] text-paper/40 transition hover:text-lime"
                  >
                    <Copy className="h-3 w-3" /> {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>
              <p className="whitespace-pre-wrap px-5 py-5 text-base font-medium leading-relaxed text-paper sm:px-6">{result.answer}</p>
            </section>

            <div className="grid gap-3 sm:grid-cols-2">
              <section className="ink-card p-5">
                <p className="mono-label text-paper/35">Common mistake</p>
                <p className="mt-2 text-xs leading-relaxed text-paper/60">{result.commonMistake}</p>
              </section>
              <section className="ink-card p-5">
                <p className="mono-label text-paper/35">Try this next</p>
                <p className="mt-2 text-xs leading-relaxed text-paper/60">{result.practice}</p>
              </section>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="md" onClick={reset}>
                <RotateCcw className="h-4 w-4" /> New doubt
              </Button>
              <ButtonLink href="/app/practice" size="md">
                Practice this topic <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </div>
          </div>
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
