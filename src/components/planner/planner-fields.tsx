"use client";

import { CalendarDays, Clock, Route, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Planner, PlannerPace, PlannerSetup, PlannerStage, SyllabusStatus } from "@/lib/types";

export type PlannerDraft = PlannerSetup & { instruction: string };

export const minuteOptions = [45, 90, 120, 180];
export const windowOptions = ["Morning", "After school", "Night"];
export const plannerLevels = ["Just starting", "Some chapters done", "Revision mode", "Mock-test mode"];

const levelCopy: Record<string, string> = {
  "Just starting": "Lectures first, then PYQs. Zero shame, full base.",
  "Some chapters done": "Start from unfinished and weak chapters.",
  "Revision mode": "Revise, PYQ drills and error fixing.",
  "Mock-test mode": "Timed papers plus tight review loops.",
};

const paceCopy: Record<PlannerPace, string> = {
  foundation: "Foundation loop",
  build: "Chapter build",
  sprint: "Exam sprint",
  revision: "Revision loop",
  mock: "Mock-test loop",
  crash: "Final-days loop",
};

const stageCopy: Record<PlannerStage, string> = {
  learn: "Concept",
  lecture: "Lecture",
  practice: "Practice",
  pyq: "PYQ",
  revision: "Revise",
  mock: "Mock",
};

const statusCopy: Record<SyllabusStatus, string> = {
  not_started: "New",
  learning: "Learning",
  revised: "Revised",
  confident: "Strong",
};

export const defaultPlannerDraft: PlannerDraft = {
  minutesPerDay: 90,
  daysPerWeek: 6,
  weakSubjects: [],
  strongSubjects: [],
  studyWindow: "Night",
  lectureHeavy: true,
  mockDay: 5,
  level: "Just starting",
  instruction: "",
};

export function toggleSubject(list: string[], value: string) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function PlannerLevelFields({
  draft,
  onChange,
}: {
  draft: PlannerDraft;
  onChange: (patch: Partial<PlannerDraft>) => void;
}) {
  return (
    <section className="ink-card p-5">
      <div className="flex items-center gap-2">
        <Route className="h-4 w-4 text-lime" />
        <h2 className="text-sm font-semibold">Where are you starting?</h2>
      </div>
      <p className="mt-1 text-xs text-paper/40">This decides the whole rhythm, not just the title.</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {plannerLevels.map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => onChange({ level })}
            className={cn(
              "rounded-2xl border px-4 py-3 text-left transition",
              (draft.level ?? "Just starting") === level
                ? "border-lime bg-lime/10 text-paper"
                : "border-line text-paper/55 hover:border-paper/35",
            )}
            aria-pressed={(draft.level ?? "Just starting") === level}
          >
            <span className="block text-sm font-medium">{level}</span>
            <span className="mt-1 block text-[11px] opacity-60">{levelCopy[level]}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export function PlannerTimeFields({
  draft,
  onChange,
}: {
  draft: PlannerDraft;
  onChange: (patch: Partial<PlannerDraft>) => void;
}) {
  return (
    <section className="ink-card p-5">
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4 text-lime" />
        <h2 className="text-sm font-semibold">How long can you actually sit?</h2>
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {minuteOptions.map((minutes) => (
          <button
            key={minutes}
            type="button"
            onClick={() => onChange({ minutesPerDay: minutes })}
            className={cn(
              "rounded-2xl border py-3 text-center transition",
              draft.minutesPerDay === minutes ? "border-lime bg-lime text-ink" : "border-line text-paper/60",
            )}
          >
            <span className="block text-lg font-semibold">{minutes}</span>
            <span className="text-[10px] opacity-60">min</span>
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {[5, 6, 7].map((days) => (
          <button
            key={days}
            type="button"
            onClick={() =>
              onChange({ daysPerWeek: days, mockDay: Math.min(draft.mockDay, days - 1) })
            }
            className={cn(
              "rounded-full border px-4 py-2 text-xs transition",
              draft.daysPerWeek === days ? "border-lime bg-lime text-ink" : "border-line text-paper/55",
            )}
          >
            {days} days / week
          </button>
        ))}
      </div>
    </section>
  );
}

export function PlannerSubjectFields({
  draft,
  onChange,
  subjects,
}: {
  draft: PlannerDraft;
  onChange: (patch: Partial<PlannerDraft>) => void;
  subjects: string[];
}) {
  return (
    <section className="ink-card p-5">
      <div className="flex items-center gap-2">
        <CalendarDays className="h-4 w-4 text-lime" />
        <h2 className="text-sm font-semibold">Where does it hurt?</h2>
      </div>
      <p className="mt-1 text-xs text-paper/40">Tap weak subjects first. Then the ones you can survive.</p>
      <div className="mt-4">
        <p className="mono-label text-paper/30">Weak</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {subjects.map((subject) => (
            <button
              key={subject}
              type="button"
              onClick={() =>
                onChange({
                  weakSubjects: toggleSubject(draft.weakSubjects, subject),
                  strongSubjects: draft.strongSubjects.filter((item) => item !== subject),
                })
              }
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs transition",
                draft.weakSubjects.includes(subject) ? "border-lime bg-lime text-ink" : "border-line text-paper/55",
              )}
            >
              {subject}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4">
        <p className="mono-label text-paper/30">Stronger</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {subjects.map((subject) => (
            <button
              key={subject}
              type="button"
              onClick={() =>
                onChange({
                  strongSubjects: toggleSubject(draft.strongSubjects, subject),
                  weakSubjects: draft.weakSubjects.filter((item) => item !== subject),
                })
              }
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs transition",
                draft.strongSubjects.includes(subject)
                  ? "border-lime/60 bg-lime/10 text-lime"
                  : "border-line text-paper/55",
              )}
            >
              {subject}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PlannerRhythmFields({
  draft,
  onChange,
}: {
  draft: PlannerDraft;
  onChange: (patch: Partial<PlannerDraft>) => void;
}) {
  return (
    <section className="ink-card p-5">
      <h2 className="text-sm font-semibold">Rhythm</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {windowOptions.map((window) => (
          <button
            key={window}
            type="button"
            onClick={() => onChange({ studyWindow: window })}
            className={cn(
              "rounded-full border px-4 py-2 text-xs transition",
              draft.studyWindow === window ? "border-lime bg-lime text-ink" : "border-line text-paper/55",
            )}
          >
            {window}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onChange({ lectureHeavy: !draft.lectureHeavy })}
          className={cn(
            "rounded-2xl border px-4 py-3 text-left text-xs transition",
            draft.lectureHeavy ? "border-lime bg-lime/10 text-paper" : "border-line text-paper/50",
          )}
        >
          <span className="block text-sm font-medium">Lecture + notes</span>
          <span className="mt-0.5 block text-[11px] opacity-60">
            {draft.lectureHeavy ? "On" : "Off"} in the weekly loop
          </span>
        </button>
        <label className="rounded-2xl border border-line px-4 py-3 text-xs text-paper/50">
          <span className="block text-sm font-medium text-paper">Mock day</span>
          <select
            value={Math.min(draft.mockDay, draft.daysPerWeek - 1)}
            onChange={(event) => onChange({ mockDay: Number(event.target.value) })}
            className="mt-1 w-full bg-transparent text-xs text-paper/70 outline-none"
          >
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
              .slice(0, draft.daysPerWeek)
              .map((day, index) => (
                <option key={day} value={index} className="bg-ink">
                  {day}
                </option>
              ))}
          </select>
        </label>
      </div>
    </section>
  );
}

export function PlannerRoadmapCard({ planner }: { planner: Planner | null }) {
  if (!planner) return null;
  const roadmap = planner.roadmap ?? [];
  const pace = planner.pace ?? "build";
  return (
    <section className="ink-card p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Route className="h-4 w-4 text-lime" />
          <h2 className="text-sm font-semibold">Chapter sequence</h2>
        </div>
        <span className="text-[11px] text-paper/35">
          {planner.daysLeft === null || planner.daysLeft === undefined
            ? "No fixed date"
            : `${planner.daysLeft} ${planner.daysLeft === 1 ? "day" : "days"} left`}
        </span>
      </div>
      <p className="mt-1 text-[11px] text-paper/40">
        {paceCopy[pace]} · {planner.level ?? "Some chapters done"}
      </p>
      {roadmap.length ? (
        <ol className="mt-4 space-y-2">
          {roadmap.slice(0, 6).map((step) => (
            <li key={step.id} className="rounded-2xl border border-line bg-ink px-3 py-2.5">
              <div className="flex items-start gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lime/10 text-[10px] font-bold text-lime">
                  {step.order}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-paper">
                    {step.subject}: {step.chapter}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-paper/40">{step.reason}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="rounded-full border border-lime/30 px-2 py-0.5 text-[9px] text-lime">
                    {stageCopy[step.stage]}
                  </span>
                  <span className="text-[9px] text-paper/30">{statusCopy[step.status]}</span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 text-xs text-paper/40">
          Mark chapters in the syllabus tracker. Planner will pick the next chapter from there.
        </p>
      )}
    </section>
  );
}

export function PlannerPreviewCard({
  preview,
  withRoadmap = true,
}: {
  preview: Planner | null;
  withRoadmap?: boolean;
}) {
  const card = (
    <section className="ink-card p-5">
      <div className="flex items-center justify-between">
        <p className="mono-label text-paper/35">Week preview</p>
        <span className="text-[11px] text-paper/30">{preview ? `${preview.days.length}-day plan` : ""}</span>
      </div>
      {preview ? (
        <div className="mt-4 space-y-3">
          {preview.days.map((day) => (
            <div key={day.id} className="rounded-2xl border border-line bg-ink px-3 py-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-lime">{day.label}</span>
                <span className="text-[10px] text-paper/30">
                  {day.blocks.reduce((sum, block) => sum + block.minutes, 0)} min
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-paper/45">
                {day.blocks.map((block) => block.title).join(" · ")}
              </p>
            </div>
          ))}
        </div>
      ) : null}
      {preview?.intent ? (
        <p className="mt-3 truncate text-[10px] text-lime/70">Applied: {preview.intent}</p>
      ) : null}
    </section>
  );
  if (!withRoadmap) return card;
  return (
    <div className="space-y-4">
      {card}
      <PlannerRoadmapCard planner={preview} />
    </div>
  );
}

export function PlannerInstructionFields({
  draft,
  onChange,
  error,
}: {
  draft: PlannerDraft;
  onChange: (patch: Partial<PlannerDraft>) => void;
  error?: string | null;
}) {
  return (
    <section className="ink-card p-5">
      <div className="flex items-center gap-2">
        <Wand2 className="h-4 w-4 text-lime" />
        <h2 className="text-sm font-semibold">Anything else?</h2>
      </div>
      <textarea
        value={draft.instruction}
        onChange={(event) => onChange({ instruction: event.target.value.slice(0, 400) })}
        placeholder="e.g. Just starting, lectures + PYQs. More chemistry, Sunday light."
        rows={3}
        className="mt-3 w-full resize-none rounded-2xl border border-line bg-ink px-3 py-2.5 text-xs text-paper outline-none focus:border-lime"
      />
      <p className="mt-1 text-[10px] text-paper/30">
        With an OpenRouter key this goes to AI. Without one, the planner applies a local tweak.
      </p>
      {error ? <p className="mt-2 text-[11px] text-paper/60">{error}</p> : null}
    </section>
  );
}

export function PlannerStepFields({
  step,
  draft,
  onChange,
  subjects,
  preview,
  error,
}: {
  step: number;
  draft: PlannerDraft;
  onChange: (patch: Partial<PlannerDraft>) => void;
  subjects: string[];
  preview: Planner | null;
  error?: string | null;
}) {
  if (step === 0) {
    return (
      <div className="space-y-4">
        <PlannerLevelFields draft={draft} onChange={onChange} />
        <PlannerTimeFields draft={draft} onChange={onChange} />
      </div>
    );
  }
  if (step === 1) return <PlannerSubjectFields draft={draft} onChange={onChange} subjects={subjects} />;
  if (step === 2) return <PlannerRhythmFields draft={draft} onChange={onChange} />;
  return (
    <div className="space-y-4">
      <PlannerInstructionFields draft={draft} onChange={onChange} error={error} />
      <PlannerPreviewCard preview={preview} />
    </div>
  );
}
