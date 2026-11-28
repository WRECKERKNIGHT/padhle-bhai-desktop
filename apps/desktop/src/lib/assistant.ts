import { daysLeft, nextBlock, plannerProgress } from "./planner";
import type { Planner, View } from "./types";

export type AssistantAction =
  | { type: "plan"; instruction: string }
  | { type: "lightDay"; dayIndex: number }
  | { type: "mockDay"; dayIndex: number }
  | { type: "focus"; minutes: number }
  | { type: "note"; text: string }
  | { type: "view"; view: View }
  | { type: "next" }
  | { type: "summary" }
  | { type: "none" };

export const quickCommands = [
  "Make a plan: just starting, watch lectures + PYQ-style",
  "Light day Monday",
  "Add mock Sunday",
  "Focus 25",
  "What next?",
  "Open practice",
];

const dayFromText = (text: string) => {
  const names: Record<string, number> = {
    mon: 0,
    monday: 0,
    tue: 1,
    tuesday: 1,
    wed: 2,
    wednesday: 2,
    thu: 3,
    thursday: 3,
    fri: 4,
    friday: 4,
    sat: 5,
    saturday: 5,
    sun: 6,
    sunday: 6,
  };
  return Object.entries(names).find(([name]) => new RegExp(`\\b${name}\\b`).test(text))?.[1] ?? null;
};

export function interpretCommand(text: string, planner: Planner | null): { reply: string; action: AssistantAction } {
  const command = text.trim();
  const value = command.toLowerCase();

  if (/^(note|remember)\b/.test(value)) {
    const note = command.replace(/^(note|remember)\s*:?\s*/i, "").trim();
    if (!note) return { reply: "Type a note after `note:` and I'll save it on this device.", action: { type: "none" } };
    return { reply: "Saved as a local note. Only you can see it on this device.", action: { type: "note", text: note } };
  }

  if (/\b(plan|sequence|schedule|roadmap)\b/.test(value)) {
    return {
      reply: "Plan rebuilt from what you typed. It moves from learning to practice to PYQ-style recall, then revision.",
      action: { type: "plan", instruction: command },
    };
  }

  if (/\blight\b|\bless\b|\beasy day\b|\btired\b/.test(value)) {
    const dayIndex = dayFromText(value);
    if (dayIndex === null) return { reply: "Tell me which day to lighten, for example: `Light day Monday`.", action: { type: "none" } };
    return { reply: "That day is now lighter. Keep the chain going without overloading it.", action: { type: "lightDay", dayIndex } };
  }

  if (/\bmock\b|\bfull test\b|\btimed test\b/.test(value)) {
    const dayIndex = dayFromText(value);
    if (dayIndex === null) return { reply: "Tell me which day should carry the mock, for example: `Add mock Sunday`.", action: { type: "none" } };
    return { reply: "Mock block added with review time after it. The score is for your own tracking.", action: { type: "mockDay", dayIndex } };
  }

  if (/\bfocus\b/.test(value)) {
    const requested = Number(value.match(/(\d{1,3})/)?.[1] ?? 25);
    const minutes = Math.min(90, Math.max(10, Number.isFinite(requested) ? requested : 25));
    return { reply: `Focus block set for ${minutes} minutes. Start it when you're ready.`, action: { type: "focus", minutes } };
  }

  if (/\bpractice\b|\bquestion\b|\bquiz\b/.test(value)) {
    return { reply: "Opened practice. These are original PYQ-style questions, clearly labelled as practice.", action: { type: "view", view: "practice" } };
  }

  if (/\bnotes?\b/.test(value)) {
    return { reply: "Opened notes. Your notes are stored locally on this device.", action: { type: "view", view: "notes" } };
  }

  if (/\bnext\b|\bnow\b|\bwhat should\b/.test(value)) {
    if (!planner) return { reply: "Set up your desk first and I'll point you to the next block.", action: { type: "next" } };
    const block = nextBlock(planner);
    return {
      reply: block ? `Next: ${block.title} · ${block.minutes} min. Small step, steady progress.` : "Every block is done. That's a clean week — rebuild the plan when you're ready for the next one.",
      action: { type: "next" },
    };
  }

  if (/\bprogress\b|\bstatus\b|\bsummary\b|\bhow am i\b/.test(value)) {
    if (!planner) return { reply: "No saved plan yet. Finish setup and I'll track progress locally.", action: { type: "summary" } };
    const progress = plannerProgress(planner);
    const left = daysLeft(planner.targetDate);
    return {
      reply: `${progress.done}/${progress.total} blocks done · ${progress.percent}% of this plan · ${progress.minutesDone} focused minutes logged${left === null ? "" : ` · ${left} days left`}. Keep going at your own pace.`,
      action: { type: "summary" },
    };
  }

  return {
    reply: "I can help with your plan, focus blocks, local notes, and PYQ-style practice. Try: `Make a plan`, `Light day Monday`, `Focus 25`, or `What next?`",
    action: { type: "none" },
  };
}
