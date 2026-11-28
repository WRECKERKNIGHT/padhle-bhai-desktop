"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Spark } from "@/components/brand/stickers";
import { Pet, petAccessories, petKinds, petPalettes } from "@/components/pet/pet";
import { PlannerStepFields, defaultPlannerDraft, type PlannerDraft } from "@/components/planner/planner-fields";
import { Button } from "@/components/ui/button";
import { exams } from "@/lib/content";
import { generatePlan, preserveCompletedBlocks } from "@/lib/planner";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";
import type { CbseStream, PetAccessory, PetColor, PetKind, Planner, PlannerSetup, Profile } from "@/lib/types";

const classes = ["Class 8", "Class 9", "Class 10", "Class 11", "Class 12", "Dropper"];
const years = ["2027", "2028", "2029", "Later"];
const levels = ["Just starting", "Some chapters done", "Revision mode", "Mock-test mode"];
const percentiles = [
  { id: "top-1", label: "Top 1%", line: "I want the top rank. No excuses." },
  { id: "top-5", label: "Top 5%", line: "A strong score in a good college." },
  { id: "top-10", label: "Top 10%", line: "Beat the cutoff comfortably." },
  { id: "top-20", label: "Top 20%", line: "A safe, solid score first." },
  { id: "improve", label: "Just improve", line: "Beat my last score, then aim higher." },
];
const colors: PetColor[] = ["lime", "tangerine", "butter"];
const streams: { id: CbseStream; label: string; subjects: string }[] = [
  { id: "PCM", label: "PCM", subjects: "Physics · Chemistry · Mathematics" },
  { id: "PCB", label: "PCB", subjects: "Physics · Chemistry · Biology" },
  { id: "PCMB", label: "PCMB", subjects: "All four science subjects" },
];
const totalSteps = 10;

export default function OnboardingPage() {
  const mounted = useMounted();

  if (!mounted) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-paper/15 border-t-lime" />
      </div>
    );
  }

  return <OnboardingForm />;
}

function OnboardingForm() {
  const router = useRouter();
  const profile = useStore((state) => state.profile);
  const planner = useStore((state) => state.planner);
  const syllabus = useStore((state) => state.syllabus);
  const tourSeenAt = useStore((state) => state.tourSeenAt);
  const draftPet = useStore((state) => state.draftPet);
  const completeOnboarding = useStore((state) => state.completeOnboarding);
  const setPlanner = useStore((state) => state.setPlanner);

  const [step, setStep] = useState(() => {
    const params = typeof window === "undefined" ? null : new URLSearchParams(window.location.search);
    if (profile?.exam === "cbse-12" && !profile.cbseStream) return 2;
    const wantsPlanner = params?.get("phase") === "planner" || (Boolean(profile) && !planner);
    return wantsPlanner && profile ? 6 : 0;
  });
  const [name, setName] = useState(profile?.name ?? "");
  const [klass, setKlass] = useState(profile?.klass ?? "Class 12");
  const [exam, setExam] = useState(profile?.exam ?? "jee-main");
  const [cbseStream, setCbseStream] = useState<CbseStream | null>(profile?.cbseStream ?? null);
  const [attemptYear, setAttemptYear] = useState(profile?.attemptYear ?? "2027");
  const [targetPercentile, setTargetPercentile] = useState(profile?.targetPercentile ?? "top-10");
  const [level, setLevel] = useState(profile?.level ?? "Just starting");
  const [petName, setPetName] = useState(draftPet?.name ?? profile?.petName ?? "Bhai");
  const [petColor, setPetColor] = useState<PetColor>(draftPet?.color ?? profile?.petColor ?? "lime");
  const [petKind, setPetKind] = useState<PetKind>(draftPet?.kind ?? profile?.petKind ?? "blob");
  const [petAccessory, setPetAccessory] = useState<PetAccessory>(
    draftPet?.accessory ?? profile?.petAccessory ?? "auto",
  );
  const [plannerDraft, setPlannerDraft] = useState<PlannerDraft>(() =>
    planner
      ? {
          minutesPerDay: planner.minutesPerDay,
          daysPerWeek: planner.daysPerWeek,
          weakSubjects: planner.weakSubjects,
          strongSubjects: planner.strongSubjects,
          studyWindow: planner.studyWindow,
          lectureHeavy: planner.lectureHeavy,
          mockDay: planner.mockDay,
          level: planner.level ?? profile?.level ?? "Just starting",
          instruction: "",
        }
      : { ...defaultPlannerDraft, level: profile?.level ?? "Just starting" },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function patchPlanner(next: Partial<PlannerDraft>) {
    setPlannerDraft((current) => ({ ...current, ...next }));
  }

  const previewProfile = useMemo<Profile | null>(() => {
    if (!name.trim()) return null;
    return {
      name: name.trim(),
      klass,
      exam,
      cbseStream: exam === "cbse-12" ? cbseStream ?? undefined : undefined,
      attemptYear,
      targetPercentile,
      level,
      petName: petName.trim() || "Bhai",
      petColor,
      petKind,
      petAccessory,
    };
  }, [name, klass, exam, cbseStream, attemptYear, targetPercentile, level, petName, petColor, petKind, petAccessory]);

  const subjects = useMemo(() => {
    const examSubjects = exams.find((item) => item.slug === exam)?.subjects ?? ["Physics", "Chemistry", "Mathematics"];
    if (exam !== "cbse-12" || !cbseStream) return examSubjects;
    const core = ["Physics", "Chemistry"];
    if (cbseStream === "PCM") return [...core, "Mathematics"];
    if (cbseStream === "PCB") return [...core, "Biology"];
    return [...core, "Mathematics", "Biology"];
  }, [exam, cbseStream]);

  const preview = useMemo<Planner | null>(() => {
    if (!previewProfile) return null;
    const setup: PlannerSetup = {
      minutesPerDay: plannerDraft.minutesPerDay,
      daysPerWeek: plannerDraft.daysPerWeek,
      weakSubjects: plannerDraft.weakSubjects,
      strongSubjects: plannerDraft.strongSubjects,
      studyWindow: plannerDraft.studyWindow,
      lectureHeavy: plannerDraft.lectureHeavy,
      mockDay: plannerDraft.mockDay,
      level: plannerDraft.level ?? level,
    };
    return generatePlan({ ...previewProfile, level: setup.level ?? previewProfile.level }, setup, {
      syllabus,
      instruction: plannerDraft.instruction,
    });
  }, [previewProfile, plannerDraft, level, syllabus]);

  const canContinue =
    step === 0
      ? name.trim().length > 0 && klass.length > 0
      : step === 1
        ? exam.length > 0
        : step === 2
          ? exam !== "cbse-12" || Boolean(cbseStream)
          : step === 3
            ? targetPercentile.length > 0
            : step === 4
              ? attemptYear.length > 0 && level.length > 0
              : step === 5
                ? petName.trim().length > 0
                : true;

  function nextStep() {
    if (step === 1 && exam !== "cbse-12") {
      setStep(3);
      return;
    }
    setStep((current) => Math.min(totalSteps - 1, current + 1));
  }

  async function finish() {
    if (!previewProfile || !preview) return;
    setBusy(true);
    setError(null);
    const finalProfile = { ...previewProfile, level: plannerDraft.level ?? previewProfile.level };
    let plan = preview;
    if (plannerDraft.instruction.trim()) {
      try {
        const response = await fetch("/api/ai/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planner: preview,
            instruction: plannerDraft.instruction,
            profile: finalProfile,
            syllabus,
          }),
        });
        const payload = (await response.json()) as { planner?: Planner; error?: string };
        if (payload.planner) plan = payload.planner;
        else if (payload.error) setError(payload.error);
      } catch {
        setError("AI tweak failed. Saved the base plan instead.");
      }
    }
    completeOnboarding(finalProfile);
    setPlanner(preserveCompletedBlocks(plan, planner && planner.exam === finalProfile.exam ? planner : null));
    setBusy(false);
    router.push(tourSeenAt ? "/app" : "/welcome");
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="container-bhai flex h-16 items-center justify-between">
        <Link href="/" aria-label="PADHLE MITTAR home">
          <Logo />
        </Link>
        {profile ? (
          <Link href="/app" className="text-xs text-paper/40 transition hover:text-paper">
            Back to desk
          </Link>
        ) : (
          <span className="text-xs text-paper/25">Account optional · guest mode works</span>
        )}
      </header>

      <main id="main" className="container-bhai flex flex-1 items-start justify-center pb-16 pt-4 sm:pt-8">
        <div className="relative w-full max-w-2xl">
          <Spark className="absolute -right-4 -top-10 hidden h-8 w-8 text-lime sm:block" />

          <div className="mb-7 flex items-center gap-1.5">
            {Array.from({ length: totalSteps }).map((_, item) => (
              <span
                key={item}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors duration-300",
                  item <= step ? "bg-lime" : "bg-paper/10",
                )}
              />
            ))}
          </div>

          <div className="ink-card p-5 sm:p-8">
            {step === 0 && (
              <div>
                <p className="mono-label text-lime">Step 1 of {totalSteps}</p>
                <h1 className="display mt-3 text-3xl sm:text-4xl">Sabse pehle — naam?</h1>
                <p className="mt-2 text-sm text-paper/45">We'll use it to be annoying, affectionately.</p>

                <label className="mt-7 block">
                  <span className="mono-label text-paper/40">Your name</span>
                  <input
                    autoFocus
                    value={name}
                    onChange={(event) => setName(event.target.value.slice(0, 30))}
                    placeholder="e.g. Aarav"
                    className="mt-2 h-12 w-full rounded-2xl border border-line bg-ink px-4 text-sm text-paper outline-none transition focus:border-lime"
                  />
                </label>

                <div className="mt-6">
                  <span className="mono-label text-paper/40">You're in</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {classes.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setKlass(item)}
                        className={cn(
                          "rounded-full border px-4 py-2 text-xs font-medium transition",
                          klass === item
                            ? "border-lime bg-lime text-ink"
                            : "border-line text-paper/60 hover:border-paper/40",
                        )}
                        aria-pressed={klass === item}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <p className="mono-label text-lime">Step 2 of {totalSteps}</p>
                <h1 className="display mt-3 text-3xl sm:text-4xl">Target kaunsa hai?</h1>
                <p className="mt-2 text-sm text-paper/45">Pick one. The desk can change later.</p>

                <div className="mt-6 grid gap-2 sm:grid-cols-2">
                  {exams.map((item) => (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => {
                        if (item.slug !== exam) patchPlanner({ weakSubjects: [], strongSubjects: [] });
                        setExam(item.slug);
                      }}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition",
                        exam === item.slug
                          ? "border-lime bg-lime/10"
                          : "border-line hover:border-paper/35 hover:bg-paper/[0.03]",
                      )}
                      aria-pressed={exam === item.slug}
                    >
                      <span>
                        <span className="block text-sm font-medium">{item.name}</span>
                        <span className="block text-[11px] text-paper/35">{item.subjects.slice(0, 3).join(" | ")}</span>
                      </span>
                      <span
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                          exam === item.slug ? "border-lime bg-lime text-ink" : "border-line text-transparent",
                        )}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <p className="mono-label text-lime">Step 3 of {totalSteps}</p>
                <h1 className="display mt-3 text-3xl sm:text-4xl">Class 12 mein kaunsa combo?</h1>
                <p className="mt-2 text-sm text-paper/45">
                  Default nahi. PCM, PCB ya PCMB — aap decide karein. Ye planner aur practice dono badalta hai.
                </p>
                <div className="mt-6 grid gap-2">
                  {streams.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCbseStream(item.id)}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition",
                        cbseStream === item.id
                          ? "border-lime bg-lime/10"
                          : "border-line hover:border-paper/35 hover:bg-paper/[0.03]",
                      )}
                      aria-pressed={cbseStream === item.id}
                    >
                      <span>
                        <span className="block text-sm font-medium">{item.label}</span>
                        <span className="block text-[11px] text-paper/35">{item.subjects}</span>
                      </span>
                      <span
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                          cbseStream === item.id ? "border-lime bg-lime text-ink" : "border-line text-transparent",
                        )}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <p className="mono-label text-lime">Step 4 of {totalSteps}</p>
                <h1 className="display mt-3 text-3xl sm:text-4xl">
                  {exams.find((item) => item.slug === exam)?.short ?? "Exam"} mein kya target hai?
                </h1>
                <p className="mt-2 text-sm text-paper/45">
                  This sets your practice difficulty, mock targets and the planner&apos;s daily load.
                </p>

                <div className="mt-6 grid gap-2">
                  {percentiles.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTargetPercentile(item.id)}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition",
                        targetPercentile === item.id
                          ? "border-lime bg-lime/10"
                          : "border-line hover:border-paper/35 hover:bg-paper/[0.03]",
                      )}
                      aria-pressed={targetPercentile === item.id}
                    >
                      <span>
                        <span className="block text-sm font-medium">{item.label}</span>
                        <span className="block text-[11px] text-paper/35">{item.line}</span>
                      </span>
                      <span
                        className={cn(
                          "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                          targetPercentile === item.id
                            ? "border-lime bg-lime text-ink"
                            : "border-line text-transparent",
                        )}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <p className="mono-label text-lime">Step 5 of {totalSteps}</p>
                <h1 className="display mt-3 text-3xl sm:text-4xl">Kitna time bacha hai?</h1>
                <p className="mt-2 text-sm text-paper/45">Honest answer. The plan adjusts.</p>

                <div className="mt-7">
                  <span className="mono-label text-paper/40">Attempt year</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {years.map((year) => (
                      <button
                        key={year}
                        type="button"
                        onClick={() => setAttemptYear(year)}
                        className={cn(
                          "rounded-full border px-5 py-2 text-sm font-medium transition",
                          attemptYear === year
                            ? "border-lime bg-lime text-ink"
                            : "border-line text-paper/60 hover:border-paper/40",
                        )}
                        aria-pressed={attemptYear === year}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-7">
                  <span className="mono-label text-paper/40">Where are you right now?</span>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {levels.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setLevel(item);
                          patchPlanner({ level: item });
                        }}
                        className={cn(
                          "rounded-2xl border px-4 py-3 text-left text-sm transition",
                          level === item
                            ? "border-lime bg-lime/10"
                            : "border-line text-paper/60 hover:border-paper/35",
                        )}
                        aria-pressed={level === item}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="grid items-center gap-7 sm:grid-cols-[1fr_0.9fr]">
                <div>
                  <p className="mono-label text-lime">Step 6 of {totalSteps}</p>
                  <h1 className="display mt-3 text-3xl sm:text-4xl">Ek pet adopt kar.</h1>
                  <p className="mt-2 text-sm text-paper/45">
                    It will track your streak and judge you silently. Name it well.
                  </p>

                  <label className="mt-6 block">
                    <span className="mono-label text-paper/40">Pet name</span>
                    <input
                      value={petName}
                      onChange={(event) => setPetName(event.target.value.slice(0, 18))}
                      placeholder="Bhai"
                      className="mt-2 h-11 w-full rounded-2xl border border-line bg-ink px-4 text-sm text-paper outline-none transition focus:border-lime"
                    />
                  </label>

                  <div className="mt-5">
                    <span className="mono-label text-paper/40">Colour</span>
                    <div className="mt-2 flex gap-2">
                      {colors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setPetColor(color)}
                          className={cn(
                            "flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] transition",
                            petColor === color ? "border-lime text-paper" : "border-line text-paper/50",
                          )}
                          aria-pressed={petColor === color}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-ink/20"
                            style={{ background: petPalettes[color].body }}
                          />
                          {petPalettes[color].label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5">
                    <span className="mono-label text-paper/40">Species</span>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {petKinds.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPetKind(item.id)}
                          className={cn(
                            "rounded-xl border px-2 py-1.5 text-[10px] transition",
                            petKind === item.id
                              ? "border-lime bg-lime/10 text-paper"
                              : "border-line text-paper/45",
                          )}
                          aria-pressed={petKind === item.id}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <span className="mono-label text-paper/40">Accessory</span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {petAccessories.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPetAccessory(item.id)}
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-[10px] transition",
                            petAccessory === item.id
                              ? "border-lime bg-lime text-ink"
                              : "border-line text-paper/45",
                          )}
                          aria-pressed={petAccessory === item.id}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 rounded-2xl border border-line bg-ink px-4 py-3 text-xs text-paper/45">
                    <span className="text-paper/70">{name.trim() || "Bhai"}</span> | {klass} |{" "}
                    {exams.find((item) => item.slug === exam)?.name ?? "JEE Main"} |{" "}
                    {percentiles.find((item) => item.id === targetPercentile)?.label ?? "Top 10%"} |{" "}
                    {attemptYear}
                  </div>
                </div>

                <div className="flex items-end justify-center rounded-2xl border border-line bg-ink px-3 pb-1 pt-6">
                  <Pet
                    mood="happy"
                    color={petColor}
                    kind={petKind}
                    accessory={petAccessory}
                    name={petName || "Bhai"}
                    size={190}
                  />
                </div>
              </div>
            )}

            {step === 6 && (
              <div>
                <p className="mono-label text-lime">Step 7 of {totalSteps}</p>
                <h1 className="display mt-3 text-3xl sm:text-4xl">Roz kitna time?</h1>
                <p className="mt-2 text-sm text-paper/45">
                  Perfect timetable nahi. Honest capacity. The planner fits the rest around it.
                </p>
                <div className="mt-6">
                  <PlannerStepFields
                    step={0}
                    draft={plannerDraft}
                    onChange={patchPlanner}
                    subjects={subjects}
                    preview={preview}
                  />
                </div>
              </div>
            )}

            {step === 7 && (
              <div>
                <p className="mono-label text-lime">Step 8 of {totalSteps}</p>
                <h1 className="display mt-3 text-3xl sm:text-4xl">Kahan se shuru karein?</h1>
                <p className="mt-2 text-sm text-paper/45">
                  Weak subjects get more minutes. Strong ones still show up, just less.
                </p>
                <div className="mt-6">
                  <PlannerStepFields
                    step={1}
                    draft={plannerDraft}
                    onChange={patchPlanner}
                    subjects={subjects}
                    preview={preview}
                  />
                </div>
              </div>
            )}

            {step === 8 && (
              <div>
                <p className="mono-label text-lime">Step 9 of {totalSteps}</p>
                <h1 className="display mt-3 text-3xl sm:text-4xl">Din kaisa chalega?</h1>
                <p className="mt-2 text-sm text-paper/45">
                  Study window, lecture load and mock day. Keep it realistic.
                </p>
                <div className="mt-6">
                  <PlannerStepFields
                    step={2}
                    draft={plannerDraft}
                    onChange={patchPlanner}
                    subjects={subjects}
                    preview={preview}
                  />
                </div>
              </div>
            )}

            {step === 9 && (
              <div>
                <p className="mono-label text-lime">Step 10 of {totalSteps}</p>
                <h1 className="display mt-3 text-3xl sm:text-4xl">Plan preview. Final call.</h1>
                <p className="mt-2 text-sm text-paper/45">
                  Seven days, ready. You can edit every block later from the planner.
                </p>
                <div className="mt-6">
                  <PlannerStepFields
                    step={3}
                    draft={plannerDraft}
                    onChange={patchPlanner}
                    subjects={subjects}
                    preview={preview}
                    error={error}
                  />
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-5">
              <button
                type="button"
                onClick={() => setStep((current) => Math.max(0, current - 1))}
                disabled={step === 0 || busy}
                className="inline-flex items-center gap-1.5 text-xs text-paper/40 transition hover:text-paper disabled:opacity-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>

              {step < totalSteps - 1 ? (
                <Button onClick={nextStep} disabled={!canContinue} size="md">
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={finish} disabled={!canContinue || busy} size="md">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {busy ? "Building..." : "Build my plan"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          <p className="mt-5 text-center text-[11px] text-paper/25">
            No phone number. No password. Guest progress stays in this browser until you sign in.
          </p>
        </div>
      </main>
    </div>
  );
}
