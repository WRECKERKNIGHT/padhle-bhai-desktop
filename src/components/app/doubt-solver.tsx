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
import { Pet } from "@/components/pet/pet";
import { prepareImage } from "@/lib/image";
import { speakPet, stopPetVoice } from "@/lib/pet-voice";
import { useStore } from "@/lib/store";
import { MathText } from "@/components/ui/math-text";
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
  concept: "border-sky/40 bg-sky/10 text-sky",
  method: "border-lime/40 bg-lime/10 text-lime",
  hint: "border-butter/40 bg-butter/10 text-butter",
  answer: "border-lime/50 bg-lime/15 text-lime",
  mistake: "border-tangerine/40 bg-tangerine/10 text-tangerine",
  practice: "border-mint/40 bg-mint/10 text-mint",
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
    <section className="mt-5 overflow-hidden rounded-[1.75rem] border border-line bg-ink-2" aria-live="polite">
      <div className="flex items-center gap-3 border-b border-line/70 bg-ink/60 px-4 py-3 sm:px-6">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-lime/30 bg-lime/10 text-2xl animate-float">
          <GraduationCap className="h-5 w-5 text-lime" />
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
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-paper/85"><MathText>{current.body}</MathText></p>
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

function cameraErrorText(error: unknown) {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError") {
      return "Camera permission band hai. Browser settings mein camera allow karo, ya gallery se photo bhejo.";
    }
    if (error.name === "NotFoundError") return "Koi camera nahi mila. Gallery se photo bhejo.";
    if (error.name === "NotReadableError") return "Camera kisi aur app mein busy hai. Use band karke dobara try karo.";
  }
  return error instanceof Error ? error.message : "Camera start nahi hua.";
}

export function DoubtSolver({ variant = "text" }: { variant?: "text" | "lens" }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [question, setQuestion] = useState("");
  const [subject, setSubject] = useState("Auto");
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<DoubtSolution | null>(null);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [cameraId, setCameraId] = useState("");
  const hasCoachCards = useStore((state) => state.ownedUpgrades.includes("coach-cards"));
  const profile = useStore((state) => state.profile);

  const lens = variant === "lens";

  useEffect(() => {
    if (!cameraOn) return;
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    video.srcObject = stream;
    void video.play().catch(() => undefined);
  }, [cameraOn]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  async function startCamera(deviceId?: string) {
    if (cameraStarting) return;
    setCameraStarting(true);
    setError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Live camera is browser mein nahi chalta. Gallery se photo bhejo.");
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: deviceId
          ? { deviceId: { exact: deviceId } }
          : { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      streamRef.current = stream;
      setCameraOn(true);
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        void video.play().catch(() => undefined);
      }
      const devices = (await navigator.mediaDevices.enumerateDevices()).filter(
        (device) => device.kind === "videoinput",
      );
      setCameras(devices.map((device, index) => ({ id: device.deviceId, label: device.label || `Camera ${index + 1}` })));
      const active = stream.getVideoTracks()[0]?.getSettings().deviceId;
      if (active) setCameraId(active);
    } catch (cameraError) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setCameraOn(false);
      setError(cameraErrorText(cameraError));
    } finally {
      setCameraStarting(false);
    }
  }

  async function capturePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setError("Camera abhi ready nahi hai. Ek second ruk kar dobara capture karo.");
      return;
    }
    setReading(true);
    setError(null);
    try {
      const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Photo process nahi hui. Dobara try karo.");
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (next) => (next ? resolve(next) : reject(new Error("Photo capture nahi hui."))),
          "image/jpeg",
          0.9,
        );
      });
      const file = new File([blob], `lens-${Date.now()}.jpg`, { type: "image/jpeg" });
      setImage(await prepareImage(file));
      setResult(null);
      stopCamera();
    } catch (captureError) {
      setError(captureError instanceof Error ? captureError.message : "Photo capture nahi hui.");
    } finally {
      setReading(false);
    }
  }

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
    <div className="relative mx-auto max-w-4xl">
      <div className="pointer-events-none absolute -right-12 -top-10 h-44 w-44 rounded-full bg-lime/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -left-16 top-52 h-36 w-36 rounded-full bg-sky/10 blur-3xl" aria-hidden />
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
        <div className="flex items-center gap-2">
          <span className="grid h-14 w-14 place-items-center rounded-2xl border border-lime/25 bg-lime/10">
            <Pet
              mood={lens ? "focus" : "idle"}
              color={profile?.petColor ?? "lime"}
              kind={profile?.petKind ?? "blob"}
              name={profile?.petName ?? "Bhai"}
              size={54}
              float={false}
            />
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-lime/25 bg-lime/10 px-3 py-1.5 text-[10px] font-semibold text-lime">
            <ShieldCheck className="h-3 w-3" /> Academic only
          </span>
        </div>
      </div>

      <section className="ink-card mt-6 p-4 sm:p-6">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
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
          ) : cameraOn ? (
            <div className="relative overflow-hidden rounded-3xl border border-line bg-black">
              <video
                ref={videoRef}
                playsInline
                muted
                className="aspect-[4/3] w-full object-cover sm:aspect-[16/9]"
              />
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute inset-5 rounded-2xl border border-lime/50 sm:inset-8" />
                <div className="absolute left-5 top-5 h-6 w-6 rounded-tl-lg border-l-2 border-t-2 border-lime sm:left-8 sm:top-8" />
                <div className="absolute right-5 top-5 h-6 w-6 rounded-tr-lg border-r-2 border-t-2 border-lime sm:right-8 sm:top-8" />
                <div className="absolute bottom-5 left-5 h-6 w-6 rounded-bl-lg border-b-2 border-l-2 border-lime sm:bottom-8 sm:left-8" />
                <div className="absolute bottom-5 right-5 h-6 w-6 rounded-br-lg border-b-2 border-r-2 border-lime sm:bottom-8 sm:right-8" />
              </div>
              {cameras.length > 1 ? (
                <label className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-paper/20 bg-ink/80 px-3 py-1.5 text-[10px] text-paper backdrop-blur">
                  <span className="sr-only">Choose camera</span>
                  <select
                    value={cameraId}
                    onChange={(event) => {
                      const next = event.target.value;
                      setCameraId(next);
                      void startCamera(next);
                    }}
                    className="max-w-[9rem] bg-transparent text-[10px] text-paper outline-none"
                  >
                    {cameras.map((camera) => (
                      <option key={camera.id} value={camera.id} className="bg-ink text-paper">
                        {camera.label}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-ink/85 p-3 sm:p-4">
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex h-10 items-center rounded-full border border-paper/25 bg-ink/70 px-4 text-xs font-semibold text-paper backdrop-blur"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void capturePhoto()}
                  disabled={reading}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-lime px-5 text-sm font-bold text-ink shadow-lg disabled:opacity-60"
                >
                  {reading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                  {reading ? "Processing..." : "Capture"}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid w-full place-items-center rounded-3xl border border-dashed border-paper/20 bg-ink px-6 py-10 text-center sm:py-12">
              <span className="grid h-14 w-14 place-items-center rounded-2xl border border-line bg-ink-2 text-lime">
                {reading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ScanLine className="h-6 w-6" />}
              </span>
              <span className="display mt-4 text-2xl">{reading ? "Photo padh rahe hain..." : "Camera kholo ya gallery se photo lo"}</span>
              <span className="mt-2 max-w-sm text-xs leading-relaxed text-paper/40">
                Question, diagram ya formula sheet. Frame ke andar text seedha rakho.
              </span>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  disabled={cameraStarting || reading}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-lime px-4 text-xs font-semibold text-ink disabled:opacity-60"
                >
                  {cameraStarting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                  {cameraStarting ? "Camera khul raha hai..." : "Open live camera"}
                </button>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={reading}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-xs font-semibold text-paper/70 transition hover:border-lime/60 hover:text-lime"
                >
                  <ImagePlus className="h-3.5 w-3.5" /> Gallery
                </button>
              </div>
              <span className="mt-3 text-[10px] text-paper/25">
                Camera sirf tab start hota hai jab tum press karo. Stream device se bahar nahi jaata.
              </span>
            </div>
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
