"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import {
  PlannerInstructionFields,
  PlannerLevelFields,
  PlannerPreviewCard,
  PlannerRhythmFields,
  PlannerRoadmapCard,
  PlannerSubjectFields,
  PlannerTimeFields,
  type PlannerDraft,
  defaultPlannerDraft,
} from "@/components/planner/planner-fields";
import { examBySlug } from "@/lib/content";
import { generatePlan, preserveCompletedBlocks } from "@/lib/planner";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/use-mounted";
import type { Planner, PlannerSetup } from "@/lib/types";

export default function PlannerSetupPage() {
  const mounted = useMounted();
  const router = useRouter();
  const profile = useStore((state) => state.profile);
  const setPlanner = useStore((state) => state.setPlanner);
  const updateProfile = useStore((state) => state.updateProfile);
  const syllabus = useStore((state) => state.syllabus);
  const existing = useStore((state) => state.planner);

  const [draft, setDraft] = useState<PlannerDraft>(() => {
    if (!existing) return defaultPlannerDraft;
    return {
      minutesPerDay: existing.minutesPerDay,
      daysPerWeek: existing.daysPerWeek,
      weakSubjects: existing.weakSubjects,
      strongSubjects: existing.strongSubjects,
      studyWindow: existing.studyWindow,
      lectureHeavy: existing.lectureHeavy,
      mockDay: existing.mockDay,
      level: existing.level ?? profile?.level ?? "Just starting",
      instruction: "",
    };
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function patch(next: Partial<PlannerDraft>) {
    setDraft((current) => ({ ...current, ...next }));
  }

  const subjects = examBySlug(profile?.exam ?? "jee-main")?.subjects ?? ["Physics", "Chemistry", "Mathematics"];
  const targetLabels: Record<string, string> = {
    "top-1": "Top 1%",
    "top-5": "Top 5%",
    "top-10": "Top 10%",
    "top-20": "Top 20%",
    improve: "Beat last score",
  };
  const targetLabel = profile?.targetPercentile ? targetLabels[profile.targetPercentile] : null;
  const preview = useMemo(() => {
    if (!profile) return null;
    const setup: PlannerSetup = {
      minutesPerDay: draft.minutesPerDay,
      daysPerWeek: draft.daysPerWeek,
      weakSubjects: draft.weakSubjects,
      strongSubjects: draft.strongSubjects,
      studyWindow: draft.studyWindow,
      lectureHeavy: draft.lectureHeavy,
      mockDay: draft.mockDay,
      level: draft.level ?? profile.level ?? "Just starting",
    };
    return generatePlan({ ...profile, level: setup.level ?? profile.level }, setup, {
      syllabus,
      instruction: draft.instruction,
    });
  }, [profile, draft, syllabus]);

  async function save() {
    if (!profile || !preview) return;
    setBusy(true);
    setError(null);
    const activeProfile = { ...profile, level: draft.level ?? profile.level ?? "Just starting" };
    let planner: Planner = preserveCompletedBlocks(
      preview,
      existing && existing.exam === profile.exam ? existing : null,
    );
    if (draft.instruction.trim()) {
      try {
        const response = await fetch("/api/ai/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planner: preview,
            instruction: draft.instruction,
            profile: activeProfile,
            syllabus,
          }),
        });
        const payload = (await response.json()) as { planner?: Planner; error?: string };
        if (payload.planner) {
          planner = preserveCompletedBlocks(
            payload.planner,
            existing && existing.exam === profile.exam ? existing : null,
          );
        } else if (payload.error) setError(payload.error);
      } catch {
        setError("AI tweak failed. Saved the base plan instead.");
      }
    }
    updateProfile({ level: activeProfile.level });
    setPlanner(planner);
    setBusy(false);
    router.push("/app/planner");
  }

  if (!mounted) return <PageLoader label="Planner setup load ho raha hai" />;

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <p className="mono-label text-lime">Planner</p>
        <h1 className="display mt-3 text-4xl">Pehle batao tum kaun ho.</h1>
        <p className="mt-2 text-sm text-paper/45">Name, class and exam. Then the planner can actually plan.</p>
        <ButtonLink href="/onboarding" size="md" className="mt-6">
          Set up my desk <ArrowRight className="h-4 w-4" />
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mono-label text-lime">Planner setup</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Plan banao. Phir todna mat.</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/50">
            Tell it where you are starting. The planner builds a 7-day rhythm around {profile.exam.toUpperCase()}
            {targetLabel ? ` and a ${targetLabel} target` : ""}, the days actually left, your time and your weak
            subjects. You can edit every block later.
          </p>
        </div>
        <span className="rounded-full border border-line px-3 py-1 text-[11px] text-paper/40">
          {existing ? "editing existing plan" : "first plan"}
        </span>
      </div>

      <div className="mt-7 grid items-start gap-4 lg:grid-cols-[1fr_0.9fr]">
        <div className="space-y-4">
          <PlannerLevelFields draft={draft} onChange={patch} />
          <PlannerTimeFields draft={draft} onChange={patch} />
          <PlannerSubjectFields draft={draft} onChange={patch} subjects={subjects} />
          <PlannerRhythmFields draft={draft} onChange={patch} />
          <PlannerInstructionFields draft={draft} onChange={patch} error={error} />
        </div>

        <div className="space-y-4 lg:sticky lg:top-6">
          <PlannerPreviewCard preview={preview} withRoadmap={false} />
          <Button onClick={save} disabled={busy} size="md" className="w-full">
            <Sparkles className="h-4 w-4" />
            {busy ? "Building..." : "Build my plan"}
          </Button>
          {existing ? (
            <Link href="/app/planner" className="block text-center text-[11px] text-paper/40 hover:text-paper">
              Back to current plan
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mt-4">
        <PlannerRoadmapCard planner={preview} />
      </div>
    </div>
  );
}
